// personOperations.js
const Person = require('./models/person');
require('dotenv').config();
const mongoose = require('mongoose');

// ====================== 1. Create and Save a Record ======================
const createAndSavePerson = (done) => {
  // Create a document instance
  const newPerson = new Person({
    name: 'Alice Johnson',
    age: 28,
    favoriteFoods: ['pizza', 'sushi', 'chocolate']
  });

  // Save the document
  newPerson.save((err, data) => {
    if (err) return done(err);
    done(null, data);
  });
};

// ====================== 2. Create Many Records ======================
const createManyPeople = (arrayOfPeople, done) => {
  Person.create(arrayOfPeople, (err, data) => {
    if (err) return done(err);
    done(null, data);
  });
};

// Sample array for seeding
const peopleArray = [
  { name: 'Mary Smith', age: 25, favoriteFoods: ['burrito', 'tacos'] },
  { name: 'John Doe', age: 30, favoriteFoods: ['pasta', 'pizza'] },
  { name: 'Jane Brown', age: 22, favoriteFoods: ['salad', 'fruit'] },
  { name: 'Bob Wilson', age: 35, favoriteFoods: ['burrito', 'steak'] },
  { name: 'Mary Davis', age: 19, favoriteFoods: ['ice cream', 'cookies'] }
];

// ====================== 3. Find All People with a Given Name ======================
const findPeopleByName = (personName, done) => {
  Person.find({ name: personName }, (err, data) => {
    if (err) return done(err);
    done(null, data);
  });
};

// ====================== 4. Find One Person by Favorite Food ======================
const findOneByFood = (food, done) => {
  Person.findOne({ favoriteFoods: food }, (err, data) => {
    if (err) return done(err);
    done(null, data);
  });
};

// ====================== 5. Find Person by ID ======================
const findPersonById = (personId, done) => {
  Person.findById(personId, (err, data) => {
    if (err) return done(err);
    done(null, data);
  });
};

// ====================== 6. Find, Edit, and Save (Add Hamburger) ======================
const findEditThenSave = (personId, done) => {
  Person.findById(personId, (err, person) => {
    if (err) return done(err);
    
    // Add "hamburger" to favoriteFoods
    person.favoriteFoods.push('hamburger');
    
    // Save the updated document
    person.save((err, updatedPerson) => {
      if (err) return done(err);
      done(null, updatedPerson);
    });
  });
};

// ====================== 7. Find and Update Age by Name ======================
const findAndUpdate = (personName, done) => {
  const ageToSet = 20;
  
  Person.findOneAndUpdate(
    { name: personName },
    { age: ageToSet },
    { new: true }, // Return the updated document
    (err, updatedPerson) => {
      if (err) return done(err);
      done(null, updatedPerson);
    }
  );
};

// ====================== 8. Remove One Person by ID ======================
const removeById = (personId, done) => {
  Person.findByIdAndRemove(personId, (err, removedPerson) => {
    if (err) return done(err);
    done(null, removedPerson);
  });
};

// ====================== 9. Remove All People Named "Mary" ======================
const removeManyPeople = (done) => {
  Person.deleteMany({ name: 'Mary' }, (err, result) => {
    if (err) return done(err);
    done(null, result); // result contains { deletedCount: 3, ... }
  });
};

// ====================== 10. Chain Search Query Helpers ======================
const queryChain = (done) => {
  Person.find({ favoriteFoods: 'burrito' })
    .sort({ name: 1 })      // Sort by name ascending
    .limit(2)               // Limit to 2 documents
    .select('-age')         // Exclude age field
    .exec((err, data) => {
      if (err) return done(err);
      done(null, data);
    });
};

// Export all functions
module.exports = {
  createAndSavePerson,
  createManyPeople,
  peopleArray,
  findPeopleByName,
  findOneByFood,
  findPersonById,
  findEditThenSave,
  findAndUpdate,
  removeById,
  removeManyPeople,
  queryChain
};