
import { useEffect, useState } from "react";
import {
  BookOpen,
  ClipboardList,
  Trophy,
  CheckCircle2,
  XCircle,
  Search,
  LoaderCircle,
  AlertCircle,
  CalendarDays,
  RefreshCw,
  Eye,
  ArrowLeft,
  Clock
} from "lucide-react";

import {
  getStudentGrammarPracticeHistory
} from "../../firebase/grammarPracticeService";

import "./GrammarPracticeHistory.css";

function GrammarPracticeHistory({ embedded = false }) {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAttempt, setSelectedAttempt] = useState(null);

  // =====================================
  // LOAD PRACTICE HISTORY
  // =====================================

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getStudentGrammarPracticeHistory();

      setAttempts(result || []);
    } catch (err) {
      console.error("Load grammar practice history error:", err);

      setError(
        err.message ||
        "Unable to load your grammar practice history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (timestamp) => {
    if (!timestamp) return "Date unavailable";

    const date = timestamp.toDate
      ? timestamp.toDate()
      : new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleString("en-PH", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // =====================================
  // SUMMARY STATISTICS
  // =====================================

  const totalAttempts = attempts.length;

  const averageScore = totalAttempts
    ? Math.round(
        attempts.reduce(
          (total, attempt) =>
            total + (Number(attempt.score) || 0),
          0
        ) / totalAttempts
      )
    : 0;

  const highestScore = totalAttempts
    ? Math.max(
        ...attempts.map(
          (attempt) => Number(attempt.score) || 0
        )
      )
    : 0;

  const totalCorrectAnswers = attempts.reduce(
    (total, attempt) =>
      total + (Number(attempt.correctAnswers) || 0),
    0
  );

  // =====================================
  // FILTER HISTORY
  // =====================================

  const filteredAttempts = attempts.filter((attempt) => {
    const search = searchTerm.toLowerCase();

    return (
      attempt.practiceTitle?.toLowerCase().includes(search) ||
      attempt.category?.toLowerCase().includes(search) ||
      attempt.difficulty?.toLowerCase().includes(search)
    );
  });

  // =====================================
  // SCORE LABEL
  // =====================================

  const getScoreLabel = (score) => {
    if (score >= 90) return "Excellent";
    if (score >= 80) return "Very Good";
    if (score >= 75) return "Good";
    if (score >= 60) return "Needs Improvement";

    return "Keep Practicing";
  };

  // =====================================
  // VIEW ATTEMPT DETAILS
  // =====================================

  const viewAttemptDetails = (attempt) => {
    setSelectedAttempt(attempt);
  };

  const closeAttemptDetails = () => {
    setSelectedAttempt(null);
  };

  // =====================================
  // ATTEMPT DETAILS VIEW
  // =====================================

  if (selectedAttempt) {
    const attemptAnswers = selectedAttempt.answers || [];

    return (
      <div className="grammar-history-content">

        <button
          type="button"
          className="practice-back"
          onClick={closeAttemptDetails}
        >
          <ArrowLeft size={16} />
          Back to Practice History
        </button>

        <section className="history-header">
          <div>
            <span className="history-eyebrow">
              ATTEMPT REVIEW
            </span>

            <h1>
              {selectedAttempt.practiceTitle ||
                selectedAttempt.category ||
                "Grammar Practice"}
            </h1>

            <p>
              Review your answers and check which questions
              you answered correctly.
            </p>
          </div>

          <div className="history-header-icon">
            <BookOpen size={34} />
          </div>
        </section>

        <section className="attempt-detail-summary">

          <div className="attempt-detail-score">
            <span>Final Score</span>
            <h2>{Number(selectedAttempt.score) || 0}%</h2>
            <strong>
              {getScoreLabel(Number(selectedAttempt.score) || 0)}
            </strong>
          </div>

          <div className="attempt-detail-stat">
            <CheckCircle2 size={21} />
            <span>Correct Answers</span>
            <strong>{selectedAttempt.correctAnswers || 0}</strong>
          </div>

          <div className="attempt-detail-stat">
            <XCircle size={21} />
            <span>Incorrect Answers</span>
            <strong>{selectedAttempt.incorrectAnswers || 0}</strong>
          </div>

          <div className="attempt-detail-stat">
            <ClipboardList size={21} />
            <span>Total Questions</span>
            <strong>{selectedAttempt.totalQuestions || attemptAnswers.length}</strong>
          </div>

        </section>

        <section className="attempt-detail-information">
          <div>
            <span>Category</span>
            <strong>
              {selectedAttempt.category || "General Grammar"}
            </strong>
          </div>

          <div>
            <span>Difficulty</span>
            <strong>
              {selectedAttempt.difficulty || "Beginner"}
            </strong>
          </div>

          <div>
            <span>Completed</span>
            <strong>
              <CalendarDays size={15} />
              {formatDate(selectedAttempt.completedAt)}
            </strong>
          </div>
        </section>

        <section className="history-section attempt-questions-section">

          <div className="history-section-heading">
            <div>
              <h2>Question Review</h2>
              <p>
                Check your selected answers and the correct answers.
              </p>
            </div>
          </div>

          {attemptAnswers.length === 0 ? (
            <div className="history-state">
              <AlertCircle size={32} />

              <h3>No Answer Details Available</h3>

              <p>
                The saved attempt does not contain individual
                question records.
              </p>
            </div>
          ) : (
            <div className="attempt-question-list">

              {attemptAnswers.map((answer, index) => (
                <article
                  className={`attempt-question-card ${
                    answer.isCorrect
                      ? "attempt-question-correct"
                      : "attempt-question-incorrect"
                  }`}
                  key={answer.questionId || index}
                >

                  <div className="attempt-question-heading">
                    <span>
                      QUESTION {index + 1}
                    </span>

                    <strong>
                      {answer.isCorrect ? (
                        <>
                          <CheckCircle2 size={17} />
                          Correct
                        </>
                      ) : (
                        <>
                          <XCircle size={17} />
                          Incorrect
                        </>
                      )}
                    </strong>
                  </div>

                  <h3>{answer.question || "Question unavailable"}</h3>

                  <div className="attempt-answer-box">
                    <span>Your Answer</span>

                    <p>
                      {answer.selectedOption !== undefined &&
                      answer.selectedOption !== null
                        ? answer.selectedOption
                        : "Not answered"}
                    </p>
                  </div>

                  <div className="attempt-answer-box correct-answer-box">
                    <span>Correct Answer</span>

                    <p>
                      {answer.correctOption !== undefined &&
                      answer.correctOption !== null
                        ? answer.correctOption
                        : "Correct answer unavailable"}
                    </p>
                  </div>

                  <div className="attempt-explanation">
                    <div>
                      <BookOpen size={17} />
                      <strong>Explanation</strong>
                    </div>

                    <p>
                      {answer.explanation ||
                        "No explanation was saved for this question."}
                    </p>
                  </div>

                </article>
              ))}

            </div>
          )}

        </section>

        <button
          type="button"
          className="practice-back"
          onClick={closeAttemptDetails}
        >
          <ArrowLeft size={16} />
          Back to Practice History
        </button>

      </div>
    );
  }

  // =====================================
  // MAIN HISTORY VIEW
  // =====================================

  return (
    <div className="grammar-history-content">

      <section className="history-header">
        <div>
          <span className="history-eyebrow">
            LEARNING RECORDS
          </span>

          <h1>Grammar Practice History</h1>

          <p>
            Review your completed grammar activities,
            monitor your scores, and track your progress.
          </p>
        </div>

        <div className="history-header-icon">
          <BookOpen size={34} />
        </div>
      </section>

      {/* SUMMARY CARDS */}

      <section className="history-summary-grid">

        <article className="history-summary-card">
          <div className="history-summary-icon blue">
            <ClipboardList size={21} />
          </div>

          <div>
            <span>Total Attempts</span>
            <h2>{totalAttempts}</h2>
          </div>
        </article>

        <article className="history-summary-card">
          <div className="history-summary-icon orange">
            <Trophy size={21} />
          </div>

          <div>
            <span>Average Score</span>
            <h2>{averageScore}%</h2>
          </div>
        </article>

        <article className="history-summary-card">
          <div className="history-summary-icon green">
            <CheckCircle2 size={21} />
          </div>

          <div>
            <span>Correct Answers</span>
            <h2>{totalCorrectAnswers}</h2>
          </div>
        </article>

        <article className="history-summary-card">
          <div className="history-summary-icon purple">
            <Trophy size={21} />
          </div>

          <div>
            <span>Highest Score</span>
            <h2>{highestScore}%</h2>
          </div>
        </article>

      </section>

      {/* HISTORY LIST */}

      <section className="history-section">

        <div className="history-section-heading">
          <div>
            <h2>Completed Practices</h2>

            <p>
              Your previously completed grammar activities.
            </p>
          </div>

          <button
            type="button"
            className="history-refresh-button"
            onClick={loadHistory}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="history-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search practice history..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
          />
        </div>

        {loading ? (
          <div className="history-state">
            <LoaderCircle
              size={30}
              className="history-spinner"
            />

            <p>Loading your practice history...</p>
          </div>

        ) : error ? (

          <div className="history-state history-error">
            <AlertCircle size={32} />

            <h3>Unable to Load History</h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={loadHistory}
            >
              Try Again
            </button>
          </div>

        ) : filteredAttempts.length === 0 ? (

          <div className="history-state">
            <BookOpen size={35} />

            <h3>
              {searchTerm
                ? "No Matching Results"
                : "No Practice History Yet"}
            </h3>

            <p>
              {searchTerm
                ? "Try searching using another practice title or category."
                : "Complete a grammar practice activity to see your results here."}
            </p>
          </div>

        ) : (

          <div className="history-table-wrapper">
            <table className="history-table">

              <thead>
                <tr>
                  <th>Practice Activity</th>
                  <th>Difficulty</th>
                  <th>Score</th>
                  <th>Correct</th>
                  <th>Incorrect</th>
                  <th>Completed</th>
                  <th>Details</th>
                </tr>
              </thead>

              <tbody>
                {filteredAttempts.map((attempt) => (
                  <tr key={attempt.id}>

                    <td>
                      <div className="history-practice-name">
                        <div className="history-book-icon">
                          <BookOpen size={18} />
                        </div>

                        <div>
                          <strong>
                            {attempt.practiceTitle ||
                              attempt.category ||
                              "Grammar Practice"}
                          </strong>

                          <span>
                            {attempt.category ||
                              "General Grammar"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="history-difficulty">
                        {attempt.difficulty || "Beginner"}
                      </span>
                    </td>

                    <td>
                      <div className="history-score">
                        <strong>
                          {Number(attempt.score) || 0}%
                        </strong>

                        <span>
                          {getScoreLabel(
                            Number(attempt.score) || 0
                          )}
                        </span>
                        <small className={attempt.isBest ? "history-best-attempt" : "history-attempt-number"}>
                          Attempt {attempt.attemptNumber || "-"}{attempt.isBest ? " - Best score" : ""}
                        </small>
                      </div>
                    </td>

                    <td>
                      <span className="history-correct">
                        <CheckCircle2 size={15} />
                        {attempt.correctAnswers || 0}
                      </span>
                    </td>

                    <td>
                      <span className="history-incorrect">
                        <XCircle size={15} />
                        {attempt.incorrectAnswers || 0}
                      </span>
                    </td>

                    <td>
                      <span className="history-date">
                        <CalendarDays size={15} />
                        {formatDate(attempt.completedAt)}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="history-view-button"
                        onClick={() => viewAttemptDetails(attempt)}
                      >
                        <Eye size={15} />
                        View Details
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

      </section>
    </div>
  );
}

export default GrammarPracticeHistory;
