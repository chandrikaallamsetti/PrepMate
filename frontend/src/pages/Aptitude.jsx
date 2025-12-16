// frontend/src/pages/Aptitude.jsx
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import {
  Calculator,
  BookOpen,
  Lightbulb,
  Clock,
  Trophy,
  ChevronRight,
  CheckCircle2,
  XCircle,
  ArrowRight
} from "lucide-react";
import "../styles/Aptitude.css";

const testCategories = [
  { id: "quant", name: "Quantitative", icon: Calculator, description: "Numbers, algebra, geometry, data interpretation", questions: 30, time: 30, color: "primary" },
  { id: "verbal", name: "Verbal Reasoning", icon: BookOpen, description: "Reading comprehension, vocabulary, grammar", questions: 25, time: 25, color: "success" },
  { id: "logical", name: "Logical Reasoning", icon: Lightbulb, description: "Patterns, sequences, puzzles, deductions", questions: 25, time: 30, color: "warning" },
];

const API_BASE = ""; // If backend is same origin leave empty, else e.g. "http://localhost:5000"

const Aptitude = () => {
  // UI state
  const [view, setView] = useState("categories"); // categories | test | result
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Test state
  const [testId, setTestId] = useState(null);
  const [questions, setQuestions] = useState([]); // { id, question, options, category }
  const [answers, setAnswers] = useState([]); // array of { questionId, answerIndex }
  const [currentQuestion, setCurrentQuestion] = useState(0);

  // Timer
  const [timeLeft, setTimeLeft] = useState(0); // seconds
  const timerRef = useRef(null);

  // Result
  const [result, setResult] = useState(null);

  // Helper: include JWT if present
  const authHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  // Create test on backend and start
  const createTest = async (categoryId, requestLimit = 10) => {
    setLoading(true);
    setError(null);
    try {
      const body = { category: categoryId, limit: requestLimit, shuffle: true, durationSeconds: 0 }; // duration optionally from server
      const res = await axios.post(`${API_BASE}/api/tests`, body, { headers: authHeaders() });
      // server returns { testId, createdAt, durationSeconds, questions: [{ id, question, options, category }] }
      const payload = res.data;
      setTestId(payload.testId);
      setQuestions(payload.questions.map(q => ({ id: q.id, question: q.question, options: q.options, category: q.category })));
      // initialize answers array with nulls (keeps same order as returned questions)
      setAnswers(payload.questions.map(q => ({ questionId: q.id, answerIndex: null })));
      // set timer: prefer server durationSeconds if provided else fallback to selected category time
      const serverDuration = payload.durationSeconds || 0;
      const fallbackCategory = testCategories.find(c => c.id === categoryId);
      const fallbackSeconds = fallbackCategory ? fallbackCategory.time * 60 : 30 * 60;
      setTimeLeft(serverDuration > 0 ? serverDuration : fallbackSeconds);
      setCurrentQuestion(0);
      setView("test");
    } catch (err) {
      console.error("Create test failed:", err);
      setError(err?.response?.data?.message || err.message || "Failed to create test");
    } finally {
      setLoading(false);
    }
  };

  // Timer effect — counts down and auto-submits when time runs out
  useEffect(() => {
    if (view !== "test") {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    if (!timerRef.current) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [view]);

  // Auto-submit when timeLeft reaches 0
  useEffect(() => {
    if (view === "test" && timeLeft <= 0 && questions.length > 0) {
      handleSubmit(); // auto-submit
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  // UI helpers
  const formatTime = (sec) => {
    if (sec <= 0) return "00:00";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  // Select answer for current question
  const selectAnswer = (qIndex, answerIndex) => {
    const updated = [...answers];
    updated[qIndex] = { questionId: questions[qIndex].id, answerIndex };
    setAnswers(updated);
  };

  // Navigation helpers
  const goToQuestion = (index) => {
    setCurrentQuestion(index);
  };

  const next = () => {
    setCurrentQuestion(prev => Math.min(prev + 1, questions.length - 1));
  };

  const prev = () => {
    setCurrentQuestion(prev => Math.max(prev - 1, 0));
  };

  // Submit answers to backend
  const handleSubmit = async () => {
    if (!testId) return setError("No active test to submit");
    setLoading(true);
    setError(null);
    try {
      // build payload: answers array of { questionId, answerIndex }
      const payload = { answers: answers.map(a => ({ questionId: a.questionId, answerIndex: a.answerIndex })) };
      const res = await axios.post(`${API_BASE}/api/tests/${testId}/submit`, payload, { headers: authHeaders() });
      // response: { testId, score, total, percentage, review: [ { questionId, question, options, chosen, correct, explanation, isCorrect } ] }
      setResult(res.data);
      setView("result");
      // stop timer
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    } catch (err) {
      console.error("Submit failed:", err);
      setError(err?.response?.data?.message || err.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  // Reset and go back to category list
  const resetToCategories = () => {
    setView("categories");
    setQuestions([]);
    setAnswers([]);
    setTestId(null);
    setResult(null);
    setTimeLeft(0);
    setCurrentQuestion(0);
    setError(null);
  };

  // Render: categories view
  if (view === "categories") {
    return (
      <div className="aptitude-page">
        <Navbar />
        <main className="aptitude-main">
          <div className="aptitude-container">
            <div className="aptitude-header">
              <h1 className="aptitude-title">Aptitude & Reasoning Tests</h1>
              <p className="aptitude-subtitle">Practice timed tests with instant feedback and detailed explanations</p>
            </div>

            <div className="category-grid">
              {testCategories.map((category) => (
                <div key={category.id} className="glass-card-hover category-card">
                  <div className={`category-icon ${category.color}`}>
                    <category.icon />
                  </div>
                  <h3>{category.name}</h3>
                  <p>{category.description}</p>
                  <div className="category-meta">
                    <span>{category.questions} questions</span>
                    <span className="category-time">
                      <Clock />
                      {category.time} min
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                    <button
                      className="btn btn-hero btn-default btn-full"
                      onClick={() => createTest(category.id, category.questions)}
                      disabled={loading}
                    >
                      Start Test
                      <ArrowRight />
                    </button>
                    <button
                      className="btn btn-outline btn-default"
                      onClick={() => createTest(category.id, Math.min(10, category.questions))}
                      disabled={loading}
                    >
                      Quick (10)
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="glass-card recent-scores">
              <h2>Recent Test Scores</h2>
              <div className="scores-list">
                {[
                  { name: "Quantitative", score: 87, date: "Dec 3, 2024", questions: 30 },
                  { name: "Logical Reasoning", score: 72, date: "Dec 2, 2024", questions: 25 },
                  { name: "Verbal Reasoning", score: 91, date: "Dec 1, 2024", questions: 25 },
                ].map((test, index) => (
                  <div key={index} className="score-item">
                    <div className="score-info">
                      <h4>{test.name}</h4>
                      <span className="score-meta">{test.date} • {test.questions} questions</span>
                    </div>
                    <div className={`score-value ${test.score >= 80 ? 'high' : test.score >= 60 ? 'medium' : 'low'}`}>
                      {test.score}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Render: loading / error inside test view
  if (loading && view === "test") {
    return (
      <div className="aptitude-page">
        <Navbar />
        <main className="aptitude-main">
          <div className="aptitude-container">
            <div className="glass-card">Loading test…</div>
          </div>
        </main>
      </div>
    );
  }

  // Render: test taking view
  if (view === "test") {
    const q = questions[currentQuestion];
    const chosen = answers[currentQuestion]?.answerIndex ?? null;

    return (
      <div className="aptitude-page">
        <Navbar />
        <main className="aptitude-main">
          <div className="aptitude-container">
            <div className="glass-card test-progress">
              <div className="test-progress-header">
                <span className="test-progress-label">Question {currentQuestion + 1} of {questions.length}</span>

                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div className="test-timer">
                    <Clock /> <span>{formatTime(timeLeft)}</span>
                  </div>
                </div>
              </div>

              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="glass-card question-card">
              <span className={`question-category-badge ${q?.category === 'quant' ? 'primary' : q?.category === 'verbal' ? 'success' : 'warning'}`}>
                {q?.category === 'quant' ? 'Quantitative' : q?.category === 'verbal' ? 'Verbal' : 'Logical'}
              </span>
              <h2>{q?.question || "Loading question..."}</h2>

              <div className="options-list">
                {q?.options?.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => selectAnswer(currentQuestion, idx)}
                    className={`option-btn ${chosen === idx ? 'selected' : ''}`}
                  >
                    <div className="option-content">
                      <div className="option-letter">{String.fromCharCode(65 + idx)}</div>
                      <span className="option-text">{opt}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="test-navigation">
              <button className="btn btn-outline btn-default" onClick={prev} disabled={currentQuestion === 0}>
                Previous
              </button>

              <div className="question-dots" style={{ display: "flex", gap: 8, alignItems: "center" }}>
                {questions.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => goToQuestion(idx)}
                    className={`question-dot ${currentQuestion === idx ? 'current' : answers[idx]?.answerIndex !== null ? 'answered' : ''}`}
                    title={`Question ${idx + 1}`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>

              <button className="btn btn-hero btn-default" onClick={next} disabled={currentQuestion === questions.length - 1}>
                Next <ChevronRight />
              </button>
            </div>

            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button className="btn btn-outline btn-default" onClick={() => {
                if (window.confirm("Submit test now?")) handleSubmit();
              }}>
                Submit Test
              </button>

              <button className="btn btn-default" onClick={resetToCategories}>
                Exit Test
              </button>
            </div>

            {error && <div style={{ color: "var(--danger, #ff6b6b)", marginTop: 12 }}>{error}</div>}
          </div>
        </main>
      </div>
    );
  }

  // Render: result/review view
  if (view === "result" && result) {
    return (
      <div className="aptitude-page">
        <Navbar />
        <main className="aptitude-main">
          <div className="aptitude-container">
            <div className="glass-card results-card">
              <Trophy className={`results-icon ${result.percentage >= 70 ? 'success' : 'default'}`} />
              <h1>Test Complete!</h1>
              <p>Score: {result.score} / {result.total} • {result.percentage}%</p>

              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <button className="btn btn-hero btn-default" onClick={() => { resetToCategories(); }}>
                  Take Another Test
                </button>

                <button className="btn btn-outline btn-default" onClick={() => {
                  // review already shown below; just scroll
                  const el = document.querySelector(".review-section");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}>
                  Review Answers
                </button>
              </div>
            </div>

            <div className="review-section">
              <h2>Answer Review</h2>
              {result.review.map((r, idx) => (
                <div key={r.questionId} className="glass-card review-card">
                  <div className="review-content">
                    {r.isCorrect ? <CheckCircle2 className="review-icon correct" /> : <XCircle className="review-icon incorrect" />}
                    <div className="review-body">
                      <p className="review-question"><strong>Q{idx+1}:</strong> {r.question}</p>
                      <div className="review-options">
                        {r.options.map((opt, optIndex) => (
                          <div
                            key={optIndex}
                            className={`review-option ${optIndex === r.correct ? 'correct' : (optIndex === r.chosen ? 'wrong' : '')}`}
                          >
                            <strong>{String.fromCharCode(65 + optIndex)}.</strong> {opt} {optIndex === r.correct ? <span style={{color:'green'}}> (Correct)</span> : optIndex === r.chosen ? <span style={{color:'orange'}}> (Your answer)</span> : null}
                          </div>
                        ))}
                      </div>
                      {r.explanation && <div className="review-explanation"><p><strong>Explanation:</strong> {r.explanation}</p></div>}
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </main>
      </div>
    );
  }

  // Fallback
  return null;
};

export default Aptitude;
