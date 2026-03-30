import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Book from './models/Book.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/libman';

const seedBooks = [
  { title: "Introduction to Algorithms", author: "Thomas H. Cormen", quantity: 5 },
  { title: "Clean Code", author: "Robert C. Martin", quantity: 3 },
  { title: "Design Patterns", author: "Erich Gamma", quantity: 2 },
  { title: "The Pragmatic Programmer", author: "Andrew Hunt", quantity: 4 },
];

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected for seeding...');
    await Book.deleteMany({});
    console.log('Cleared existing books.');
    await Book.insertMany(seedBooks);
    console.log('Seeded database with initial books.');
    mongoose.connection.close();
  })
  .catch(err => {
    console.error('Seed error:', err);
  });
