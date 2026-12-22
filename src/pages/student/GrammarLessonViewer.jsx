
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  GraduationCap,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { getGrammarLessonById } from "../../firebase/grammarLessonService";
import {
  startGrammarLesson,
  getGrammarLessonProgress,
  completeGrammarLesson,
} from "../../firebase/grammarProgressService";

import "./GrammarLessonViewer.css";

function GrammarLessonViewer() {
  const { lessonId } = useParams();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadLesson = async () => {
      try {
        setLoading(true);
        setError("");
        setSuccess("");

        const data = await getGrammarLessonById(lessonId);

        if (!isMounted) return;

        setLesson(data);

        // Get existing student progress
        const existingProgress =
          await getGrammarLessonProgress(lessonId);

        if (!isMounted) return;

        // Start lesson if it is not completed
        if (!existingProgress || existingProgress.status !== "completed") {
          const updatedProgress = await startGrammarLesson(lessonId);

          if (isMounted) {
            setProgress(updatedProgress);
          }
        } else {
          setProgress(existingProgress);
        }
      } catch (err) {
        console.error("Load grammar lesson error:", err);

        if (isMounted) {
          setError(
            err.message || "Unable to load this grammar lesson."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (lessonId) {
      loadLesson();
    }

    return () => {
      isMounted = false;
    };
  }, [lessonId]);

  const handleCompleteLesson = async () => {
    try {
      setCompleting(true);
      setError("");
      setSuccess("");

      await completeGrammarLesson(lessonId);

      setProgress((previous) => ({
        ...previous,
        status: "completed",
        progress: 100,
      }));

      setSuccess("Congratulations! You completed this grammar lesson.");
    } catch (err) {
      console.error("Complete grammar lesson error:", err);
      setError(err.message || "Unable to complete this lesson.");
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="grammar-viewer-state">
        <LoaderCircle className="grammar-viewer-spinner" size={32} />
        <p>Loading grammar lesson...</p>
      </div>
    );
  }

  if (error && !lesson) {
    return (
      <div className="grammar-viewer-state">
        <AlertCircle size={36} />
        <h2>Lesson Unavailable</h2>
        <p>{error}</p>

        <button onClick={() => navigate("/student/grammar-lessons")}>
          <ArrowLeft size={16} />
          Back to Grammar Lessons
        </button>
      </div>
    );
  }

  if (!lesson) return null;

  const isCompleted = progress?.status === "completed";

  return (
    <div className="grammar-viewer-page">
      <button
        className="grammar-viewer-back"
        onClick={() => navigate("/student/grammar-lessons")}
      >
        <ArrowLeft size={18} />
        Back to Grammar Lessons
      </button>

      <div className="grammar-viewer-header">
        <span className="grammar-viewer-category">
          {lesson.category}
        </span>

        <h1>{lesson.title}</h1>

        <p>{lesson.description}</p>

        <div className="grammar-viewer-meta">
          <span>
            <GraduationCap size={16} />
            {lesson.gradeLevel}
          </span>

          <span>
            <BookOpen size={16} />
            {lesson.difficulty}
          </span>

          <span>
            <Clock size={16} />
            {lesson.duration} minutes
          </span>
        </div>

        {progress && (
          <div className="grammar-viewer-progress">
            <span>
              Lesson Status: <strong>
                {isCompleted ? "Completed" : "In Progress"}
              </strong>
            </span>

            {isCompleted && (
              <CheckCircle2 size={18} />
            )}
          </div>
        )}
      </div>

      <article className="grammar-viewer-content">
        <h2>Lesson Content</h2>

        <div className="grammar-viewer-body">
          {lesson.content}
        </div>
      </article>

      {error && (
        <div className="grammar-viewer-message grammar-viewer-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="grammar-viewer-message grammar-viewer-success">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <div className="grammar-viewer-footer">
        {isCompleted ? (
          <button
            className="grammar-viewer-completed"
            disabled
          >
            <CheckCircle2 size={18} />
            Lesson Completed
          </button>
        ) : (
          <button
            className="grammar-viewer-complete"
            onClick={handleCompleteLesson}
            disabled={completing || !progress}
          >
            {completing ? (
              <>
                <LoaderCircle className="grammar-viewer-spinner" size={18} />
                Saving Progress...
              </>
            ) : (
              <>
                <CheckCircle2 size={18} />
                Mark as Completed
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

export default GrammarLessonViewer;
