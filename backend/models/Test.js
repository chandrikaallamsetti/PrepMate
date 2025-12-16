// backend/models/Test.js
const mongoose = require('mongoose');

const TestQuestionSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
  // store the options as delivered to client (optional)
  options: { type: [String], required: true },
  // store correct index server-side (not returned to client)
  correct: { type: Number, required: true, select: false }, // select:false hides by default but we'll include when needed
});

const TestSchema = new mongoose.Schema({
  userId: { type: String, default: null }, // optional — store user id if logged in
  category: { type: String },
  questions: [TestQuestionSchema], // ordered list of sampled questions
  durationSeconds: { type: Number, default: 0 }, // optional time limit
  status: { type: String, enum: ['created','submitted'], default: 'created' },
  score: { type: Number, default: null },
  createdAt: { type: Date, default: Date.now },
  submittedAt: { type: Date, default: null },
});

module.exports = mongoose.model('Test', TestSchema);
