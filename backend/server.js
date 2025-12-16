// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const testsRouter = require('./routes/tests');

const app = express();
app.use(express.json());
// adjust origin for frontend (example: http://localhost:3000)
app.use(cors({ origin: true, credentials: true }));

const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.error('Mongo connection error', err);
    process.exit(1);
  });

app.use('/api/tests', testsRouter);

// optional: a route to sanity-check
app.get('/', (req, res) => res.send('PrepMate backend running'));

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server listening on ${port}`));
