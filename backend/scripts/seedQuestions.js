// backend/scripts/seedQuestions.js
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const Question = require('../models/Question');

const MONGO_URI = process.env.MONGO_URI;

async function seedFromCSV(csvFilePath) {
  await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to Mongo for seeding');

  const rows = [];

  return new Promise((resolve, reject) => {
    fs.createReadStream(csvFilePath)
      .pipe(csv())
      .on('data', (row) => {
        // Expect columns: category,question,option1..option4,correctIndex,explanation,difficulty,tags
        const options = [];
        if (row.option1) options.push(row.option1);
        if (row.option2) options.push(row.option2);
        if (row.option3) options.push(row.option3);
        if (row.option4) options.push(row.option4);

        const tags = row.tags ? row.tags.split(',').map(t => t.trim()) : [];

        rows.push({
          category: row.category || 'general',
          question: row.question || '',
          options,
          correct: parseInt(row.correctIndex || '0', 10),
          explanation: row.explanation || '',
          difficulty: row.difficulty || 'medium',
          tags,
        });
      })
      .on('end', async () => {
        try {
          console.log(`CSV loaded: ${rows.length} questions`);
          // optional: clear collection first
          // await Question.deleteMany({});
          await Question.insertMany(rows);
          console.log('Seeding complete');
          mongoose.disconnect();
          resolve();
        } catch (err) {
          console.error(err);
          mongoose.disconnect();
          reject(err);
        }
      })
      .on('error', (err) => {
        console.error('CSV read error', err);
        reject(err);
      });
  });
}

// Usage: node seedQuestions.js path/to/questions.csv
const csvPath = process.argv[2] || path.join(__dirname, 'questions.csv');
seedFromCSV(csvPath).catch(err => {
  console.error('Seeding failed', err);
  process.exit(1);
});
