// frontend/src/pages/TestSession.jsx
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import '../styles/Aptitude.css'; // reuse your styles

const API_BASE = ''; // if same origin, leave empty; else set e.g. http://localhost:5000

export default function TestSession({ category = 'quant', limit = 10 }) {
  const [loading, setLoading] = useState(false);
  const [testId, setTestId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]); // {questionId, answerIndex}
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // helper to build headers if JWT in localStorage
  const headers = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  // Create a new test on server
  const createTest = async () => {
    setLoading(true);
    setError(null);
    try {
      const body = { category, limit, shuffle: true };
      const res = await axios.post(`${API_BASE}/api/tests`, body, { headers: headers() });
      // res.data: {testId, createdAt, questions: [{id, question, options}] }
      setTestId(res.data.testId);
      // convert questions to local format
      setQuestions(res.data.questions.map(q => ({ id: q.id, question: q.question, options: q.options })));
      setAnswers(new Array(res.data.questions.length).fill(null).map((v, idx) => ({ questionId: res.data.questions[idx].id, answerIndex: null })));
      setCurrent(0);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || err.message || 'Failed to create test');
    } finally {
      setLoading(false);
    }
  };

  // Fetch test if you already have testId (optional)
  const fetchTest = async (id) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/tests/${id}`, { headers: headers() });
      setTestId(res.data.testId);
      setQuestions(res.data.questions.map(q => ({ id: q.id, question: q.question, options: q.options })));
      setAnswers(new Array(res.data.questions.length).fill(null).map((v, idx) => ({ questionId: res.data.questions[idx].id, answerIndex: null })));
    } catch (err) {
      console.error(err);
      setError('Failed to fetch test');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Create test automatically when component mounts
    createTest();
    // If you prefer to start from category list, remove this and call createTest on click
  }, []);

  const selectAnswer = (qIndex, answerIndex) => {
    const newAnswers = [...answers];
    newAnswers[qIndex] = { questionId: questions[qIndex].id, answerIndex };
    setAnswers(newAnswers);
  };

  const submit = async () => {
    if (!testId) return setError('No test to submit');
    setLoading(true);
    try {
      // format payload
      const payload = { answers: answers.map(a => ({ questionId: a.questionId, answerIndex: a.answerIndex })) };
      const res = await axios.post(`${API_BASE}/api/tests/${testId}/submit`, payload, { headers: headers() });
      setResult(res.data); // includes score, review[]
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div><Navbar /><div className="aptitude-container">Loading…</div></div>;
  if (error) return <div><Navbar /><div className="aptitude-container">Error: {error}</div></div>;

  if (result) {
    return (
      <div>
        <Navbar />
        <main className="aptitude-main">
          <div className="aptitude-container">
            <div className="glass-card results-card">
              <h2>Score: {result.score} / {result.total} ({result.percentage}%)</h2>
              <button onClick={() => { setResult(null); createTest(); }}>Take another test</button>
            </div>

            <div className="review-section">
              <h3>Review</h3>
              {result.review.map((r, idx) => (
                <div key={r.questionId} className="glass-card review-card">
                  <p><strong>Q{idx+1}:</strong> {r.question}</p>
                  <ul>
                    {r.options.map((opt, i) => (
                      <li key={i} style={{ color: r.correct === i ? 'green' : (r.chosen === i ? 'orange' : 'inherit') }}>
                        {String.fromCharCode(65 + i)}. {opt} {r.correct === i ? ' (correct)' : ''} {r.chosen === i ? ' ← your answer' : ''}
                      </li>
                    ))}
                  </ul>
                  {r.explanation && <p><em>Explanation:</em> {r.explanation}</p>}
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // In-test UI
  const q = questions[current];
  if (!q) return <div><Navbar /><div className="aptitude-container">No questions loaded.</div></div>;

  return (
    <div>
      <Navbar />
      <main className="aptitude-main">
        <div className="aptitude-container">
          <div className="glass-card question-card">
            <h3>Question {current + 1} / {questions.length}</h3>
            <p>{q.question}</p>
            <div className="options-list">
              {q.options.map((opt, idx) => {
                const chosen = answers[current]?.answerIndex;
                return (
                  <button
                    key={idx}
                    onClick={() => selectAnswer(current, idx)}
                    className={`option-btn ${chosen === idx ? 'selected' : ''}`}
                  >
                    <div className="option-content">
                      <div className="option-letter">{String.fromCharCode(65 + idx)}</div>
                      <span className="option-text">{opt}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="test-navigation">
            <button onClick={() => setCurrent(Math.max(0, current - 1))} disabled={current === 0}>Previous</button>
            <button onClick={() => setCurrent(Math.min(questions.length - 1, current + 1))} disabled={current === questions.length - 1}>Next</button>
            <button onClick={submit}>Submit Test</button>
          </div>
        </div>
      </main>
    </div>
  );
}
