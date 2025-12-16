// backend/routes/tests.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Question = require('../models/Question');
const Test = require('../models/Test');
const auth = require('../middleware/auth');

// POST /api/tests
// Body: { category, limit = 20, userId (optional), durationSeconds (optional), shuffle=true }
router.post('/', async (req, res) => {
  try {
    const { category, limit = 20, userId = null, durationSeconds = 0, shuffle = true } = req.body;
    const lim = Math.min(parseInt(limit, 10) || 20, 200);

    // Query pipeline: filter by category if provided, then sample
    let pipeline = [];
    if (category) pipeline.push({ $match: { category } });
    if (shuffle) pipeline.push({ $sample: { size: lim } });
    else pipeline.push({ $limit: lim });

    const questions = await Question.aggregate(pipeline);

    if (!questions || questions.length === 0) {
      return res.status(404).json({ message: 'No questions available for this category' });
    }

    // Build testQuestions array storing correct indexes server-side
    const testQuestions = questions.map((q) => ({
      questionId: q._id,
      options: q.options,
      correct: q.correct, // server stores correct; we'll not send this field to client
    }));

    const test = new Test({
      userId,
      category,
      questions: testQuestions,
      durationSeconds,
    });

    await test.save();

    // Prepare payload for client: include question text and options, but remove "correct"
    const payload = {
      testId: test._id,
      createdAt: test.createdAt,
      durationSeconds: test.durationSeconds,
      questions: questions.map(q => ({
        id: q._id,
        question: q.question,
        options: q.options,
        category: q.category,
        explanation: q.explanation ? undefined : undefined, // don't send explanation now (optional)
      }))
    };

    return res.json(payload);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error creating test' });
  }
});

// GET /api/tests/:id  -> fetch test info (questions) for client (no correct)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid test id' });

    const test = await Test.findById(id).lean();
    if (!test) return res.status(404).json({ message: 'Test not found' });

    // Populate question text from Question model
    // We'll fetch questions info in order
    const qIds = test.questions.map(q => q.questionId);
    const questionDocs = await Question.find({ _id: { $in: qIds } }).lean();
    // Map by id for ordering
    const map = {};
    questionDocs.forEach(q => map[String(q._id)] = q);

    const questions = test.questions.map((tq, idx) => {
      const qdoc = map[String(tq.questionId)];
      return {
        id: String(tq.questionId),
        question: qdoc?.question || 'Question text not found',
        options: tq.options,
        category: qdoc?.category || test.category,
      };
    });

    return res.json({
      testId: test._id,
      createdAt: test.createdAt,
      durationSeconds: test.durationSeconds,
      status: test.status,
      questions,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error fetching test' });
  }
});

// POST /api/tests/:id/submit
// Body: { answers: [ { questionId, answerIndex } ] }
router.post('/:id/submit', async (req, res) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: 'Invalid test id' });
    if (!Array.isArray(answers)) return res.status(400).json({ message: 'Answers must be an array' });

    const test = await Test.findById(id).select('+questions.correct').exec(); // include correct fields
    if (!test) return res.status(404).json({ message: 'Test not found' });
    if (test.status === 'submitted') return res.status(400).json({ message: 'Test already submitted' });

    // Create a map from questionId -> correct index
    const correctMap = {};
    test.questions.forEach(tq => {
      correctMap[String(tq.questionId)] = tq.correct;
    });

    // Grade answers
    let score = 0;
    const perQuestion = test.questions.map((tq) => {
      const qid = String(tq.questionId);
      const ansObj = answers.find(a => String(a.questionId) === qid);
      const chosen = ansObj ? ansObj.answerIndex : null;
      const correct = correctMap[qid];
      const correctFlag = chosen !== null && chosen === correct;
      if (correctFlag) score += 1;
      return {
        questionId: qid,
        chosen,
        correct,
      };
    });

    // Save results in test doc
    test.status = 'submitted';
    test.score = score;
    test.submittedAt = new Date();
    await test.save();

    // Optionally populate question text + explanation for client review
    const qDocs = await Question.find({ _id: { $in: test.questions.map(q => q.questionId) } }).lean();
    const qMap = {};
    qDocs.forEach(q => qMap[String(q._id)] = q);

    const review = perQuestion.map(pq => ({
      questionId: pq.questionId,
      question: qMap[pq.questionId]?.question || '',
      options: qMap[pq.questionId]?.options || [],
      chosen: pq.chosen,
      correct: pq.correct,
      explanation: qMap[pq.questionId]?.explanation || '',
      isCorrect: pq.chosen !== null && pq.chosen === pq.correct,
    }));

    return res.json({
      testId: test._id,
      score,
      total: test.questions.length,
      percentage: Math.round((score / test.questions.length) * 100),
      review,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error submitting test' });
  }
});

module.exports = router;
