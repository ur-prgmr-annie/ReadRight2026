
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flag,
  Clock,
  Send,
  X,
  Trophy,
  RotateCcw
} from "lucide-react";


import "./StudentDashboard.css";
import "./Comprehension.css";

const questions = [
  {
    id: 1,
    question: "What is the main idea of the reading passage?",
    options: [
      "Success comes only from natural talent.",
      "Perseverance helps people overcome challenges and achieve goals.",
      "People should avoid difficult situations.",
      "Mistakes always lead to failure."
    ],
    answer: 1,
    explanation:
      "The passage emphasizes that perseverance, determination, and consistent effort help people overcome challenges and reach their goals."
  },
  {
    id: 2,
    question: "What does the word 'perseverance' mean in the passage?",
    options: [
      "Giving up when something becomes difficult.",
      "Avoiding responsibilities.",
      "Continuing to try despite difficulties.",
      "Completing tasks without effort."
    ],
    answer: 2,
    explanation:
      "Perseverance means continuing to make an effort even when challenges arise."
  },
  {
    id: 3,
    question: "What should a student do when struggling with a difficult lesson?",
    options: [
      "Stop studying the lesson.",
      "Ignore the activities.",
      "Wait for someone else to complete the work.",
      "Review the lesson, ask questions, and practice regularly."
    ],
    answer: 3,
    explanation:
      "The passage describes reviewing, asking questions, and practicing regularly as helpful ways to overcome learning difficulties."
  },
  {
    id: 4,
    question: "According to the passage, what can obstacles teach people?",
    options: [
      "Patience, responsibility, and problem-solving.",
      "How to avoid learning new skills.",
      "Why effort is unnecessary.",
      "Why goals should be abandoned."
    ],
    answer: 0,
    explanation:
      "Challenges and obstacles provide opportunities to develop patience, responsibility, and problem-solving skills."
  },
  {
    id: 5,
    question: "What is the message of the final paragraph?",
    options: [
      "Success should happen immediately.",
      "Only large achievements are important.",
      "Consistent effort and learning from experiences are valuable.",
      "People should never make mistakes."
    ],
    answer: 2,
    explanation:
      "The final paragraph reminds readers that success involves consistent effort, learning, and the courage to keep moving forward."
  }
];

