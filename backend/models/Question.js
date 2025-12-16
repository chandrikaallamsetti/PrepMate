// backend/models/Question.js
const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  category: { type: String, required: true }, // 'quant', 'verbal', 'logical', etc.
  question: { type: String, required: true },
  options: { type: [String], required: true },
  correct: { type: Number, required: true },     // index of correct option (0-based)
  explanation: { type: String, default: "" },
  difficulty: { type: String, enum: ['easy','medium','hard'], default: 'medium' },
  tags: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Question', QuestionSchema);
