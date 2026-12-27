
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  GraduationCap,
  Lightbulb,
  Trophy,
  RotateCcw,
  BookOpen,
  LoaderCircle,
  AlertCircle,
  Clock,
  ClipboardList,
  Search
} from "lucide-react";

import {
  saveGrammarPracticeAttempt,
  getStudentGrammarPracticeHistory
} from "../../firebase/grammarPracticeService";

import {
  getPublishedGrammarPractices
} from "../../firebase/grammarPracticeManagementService";

import GrammarPracticeHistory from "./GrammarPracticeHistory";

import "./StudentDashboard.css";
import "./GrammarPractice.css";

function GrammarPractice() {
  const [practices, setPractices] = useState([]);
  const [practiceAttempts, setPracticeAttempts] = useState([]);
  const [lastAttemptResult, setLastAttemptResult] = useState(null);
  const [selectedPractice, setSelectedPractice] = useState(null);

  const [activeTab, setActiveTab] = useState("practices");
  const [historyRefresh, setHistoryRefresh] = useState(0);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [finished, setFinished] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // =====================================
  // LOAD PUBLISHED GRAMMAR PRACTICES
  // =====================================

  useEffect(() => {
    loadPractices();
  }, []);

  const loadPractices = async () => {
    try {
      setLoading(true);
      setLoadError("");

      const [result, history] = await Promise.all([
        getPublishedGrammarPractices(),
        getStudentGrammarPracticeHistory()
      ]);
      setPractices(result || []);
      setPracticeAttempts(history || []);
    } catch (error) {
      console.error("Load published grammar practices error:", error);

      setLoadError(
        error.message ||
        "Unable to load grammar practice activities."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // SELECT PRACTICE
  // =====================================

  const openPractice = (practice) => {
    const usedAttempts = practiceAttempts.filter((attempt) => attempt.practiceId === practice.id).length;
    if (usedAttempts >= 3) return;
    setLastAttemptResult(null);
    setSelectedPractice(practice);
    setCurrent(0);
    setAnswers({});
    setChecked({});
    setFinished(false);
    setSaveError("");
  };

  const backToPractices = () => {
    setSelectedPractice(null);
    setCurrent(0);
    setAnswers({});
    setChecked({});
    setFinished(false);
    setSaveError("");
  };

  // =====================================
  // CURRENT QUESTION
  // =====================================

  const questions = selectedPractice?.questions || [];
  const exercise = questions[current];

  const selectedAnswer = answers[current];
  const isChecked = checked[current];

  const getCorrectAnswerIndex = (question) => {
    if (!question) return -1;

    if (typeof question.correctAnswer === "number") {
      return question.correctAnswer;
    }

    return question.options.indexOf(question.correctAnswer);
  };

  const correctCount = questions.filter((question, index) => {
    return (
      answers[index] === getCorrectAnswerIndex(question)
    );
  }).length;

  const answeredCount = Object.keys(answers).length;

  const progress = questions.length
    ? (answeredCount / questions.length) * 100
    : 0;

  const finalScore = questions.length
    ? Math.round((correctCount / questions.length) * 100)
    : 0;

  // =====================================
  // SELECT ANSWER
  // =====================================

  const chooseAnswer = (index) => {
    if (isChecked || saving) return;

    setAnswers((previous) => ({
      ...previous,
      [current]: index
    }));
  };

  // =====================================
  // CHECK ANSWER
  // =====================================

  const checkAnswer = () => {
    if (selectedAnswer === undefined || saving) return;

    setChecked((previous) => ({
      ...previous,
      [current]: true
    }));
  };

  // =====================================
  // SAVE PRACTICE RESULT
  // =====================================

  const finishPractice = async () => {
    if (saving) return;

    setSaving(true);
    setSaveError("");

    try {
      const attemptAnswers = questions.map((question, index) => {
        const correctIndex = getCorrectAnswerIndex(question);
        const selectedIndex = answers[index];

        return {
          questionId: index + 1,
          question: question.question,
          selectedAnswer: selectedIndex,
          selectedOption: question.options[selectedIndex],
          correctAnswer: correctIndex,
          correctOption: question.options[correctIndex],
          isCorrect: selectedIndex === correctIndex,explanation: question.explanation || ""
        };
      });

      const savedAttempt = await saveGrammarPracticeAttempt({
        practiceId: selectedPractice.id,
        practiceTitle: selectedPractice.title,
        category: selectedPractice.category,
        difficulty: selectedPractice.difficulty,
        totalQuestions: questions.length,
        correctAnswers: correctCount,
        incorrectAnswers: questions.length - correctCount,
        score: finalScore,
        answers: attemptAnswers
      });

      setLastAttemptResult(savedAttempt);
      setPracticeAttempts((previous) => [
        savedAttempt,
        ...previous.map((attempt) => savedAttempt.isBest && attempt.practiceId === savedAttempt.practiceId ? { ...attempt, isBest: false } : attempt)
      ]);
      setFinished(true);

      // Refresh history after successful save.
      setHistoryRefresh((previous) => previous + 1);

    } catch (error) {
      console.error("Save grammar practice error:", error);

      setSaveError(
        error.message ||
        "Unable to save your practice result. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // NEXT QUESTION
  // =====================================

  const nextQuestion = () => {
    if (saving) return;

    if (current < questions.length - 1) {
      setCurrent((previous) => previous + 1);
    } else {
      finishPractice();
    }
  };

  // =====================================
  // RESTART PRACTICE
  // =====================================

  const restart = () => {
    setCurrent(0);
    setAnswers({});
    setChecked({});
    setFinished(false);
    setSaving(false);
    setSaveError("");
  };

  // =====================================
  // FILTER PUBLISHED PRACTICES
  // =====================================

  const filteredPractices = practices.filter((practice) => {
    const search = searchTerm.toLowerCase();

    return (
      practice.title?.toLowerCase().includes(search) ||
      practice.category?.toLowerCase().includes(search) ||
      practice.description?.toLowerCase().includes(search)
    );
  });

  // =====================================
  // MAIN RENDER
  // =====================================

  return (
    <div className="student-page">
      <div className="grammar-practice-content">

        {/* =====================================
            TABS
        ===================================== */}

        {!selectedPractice && (
          <div className="grammar-practice-tabs">
            <button
              type="button"
              className={
                activeTab === "practices" ? "active" : ""
              }
              onClick={() => setActiveTab("practices")}
            >
              <BookOpen size={17} />
              Available Practices
            </button>

            <button
              type="button"
              className={
                activeTab === "history" ? "active" : ""
              }
              onClick={() => setActiveTab("history")}
            >
              <ClipboardList size={17} />
              My Practice History
            </button>
          </div>
        )}

        {/* =====================================
            PRACTICE HISTORY TAB
        ===================================== */}

        {!selectedPractice && activeTab === "history" ? (
          <GrammarPracticeHistory
            key={historyRefresh}
            embedded
          />
        ) : !selectedPractice ? (

          <>
            <button
              className="practice-back"
              type="button"
              onClick={() => {
                setActiveTab("practices");
              }}
            >
              <ArrowLeft size={16} />
              Back to Grammar Lessons
            </button>

            <section className="practice-header">
              <div>
                <span className="practice-eyebrow">
                  GRAMMAR PRACTICE
                </span>

                <h1>Practice Your Grammar Skills</h1>

                <p>
                  Choose a grammar activity published by your teacher
                  and test your understanding.
                </p>
              </div>

              <div className="practice-info">
                <ClipboardList size={21} />

                <div>
                  <strong>{practices.length} Activities</strong>
                  <span>Available Practices</span>
                </div>
              </div>
            </section>

            <div className="grammar-practice-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search grammar activities..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            {loading ? (
              <div className="practice-loading">
                <LoaderCircle size={28} className="loading-spinner" />
                <p>Loading grammar practice activities...</p>
              </div>
            ) : loadError ? (
              <div className="practice-empty">
                <AlertCircle size={30} />

                <h3>Unable to Load Activities</h3>

                <p>{loadError}</p>

                <button
                  type="button"
                  className="check-answer-button"
                  onClick={loadPractices}
                >
                  Try Again
                </button>
              </div>
            ) : filteredPractices.length === 0 ? (
              <div className="practice-empty">
                <BookOpen size={34} />

                <h3>
                  {searchTerm
                    ? "No Matching Activities"
                    : "No Published Activities Yet"}
                </h3>

                <p>
                  {searchTerm
                    ? "Try searching with another title or category."
                    : "Your teacher has not published any grammar practice activities yet. Please check again later."}
                </p>
              </div>
            ) : (
              <section className="published-practice-grid">
                {filteredPractices.map((practice) => (
                  <article
                    className="published-practice-card"
                    key={practice.id}
                  >
                    <div className="published-practice-icon">
                      <BookOpen size={23} />
                    </div>

                    <span className="published-practice-category">
                      {practice.category || "General Grammar"}
                    </span>

                    <h2>{practice.title}</h2>

                    <p className="published-practice-description">
                      {practice.description ||
                        "Improve your grammar skills through this practice activity."}
                    </p>

                    <div className="published-practice-details">
                      <span>
                        <GraduationCap size={15} />
                        {practice.gradeLevel || "All Grades"}
                      </span>

                      <span>
                        <ClipboardList size={15} />
                        {practice.questions?.length || 0} Questions
                      </span>

                      <span>
                        <Clock size={15} />
                        {practice.duration || 0} Minutes
                      </span>
                    </div>

                    <div className="published-practice-attempt-summary">
                      {(() => {
                        const attemptsForPractice = practiceAttempts.filter((attempt) => attempt.practiceId === practice.id);
                        const bestScore = attemptsForPractice.reduce((best, attempt) => Math.max(best, Number(attempt.score) || 0), 0);
                        return <span>{attemptsForPractice.length}/3 attempts used · Best score {attemptsForPractice.length ? `${bestScore}%` : "—"}</span>;
                      })()}
                    </div>
                    <div className="published-practice-footer">
                      <span className="practice-difficulty">
                        {practice.difficulty || "Beginner"}
                      </span>

                      <button
                        type="button"
                        className="published-practice-button"
                        onClick={() => openPractice(practice)}
                        disabled={practiceAttempts.filter((attempt) => attempt.practiceId === practice.id).length >= 3}
                      >
                        {practiceAttempts.filter((attempt) => attempt.practiceId === practice.id).length >= 3 ? "Attempts Complete" : "Start Practice"}
                        <ArrowRight size={16} />
                      </button>
                    </div>
                  </article>
                ))}
              </section>
            )}
          </>

        ) : !finished ? (

          <>
            {/* =====================================
                ACTIVE PRACTICE
            ===================================== */}

            <button
              className="practice-back"
              type="button"
              onClick={backToPractices}
            >
              <ArrowLeft size={16} />
              Back to Grammar Activities
            </button>

            <section className="practice-header">
              <div>
                <span className="practice-eyebrow">
                  GRAMMAR PRACTICE
                </span>

                <h1>{selectedPractice.title}</h1>

                <p>
                  {selectedPractice.instructions ||
                    "Choose the correct answer for each question."}
                </p>
              </div>

              <div className="practice-info">
                <GraduationCap size={21} />

                <div>
                  <strong>{questions.length} Questions</strong>
                  <span>{selectedPractice.difficulty} Level</span>
                </div>
              </div>
            </section>

            <section className="practice-progress-card">
              <div className="practice-progress-heading">
                <div>
                  <strong>Your Practice Progress</strong>

                  <span>
                    {answeredCount} of {questions.length} answered
                  </span>
                </div>

                <strong>{Math.round(progress)}%</strong>
              </div>

              <div className="practice-progress-track">
                <div
                  className="practice-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </section>

            <div className="practice-layout">
              <section className="exercise-card">
                <div className="exercise-number">
                  QUESTION {current + 1} OF {questions.length}
                </div>

                <h2>{exercise?.question}</h2>

                <p className="exercise-instruction">
                  Select one correct answer.
                </p>

                <div className="exercise-options">
                  {(exercise?.options || []).map((option, index) => {
                    const selected = selectedAnswer === index;
                    const correct =
                      getCorrectAnswerIndex(exercise) === index;

                    let className = "";

                    if (selected) className += " selected";
                    if (isChecked && correct) className += " correct";

                    if (isChecked && selected && !correct) {
                      className += " incorrect";
                    }

                    return (
                      <button
                        type="button"
                        key={`${current}-${index}`}
                        disabled={isChecked || saving}
                        className={`exercise-option${className}`}
                        onClick={() => chooseAnswer(index)}
                      >
                        <span className="exercise-letter">
                          {String.fromCharCode(65 + index)}
                        </span>

                        <span>{option}</span>

                        {isChecked && correct && (
                          <CheckCircle2 size={19} />
                        )}

                        {isChecked && selected && !correct && (
                          <XCircle size={19} />
                        )}
                      </button>
                    );
                  })}
                </div>

                {isChecked && (
                  <div
                    className={`answer-feedback ${
                      selectedAnswer === getCorrectAnswerIndex(exercise)
                        ? "feedback-correct"
                        : "feedback-incorrect"
                    }`}
                  >
                    <div className="feedback-title">
                      {selectedAnswer === getCorrectAnswerIndex(exercise)
                        ? <CheckCircle2 size={19} />
                        : <Lightbulb size={19} />
                      }

                      <strong>
                        {selectedAnswer === getCorrectAnswerIndex(exercise)
                          ? "Excellent! Correct Answer."
                          : "Not quite! Learn from this answer."}
                      </strong>
                    </div>

                    <p>
                      {exercise.explanation ||
                        "Review the correct answer and continue practicing."}
                    </p>
                  </div>
                )}

                {saveError && (
                  <div className="practice-save-error">
                    <AlertCircle size={18} />
                    <span>{saveError}</span>
                  </div>
                )}

                <div className="exercise-actions">
                  <button
                    type="button"
                    className="practice-previous"
                    disabled={current === 0 || saving}
                    onClick={() =>
                      setCurrent((previous) => previous - 1)
                    }
                  >
                    <ArrowLeft size={16} />
                    Previous
                  </button>

                  {!isChecked ? (
                    <button
                      type="button"
                      className="check-answer-button"
                      disabled={selectedAnswer === undefined || saving}
                      onClick={checkAnswer}
                    >
                      Check Answer
                      <CheckCircle2 size={16} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="practice-next"
                      disabled={saving}
                      onClick={nextQuestion}
                    >
                      {saving ? (
                        <>
                          <LoaderCircle size={16} />
                          Saving Result...
                        </>
                      ) : current === questions.length - 1 ? (
                        <>
                          View Results
                          <ArrowRight size={16} />
                        </>
                      ) : (
                        <>
                          Next Question
                          <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </section>

              <aside className="practice-sidebar">
                <div className="exercise-overview">
                  <h3>Question Overview</h3>

                  <p>Track your answers as you practice.</p>

                  <div className="exercise-number-list">
                    {questions.map((question, index) => (
                      <button
                        key={index}
                        type="button"
                        className={`
                          ${current === index ? "active" : ""}
                          ${checked[index] ? "completed" : ""}
                        `}
                        onClick={() => {
                          if (!saving) setCurrent(index);
                        }}
                        disabled={saving}
                      >
                        <span>{index + 1}</span>

                        <strong>Question {index + 1}</strong>

                        {checked[index] && (
                          <CheckCircle2 size={16} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="practice-tip">
                  <div>
                    <Lightbulb size={19} />
                    <strong>Instructions</strong>
                  </div>

                  <p>
                    {selectedPractice.instructions ||
                      "Read each question carefully, choose your answer, and check it before moving to the next question."}
                  </p>
                </div>

                <div className="practice-score">
                  <BookOpen size={19} />

                  <div>
                    <strong>{correctCount} Correct Answers</strong>
                    <span>Keep practicing to improve!</span>
                  </div>
                </div>
              </aside>
            </div>
          </>

        ) : (

          /* =====================================
             PRACTICE RESULTS
          ===================================== */

          <section className="practice-result">
            <div className="practice-result-icon">
              <Trophy size={38} />
            </div>

            <span className="practice-eyebrow">
              PRACTICE COMPLETED
            </span>

            <h1>Well Done!</h1>

            <p>
              You have completed "{selectedPractice.title}".
              Your result has been saved.
            </p>

            <div className="practice-result-score">
              <span>Your Score</span>

              <h2>
                {correctCount} / {questions.length}
              </h2>

              <strong>{finalScore}%</strong>
              <small className="practice-best-result">
                Attempt {lastAttemptResult?.attemptNumber || 1} of 3 · Best recorded score {lastAttemptResult?.bestScore ?? finalScore}%
              </small>
            </div>

            <div className="practice-result-stats">
              <div>
                <strong>{correctCount}</strong>
                <span>Correct</span>
              </div>

              <div>
                <strong>{questions.length - correctCount}</strong>
                <span>Incorrect</span>
              </div>

              <div>
                <strong>{answeredCount}</strong>
                <span>Attempted</span>
              </div>
            </div>

            <div className="practice-result-message">
              {correctCount === questions.length
                ? "Excellent work! You answered every question correctly."
                : "Keep practicing! Review the explanations and try again."}
            </div>

            <button
              type="button"
              className="practice-restart"
              onClick={restart}
            >
              <RotateCcw size={16} />
              Practice Again
            </button>

            <button
              type="button"
              className="practice-back"
              onClick={backToPractices}
            >
              <ArrowLeft size={16} />
              Back to Grammar Activities
            </button>
          </section>
        )}

        <footer className="dashboard-footer">
          Â© 2026 ReadRight. READ. UNDERSTAND. WRITE. IMPROVE.
        </footer>
      </div>
    </div>
  );
}

export default GrammarPractice;
