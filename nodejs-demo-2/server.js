// Import required modules
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Import the User model
const User = require('./models/user');

// Configure environment variables
dotenv.config({ path: path.join(__dirname, 'config', '.env') });

// Create Express app
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => {
    console.log('Connected to MongoDB successfully');
})
.catch((error) => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
});

// ============================================
// ROUTES
// ============================================

// GET: Return all users
app.get('/users', async (req, res) => {
    try {
        // Fetch all users from the database
        const users = await User.find();
        
        // Return the users in the response
        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        // Handle errors
        res.status(500).json({
            success: false,
            message: 'Error fetching users',
            error: error.message
        });
    }
});

// POST: Add a new user to the database
app.post('/users', async (req, res) => {
    try {
        // Extract user data from request body
        const { name, email, age } = req.body;
        
        // Create a new user instance
        const newUser = new User({
            name,
            email,
            age
        });
        
        // Save the user to the database
        const savedUser = await newUser.save();
        
        // Return the created user
        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: savedUser
        });
    } catch (error) {
        // Handle validation errors and duplicates
        res.status(400).json({
            success: false,
            message: 'Error creating user',
            error: error.message
        });
    }
});

// PUT: Edit a user by ID
app.put('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, age } = req.body;
        
        // Find user by ID and update
        const updatedUser = await User.findByIdAndUpdate(
            id,
            { name, email, age },
            { new: true, runValidators: true } // Return updated user and run validators
        );
        
        // Check if user exists
        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Return updated user
        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: updatedUser
        });
    } catch (error) {
        // Handle errors
        res.status(400).json({
            success: false,
            message: 'Error updating user',
            error: error.message
        });
    }
});

// DELETE: Remove a user by ID
app.delete('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Find user by ID and delete
        const deletedUser = await User.findByIdAndDelete(id);
        
        // Check if user exists
        if (!deletedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }
        
        // Return success message
        res.status(200).json({
            success: true,
            message: 'User deleted successfully',
            data: deletedUser
        });
    } catch (error) {
        // Handle errors
        res.status(400).json({
            success: false,
            message: 'Error deleting user',
            error: error.message
        });
    }
});

// ============================================
// SERVER STARTUP
// ============================================

// Define the port
const PORT = process.env.PORT || 3000;

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});