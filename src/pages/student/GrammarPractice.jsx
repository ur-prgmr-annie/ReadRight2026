
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  XCircle,
  GraduationCap,
  Lightbulb,
  Trophy,
  RotateCcw,
  BookOpen
} from "lucide-react";


import "./StudentDashboard.css";
import "./GrammarPractice.css";

const exercises = [
  {
    id: 1,
    question: "She _____ to school every morning.",
    options: ["walk", "walks", "walking", "walked"],
    answer: 1,
    explanation:
      "The subject 'She' is singular, so the verb must be 'walks' in the simple present tense."
  },
  {
    id: 2,
    question: "The students _____ their assignments on time.",
    options: ["submits", "submitting", "submit", "submission"],
    answer: 2,
    explanation:
      "The subject 'students' is plural, so the correct verb is 'submit'."
  },
  {
    id: 3,
    question: "My brother and sister _____ very helpful.",
    options: ["is", "are", "was", "be"],
    answer: 1,
    explanation:
      "Two subjects joined by 'and' generally form a plural subject, so 'are' is correct."
  },
  {
    id: 4,
    question: "Each of the participants _____ a certificate.",
    options: ["receive", "receiving", "receives", "have received"],
    answer: 2,
    explanation:
      "'Each' is singular, so it takes the singular verb 'receives'."
  },
  {
    id: 5,
    question: "The teacher, together with her students, _____ preparing the activity.",
    options: ["are", "were", "is", "have"],
    answer: 2,
    explanation:
      "The main subject is 'teacher'. The phrase 'together with her students' does not change the subject's singular form."
  }
];

function GrammarPractice() {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState({});
  const [finished, setFinished] = useState(false);

  const exercise = exercises[current];
  const selectedAnswer = answers[exercise.id];
  const isChecked = checked[exercise.id];

  const correctCount = exercises.filter(
    (item) => answers[item.id] === item.answer
  ).length;

  const answeredCount = Object.keys(answers).length;
  const progress = (answeredCount / exercises.length) * 100;

  const chooseAnswer = (index) => {
    if (isChecked) return;

    setAnswers((previous) => ({
      ...previous,
      [exercise.id]: index
    }));
  };

  const checkAnswer = () => {
    if (selectedAnswer === undefined) return;

    setChecked((previous) => ({
      ...previous,
      [exercise.id]: true
    }));
  };

  const nextQuestion = () => {
    if (current < exercises.length - 1) {
      setCurrent((previous) => previous + 1);
    } else {
      setFinished(true);
    }
  };

  const restart = () => {
    setCurrent(0);
    setAnswers({});
    setChecked({});
    setFinished(false);
  };

  return (
    <div className="student-page">

        <div className="grammar-practice-content">

          <button className="practice-back" type="button">
            <ArrowLeft size={16} />
            Back to Grammar Lessons
          </button>

          {!finished ? (
            <>
              <section className="practice-header">
                <div>
                  <span className="practice-eyebrow">GRAMMAR PRACTICE</span>
                  <h1>Subject-Verb Agreement</h1>
                  <p>
                    Choose the correct verb to complete each sentence.
                    Check your answer to see an explanation.
                  </p>
                </div>

                <div className="practice-info">
                  <GraduationCap size={21} />
                  <div>
                    <strong>5 Exercises</strong>
                    <span>Beginner Level</span>
                  </div>
                </div>
              </section>

              <section className="practice-progress-card">
                <div className="practice-progress-heading">
                  <div>
                    <strong>Your Practice Progress</strong>
                    <span>
                      {answeredCount} of {exercises.length} answered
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
                    EXERCISE {current + 1} OF {exercises.length}
                  </div>

                  <h2>{exercise.question}</h2>

                  <p className="exercise-instruction">
                    Select one correct answer.
                  </p>

                  <div className="exercise-options">
                    {exercise.options.map((option, index) => {
                      const selected = selectedAnswer === index;
                      const correct = exercise.answer === index;

                      let className = "";

                      if (selected) className += " selected";
                      if (isChecked && correct) className += " correct";
                      if (isChecked && selected && !correct) {
                        className += " incorrect";
                      }

                      return (
                        <button
                          type="button"
                          key={option}
                          disabled={isChecked}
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
                        selectedAnswer === exercise.answer
                          ? "feedback-correct"
                          : "feedback-incorrect"
                      }`}
                    >
                      <div className="feedback-title">
                        {selectedAnswer === exercise.answer
                          ? <CheckCircle2 size={19} />
                          : <Lightbulb size={19} />
                        }

                        <strong>
                          {selectedAnswer === exercise.answer
                            ? "Excellent! Correct Answer."
                            : "Not quite! Learn from this answer."}
                        </strong>
                      </div>

                      <p>{exercise.explanation}</p>
                    </div>
                  )}

                  <div className="exercise-actions">
                    <button
                      type="button"
                      className="practice-previous"
                      disabled={current === 0}
                      onClick={() => setCurrent((previous) => previous - 1)}
                    >
                      <ArrowLeft size={16} />
                      Previous
                    </button>

                    {!isChecked ? (
                      <button
                        type="button"
                        className="check-answer-button"
                        disabled={selectedAnswer === undefined}
                        onClick={checkAnswer}
                      >
                        Check Answer
                        <CheckCircle2 size={16} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="practice-next"
                        onClick={nextQuestion}
                      >
                        {current === exercises.length - 1
                          ? "View Results"
                          : "Next Exercise"}
                        <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                </section>

                <aside className="practice-sidebar">
                  <div className="exercise-overview">
                    <h3>Exercise Overview</h3>
                    <p>Track your answers as you practice.</p>

                    <div className="exercise-number-list">
                      {exercises.map((item, index) => (
                        <button
                          key={item.id}
                          type="button"
                          className={`
                            ${current === index ? "active" : ""}
                            ${checked[item.id] ? "completed" : ""}
                          `}
                          onClick={() => setCurrent(index)}
                        >
                          <span>{index + 1}</span>
                          <strong>
                            Exercise {index + 1}
                          </strong>
                          {checked[item.id] && (
                            <CheckCircle2 size={16} />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="practice-tip">
                    <div>
                      <Lightbulb size={19} />
                      <strong>Grammar Tip</strong>
                    </div>

                    <p>
                      Always identify the subject of a sentence before
                      choosing the correct verb. A singular subject
                      generally takes a singular verb, while a plural
                      subject takes a plural verb.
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
            <section className="practice-result">
              <div className="practice-result-icon">
                <Trophy size={38} />
              </div>

              <span className="practice-eyebrow">PRACTICE COMPLETED</span>
              <h1>Well Done!</h1>
              <p>You have completed your grammar practice activity.</p>

              <div className="practice-result-score">
                <span>Your Score</span>
                <h2>{correctCount} / {exercises.length}</h2>
                <strong>
                  {Math.round((correctCount / exercises.length) * 100)}%
                </strong>
              </div>

              <div className="practice-result-stats">
                <div>
                  <strong>{correctCount}</strong>
                  <span>Correct</span>
                </div>

                <div>
                  <strong>{exercises.length - correctCount}</strong>
                  <span>Incorrect</span>
                </div>

                <div>
                  <strong>{answeredCount}</strong>
                  <span>Attempted</span>
                </div>
              </div>

              <div className="practice-result-message">
                {correctCount === exercises.length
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
            </section>
          )}

          <footer className="dashboard-footer">
            © 2026 ReadRight. READ. UNDERSTAND. WRITE. IMPROVE.
          </footer>
        </div>
    </div>
  );
}

export default GrammarPractice;