function Comprehension() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState([]);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const question = questions[currentQuestion];

  const answeredCount = Object.keys(answers).length;
  const progress = (answeredCount / questions.length) * 100;

  const score = questions.reduce((total, item) => {
    return total + (answers[item.id] === item.answer ? 1 : 0);
  }, 0);

  const selectAnswer = (optionIndex) => {
    setAnswers((previous) => ({
      ...previous,
      [question.id]: optionIndex
    }));
  };

  const toggleFlag = () => {
    setFlagged((previous) =>
      previous.includes(question.id)
        ? previous.filter((id) => id !== question.id)
        : [...previous, question.id]
    );
  };

  const finishAssessment = () => {
    setSubmitted(true);
    setShowSubmitModal(false);
  };

  const restartAssessment = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setFlagged([]);
    setSubmitted(false);
    setShowSubmitModal(false);
  };

  return (
    <div className="student-page">

        <div className="comprehension-content">

          <button className="assessment-back" type="button">
            <ArrowLeft size={16} />
            Back to Reading Passage
          </button>

          {!submitted ? (
            <>
              <section className="assessment-header">
                <div>
                  <span className="assessment-eyebrow">
                    READING COMPREHENSION
                  </span>

                  <h1>Test Your Understanding</h1>

                  <p>
                    Answer the questions based on the passage
                    "The Power of Perseverance."
                  </p>
                </div>

                <div className="assessment-time">
                  <Clock size={19} />
                  <div>
                    <strong>5 Questions</strong>
                    <span>Practice Assessment</span>
                  </div>
                </div>
              </section>

              <div className="assessment-progress-card">
                <div className="assessment-progress-heading">
                  <div>
                    <strong>Assessment Progress</strong>
                    <span>{answeredCount} of {questions.length} answered</span>
                  </div>
                  <strong>{Math.round(progress)}%</strong>
                </div>

                <div className="assessment-progress-track">
                  <div
                    className="assessment-progress-fill"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>

              <div className="assessment-layout">

                {/* QUESTION AREA */}

                <section className="question-card">
                  <div className="question-top">
                    <span className="question-number">
                      QUESTION {currentQuestion + 1} OF {questions.length}
                    </span>

                    <button
                      type="button"
                      className={`flag-question ${
                        flagged.includes(question.id) ? "flagged" : ""
                      }`}
                      onClick={toggleFlag}
                    >
                      <Flag size={16} />
                      {flagged.includes(question.id)
                        ? "Flagged"
                        : "Mark for Review"}
                    </button>
                  </div>

                  <h2>{question.question}</h2>

                  <p className="question-instruction">
                    Select the best answer from the choices below.
                  </p>

                  <div className="answer-options">
                    {question.options.map((option, index) => {
                      const selected = answers[question.id] === index;

                      return (
                        <button
                          type="button"
                          key={index}
                          className={`answer-option ${
                            selected ? "selected" : ""
                          }`}
                          onClick={() => selectAnswer(index)}
                        >
                          <span className="option-letter">
                            {String.fromCharCode(65 + index)}
                          </span>

                          <span className="option-text">{option}</span>

                          {selected && (
                            <CheckCircle2
                              size={19}
                              className="option-check"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="question-navigation">
                    <button
                      type="button"
                      className="previous-question"
                      disabled={currentQuestion === 0}
                      onClick={() =>
                        setCurrentQuestion((previous) => previous - 1)
                      }
                    >
                      <ArrowLeft size={16} />
                      Previous
                    </button>

                    {currentQuestion < questions.length - 1 ? (
                      <button
                        type="button"
                        className="next-question"
                        onClick={() =>
                          setCurrentQuestion((previous) => previous + 1)
                        }
                      >
                        Next Question
                        <ArrowRight size={16} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="submit-assessment"
                        onClick={() => setShowSubmitModal(true)}
                      >
                        <Send size={16} />
                        Submit Assessment
                      </button>
                    )}
                  </div>
                </section>

                {/* QUESTION NAVIGATION */}

                <aside className="question-sidebar">
                  <div className="question-navigation-card">
                    <h3>Question Overview</h3>
                    <p>Choose a question to navigate.</p>

                    <div className="question-number-grid">
                      {questions.map((item, index) => (
                        <button
                          type="button"
                          key={item.id}
                          className={`
                            ${currentQuestion === index ? "current" : ""}
                            ${answers[item.id] !== undefined ? "answered" : ""}
                            ${flagged.includes(item.id) ? "marked" : ""}
                          `}
                          onClick={() => setCurrentQuestion(index)}
                        >
                          {index + 1}
                        </button>
                      ))}
                    </div>

                    <div className="question-legend">
                      <span><i className="legend-current"></i> Current</span>
                      <span><i className="legend-answered"></i> Answered</span>
                      <span><i className="legend-flagged"></i> For Review</span>
                    </div>
                  </div>

                  <div className="assessment-summary-card">
                    <h3>Your Progress</h3>

                    <div className="summary-row">
                      <span>Answered</span>
                      <strong>{answeredCount}</strong>
                    </div>

                    <div className="summary-row">
                      <span>Unanswered</span>
                      <strong>{questions.length - answeredCount}</strong>
                    </div>

                    <div className="summary-row">
                      <span>For Review</span>
                      <strong>{flagged.length}</strong>
                    </div>

                    <div className="summary-reminder">
                      <BookOpen size={17} />
                      Review your answers before submitting.
                    </div>
                  </div>
                </aside>
              </div>
            </>
          ) : (
            /* RESULT SCREEN */

            <section className="assessment-result">
              <div className="result-icon">
                <Trophy size={37} />
              </div>

              <span className="assessment-eyebrow">
                ASSESSMENT COMPLETED
              </span>

              <h1>Great job!</h1>

              <p>Your reading comprehension practice has been submitted.</p>

              <div className="result-score-card">
                <span>Your Score</span>
                <h2>{score} / {questions.length}</h2>
                <strong>
                  {Math.round((score / questions.length) * 100)}%
                </strong>
              </div>

              <div className="result-details">
                <div>
                  <strong>{answeredCount}</strong>
                  <span>Answered</span>
                </div>

                <div>
                  <strong>{questions.length - answeredCount}</strong>
                  <span>Unanswered</span>
                </div>

                <div>
                  <strong>{questions.length - score}</strong>
                  <span>Incorrect</span>
                </div>
              </div>

              <h3>Review Your Answers</h3>

              <div className="answer-review-list">
                {questions.map((item, index) => {
                  const correct = answers[item.id] === item.answer;

                  return (
                    <div className="answer-review-item" key={item.id}>
                      <div className="review-heading">
                        <strong>Question {index + 1}</strong>
                        <span className={correct ? "correct" : "incorrect"}>
                          {correct ? "Correct" : "Incorrect"}
                        </span>
                      </div>

                      <p>{item.question}</p>

                      <span>
                        Your answer: {
                          answers[item.id] !== undefined
                            ? item.options[answers[item.id]]
                            : "Not answered"
                        }
                      </span>

                      <span className="correct-answer">
                        Correct answer: {item.options[item.answer]}
                      </span>

                      <div className="answer-explanation">
                        {item.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                className="restart-assessment"
                onClick={restartAssessment}
              >
                <RotateCcw size={16} />
                Try Again
              </button>
            </section>
          )}

        </div>

        {showSubmitModal && (
          <div className="assessment-modal-overlay">
            <div className="assessment-modal">
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowSubmitModal(false)}
                aria-label="Close confirmation"
              >
                <X size={19} />
              </button>

              <div className="modal-icon">
                <Send size={24} />
              </div>

              <h2>Submit Your Assessment?</h2>

              <p>
                You have answered {answeredCount} out of {questions.length}
                {" "}questions.
              </p>

              {answeredCount < questions.length && (
                <div className="unanswered-warning">
                  You still have {questions.length - answeredCount}
                  {" "}unanswered question(s).
                </div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-submit"
                  onClick={() => setShowSubmitModal(false)}
                >
                  Go Back
                </button>

                <button
                  type="button"
                  className="confirm-submit"
                  onClick={finishAssessment}
                >
                  Confirm Submission
                </button>
              </div>
            </div>
          </div>
        )}

    </div>
  );
}

export default Comprehension;
