// models/Person.js
const mongoose = require('mongoose');

// Define the Person Schema
const personSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  age: {
    type: Number,
    min: [0, 'Age cannot be negative'],
    max: [150, 'Age cannot exceed 150']
  },
  favoriteFoods: {
    type: [String],
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create and export the Person model
const Person = mongoose.model('Person', personSchema);
module.exports = Person;