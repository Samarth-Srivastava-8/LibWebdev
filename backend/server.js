import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import Book from './models/Book.js';
import IssueRecord from './models/IssueRecord.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/libman';
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// --- ROUTES ---

// 1. Get all books
app.get('/books', async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Add a new book (Librarian)
app.post('/books', async (req, res) => {
  try {
    const { title, author, quantity } = req.body;
    if (!title || !author || quantity == null) {
      return res.status(400).json({ error: 'Missing fields' });
    }
    const book = new Book({ title, author, quantity });
    await book.save();
    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Update stock (Librarian)
app.put('/books/:id/stock', async (req, res) => {
  try {
    const { quantity } = req.body;
    const book = await Book.findByIdAndUpdate(req.params.id, { quantity }, { new: true });
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Issue a book
app.post('/issue', async (req, res) => {
  try {
    const { bookId, studentEmail, studentYear, issuedBy } = req.body;
    if (!bookId || !studentEmail || !issuedBy) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    if (book.quantity <= 0) return res.status(400).json({ error: 'Book out of stock' });

    // Decrease quantity
    book.quantity -= 1;
    await book.save();

    // 14 days due date
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const record = new IssueRecord({
      bookId,
      bookTitle: book.title,
      studentEmail,
      studentYear: studentYear || '',
      issuedBy,
      dueDate
    });
    await record.save();

    res.status(201).json({ message: 'Book issued successfully', record });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Get issue records (can filter by student email)
app.get('/records', async (req, res) => {
  try {
    const { email } = req.query;
    const query = email ? { studentEmail: email } : {};
    const records = await IssueRecord.find(query).sort({ issueDate: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
