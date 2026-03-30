import mongoose from 'mongoose';

const issueRecordSchema = new mongoose.Schema({
  bookId: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  bookTitle: { type: String, required: true },
  studentEmail: { type: String, required: true },
  studentYear: { type: String }, // Provided in requirement feedback
  issuedBy: { type: String, required: true }, // Librarian who issued it
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
});

export default mongoose.model('IssueRecord', issueRecordSchema);
