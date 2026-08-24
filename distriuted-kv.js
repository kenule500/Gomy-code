// ==================== Simple Distributed KV Store ====================
class SimpleDistributedKV {
    constructor() {
        this.nodes = new Map();  // nodeId -> {data, available}
        this.hashRing = [];
        this.cache = new Map();  // simple TTL cache
        this.CACHE_TTL = 5000;   // 5 seconds
    }

    // Simple hash function
    hash(key) {
        let hash = 0;
        for (let i = 0; i < key.length; i++) {
            hash = ((hash << 5) - hash) + key.charCodeAt(i);
            hash |= 0;
        }
        return Math.abs(hash);
    }

    // Find node for a key using consistent hashing
    getNodeForKey(key) {
        if (this.hashRing.length === 0) return null;
        
        const keyHash = this.hash(key);
        
        // Find first node hash >= keyHash
        for (const [nodeId, nodeHash] of this.hashRing) {
            if (nodeHash >= keyHash) return nodeId;
        }
        
        // Wrap around to first node
        return this.hashRing[0][0];
    }

    // Add node to the system
    addNode(nodeId) {
        this.nodes.set(nodeId, { data: new Map(), available: true });
        this.hashRing.push([nodeId, this.hash(nodeId)]);
        this.hashRing.sort((a, b) => a[1] - b[1]);
        console.log(`Node ${nodeId} added`);
        this.rebalance();
    }

    // Remove node from system
    removeNode(nodeId) {
        const node = this.nodes.get(nodeId);
        if (!node) return;

        // Move data to other nodes
        node.data.forEach((value, key) => {
            const newNodeId = this.getNodeForKey(key);
            if (newNodeId && newNodeId !== nodeId && this.nodes.get(newNodeId)?.available) {
                this.nodes.get(newNodeId).data.set(key, value);
            }
        });

        this.nodes.delete(nodeId);
        this.hashRing = this.hashRing.filter(([id]) => id !== nodeId);
        console.log(`Node ${nodeId} removed`);
    }

    // Simple cache with TTL
    getFromCache(key) {
        const cached = this.cache.get(key);
        if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
            return cached.value;
        }
        this.cache.delete(key);
        return null;
    }

    setInCache(key, value) {
        this.cache.set(key, { value, timestamp: Date.now() });
    }

    // Store key-value
    put(key, value) {
        const nodeId = this.getNodeForKey(key);
        if (!nodeId) throw new Error('No nodes available');
        
        const node = this.nodes.get(nodeId);
        if (!node.available) throw new Error(`Node ${nodeId} is down`);
        
        node.data.set(key, value);
        this.setInCache(key, value);
        console.log(`PUT ${key} → ${JSON.stringify(value)} on ${nodeId}`);
        return { success: true, nodeId };
    }

    // Get value by key
    get(key) {
        // Check cache first
        const cached = this.getFromCache(key);
        if (cached) {
            console.log(`GET ${key} → (cache hit)`);
            return { value: cached, nodeId: 'cache' };
        }

        const nodeId = this.getNodeForKey(key);
        if (!nodeId) throw new Error('No nodes available');
        
        const node = this.nodes.get(nodeId);
        if (!node.available) {
            // Try other nodes (simple fallback)
            for (const [id, n] of this.nodes) {
                if (n.available && n.data.has(key)) {
                    console.log(`GET ${key} → ${JSON.stringify(n.data.get(key))} from ${id} (fallback)`);
                    return { value: n.data.get(key), nodeId: id };
                }
            }
            throw new Error(`No available node for ${key}`);
        }

        const value = node.data.get(key) || null;
        if (value) this.setInCache(key, value);
        
        console.log(`GET ${key} → ${JSON.stringify(value)} from ${nodeId}`);
        return { value, nodeId };
    }

    // Delete key
    delete(key) {
        const nodeId = this.getNodeForKey(key);
        const node = this.nodes.get(nodeId);
        if (node?.available) {
            node.data.delete(key);
            this.cache.delete(key);
            console.log(`DELETE ${key} from ${nodeId}`);
            return true;
        }
        return false;
    }

    // Simulate node failure
    simulateFailure(nodeId) {
        const node = this.nodes.get(nodeId);
        if (node) {
            node.available = false;
            console.log(`Node ${nodeId} failed!`);
        }
    }

    // Recover node
    recoverNode(nodeId) {
        const node = this.nodes.get(nodeId);
        if (node) {
            node.available = true;
            console.log(`Node ${nodeId} recovered`);
        }
    }

    // Simple rebalancing
    rebalance() {
        // Collect all data
        const allData = new Map();
        this.nodes.forEach(node => {
            if (node.available) {
                node.data.forEach((value, key) => allData.set(key, value));
                node.data.clear();
            }
        });

        // Redistribute
        allData.forEach((value, key) => {
            const nodeId = this.getNodeForKey(key);
            if (nodeId && this.nodes.get(nodeId)?.available) {
                this.nodes.get(nodeId).data.set(key, value);
            }
        });
    }

    // Get system stats
    getStats() {
        const stats = [];
        this.nodes.forEach((node, nodeId) => {
            stats.push({
                nodeId,
                keys: node.data.size,
                available: node.available,
                keysList: [...node.data.keys()]
            });
        });
        return stats;
    }
}

// ==================== Demo ====================
function runDemo() {
    console.log("=".repeat(50));
    console.log("SIMPLE DISTRIBUTED KV STORE DEMO");
    console.log("=".repeat(50));

    const kv = new SimpleDistributedKV();

    // 1. Add nodes
    console.log("\n1. ADDING NODES:");
    kv.addNode("node-1");
    kv.addNode("node-2");
    kv.addNode("node-3");

    // 2. Store data
    console.log("\n2. STORING DATA:");
    const users = {
        "user:101": { name: "Alice" },
        "user:102": { name: "Bob" },
        "user:103": { name: "Charlie" },
        "user:104": { name: "Diana" },
        "user:105": { name: "Eve" },
        "user:106": { name: "Frank" }
    };

    Object.entries(users).forEach(([key, value]) => {
        kv.put(key, value);
    });

    // 3. Data distribution
    console.log("\n3. DATA DISTRIBUTION:");
    kv.getStats().forEach(node => {
        console.log(`  ${node.nodeId}: ${node.keys} keys ${node.available ? '(online)' : '(offline)'}`);
        node.keysList.forEach(key => console.log(`    - ${key}`));
    });

    // 4. Retrieve data
    console.log("\n4. RETRIEVING DATA:");
    kv.get("user:101");
    kv.get("user:102");
    kv.get("user:103");

    // 5. Cache test (retrieve same key again)
    console.log("\n5. CACHE TEST (same key):");
    kv.get("user:101");  // Should be cache hit

    // 6. Node failure
    console.log("\n6. NODE FAILURE:");
    kv.simulateFailure("node-2");
    console.log("Trying to get data that was on node-2:");
    try {
        const result = kv.get("user:104");
        console.log(`  Retrieved from ${result.nodeId}`);
    } catch (error) {
        console.log(`  Error: ${error.message}`);
    }

    // 7. Node recovery
    console.log("\n7. NODE RECOVERY:");
    kv.recoverNode("node-2");

    // 8. Add new node
    console.log("\n8. ADD NODE-4:");
    kv.addNode("node-4");

    // 9. Final distribution
    console.log("\n9. FINAL DISTRIBUTION:");
    kv.getStats().forEach(node => {
        console.log(`  ${node.nodeId}: ${node.keys} keys`);
    });
}

// Run demo
runDemo();