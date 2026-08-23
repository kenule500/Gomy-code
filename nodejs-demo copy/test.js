// test.js - Run all operations and display results
const mongoose = require('mongoose');
const Person = require('./models/Person');
const operations = require('./personOperations');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Test all operations
async function runTests() {
  try {
    console.log('🔹 Testing CRUD Operations on Person Model\n');
    
    // 1. Create and save one person
    console.log('1️⃣ Creating and saving one person...');
    const savedPerson = await new Promise((resolve, reject) => {
      operations.createAndSavePerson((err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    console.log('✅ Created:', savedPerson.name, '\n');

    // 2. Create many people
    console.log('2️⃣ Creating multiple people...');
    const createdPeople = await new Promise((resolve, reject) => {
      operations.createManyPeople(operations.peopleArray, (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    console.log(`✅ Created ${createdPeople.length} people\n`);

    // 3. Find people by name
    console.log('3️⃣ Finding people named "Mary"...');
    const maryPeople = await new Promise((resolve, reject) => {
      operations.findPeopleByName('Mary', (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    console.log(`✅ Found ${maryPeople.length} people named Mary:`, 
                maryPeople.map(p => p.name).join(', '), '\n');

    // 4. Find one person by favorite food
    console.log('4️⃣ Finding one person who likes "burrito"...');
    const burritoLover = await new Promise((resolve, reject) => {
      operations.findOneByFood('burrito', (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    console.log('✅ Found:', burritoLover ? burritoLover.name : 'None', '\n');

    // 5. Find by ID
    console.log('5️⃣ Finding person by ID...');
    const firstPerson = await Person.findOne();
    const foundById = await new Promise((resolve, reject) => {
      operations.findPersonById(firstPerson._id, (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    console.log('✅ Found by ID:', foundById.name, '\n');

    // 6. Find, edit, and save (add hamburger)
    console.log('6️⃣ Adding "hamburger" to a person\'s favorites...');
    const updatedPerson = await new Promise((resolve, reject) => {
      operations.findEditThenSave(firstPerson._id, (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    console.log(`✅ Updated ${updatedPerson.name}'s favorites:`, 
                updatedPerson.favoriteFoods.join(', '), '\n');

    // 7. Find and update age
    console.log('7️⃣ Updating age to 20 for "John Doe"...');
    const ageUpdated = await new Promise((resolve, reject) => {
      operations.findAndUpdate('John Doe', (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    console.log(`✅ Updated ${ageUpdated.name}'s age to: ${ageUpdated.age}\n`);

    // 8. Remove by ID
    console.log('8️⃣ Removing a person by ID...');
    const personToRemove = await Person.findOne({ name: 'Jane Brown' });
    const removed = await new Promise((resolve, reject) => {
      operations.removeById(personToRemove._id, (err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    console.log('✅ Removed:', removed ? removed.name : 'Person not found', '\n');

    // 9. Remove all Marys
    console.log('9️⃣ Removing all people named "Mary"...');
    const removeResult = await new Promise((resolve, reject) => {
      operations.removeManyPeople((err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    console.log(`✅ Removed ${removeResult.deletedCount} people named Mary\n`);

    // 10. Chain query (find burrito lovers, sort, limit, exclude age)
    console.log('🔟 Finding burrito lovers, sorting, limiting to 2, excluding age...');
    const chainResult = await new Promise((resolve, reject) => {
      operations.queryChain((err, data) => {
        if (err) reject(err);
        else resolve(data);
      });
    });
    console.log('✅ Results:');
    chainResult.forEach((person, index) => {
      console.log(`   ${index + 1}. ${person.name} - Favorites: ${person.favoriteFoods.join(', ')}`);
    });

    console.log('\n✅ All tests completed successfully!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error during tests:', error);
    process.exit(1);
  }
}

// Run tests
runTests();