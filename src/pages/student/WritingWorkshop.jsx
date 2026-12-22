
import { useEffect, useMemo, useState } from "react";
import {
  PenTool,
  Clock,
  BookOpen,
  Search,
  ArrowRight,
  FileText,
  Save,
  Send,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  X,
  Lightbulb,
  CalendarDays
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import {
  getStudentActivities,
  getStudentSubmissions,
  submitStudentActivity
} from "../../firebase/activityService";

import "./StudentDashboard.css";
import "./WritingWorkshop.css";

function formatDate(value) {
  if (!value) return "No deadline";

  const date = value?.toDate
    ? value.toDate()
    : new Date(value);

  if (Number.isNaN(date.getTime())) return "No deadline";

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
}

function getSubmissionStatus(submission, activity) {
  if (!submission) return "Pending";

  if (submission.status === "graded") return "Graded";

  if (submission.status === "submitted") {
    if (activity.dueDate) {
      const dueDate = activity.dueDate?.toDate
        ? activity.dueDate.toDate()
        : new Date(activity.dueDate);

      if (
        !Number.isNaN(dueDate.getTime()) &&
        submission.submittedAt
      ) {
        const submittedAt = submission.submittedAt?.toDate
          ? submission.submittedAt.toDate()
          : new Date(submission.submittedAt);

        if (submittedAt > dueDate) return "Late";
      }
    }

    return "Submitted";
  }

  return "Pending";
}

function WritingWorkshop() {
  const { currentUser, loading: authLoading } = useAuth();

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [currentText, setCurrentText] = useState("");

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // LOAD WRITING ACTIVITIES AND STUDENT SUBMISSIONS
  useEffect(() => {
    if (authLoading) return;

    if (!currentUser?.uid) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const loadWritingActivities = async () => {
      try {
        setLoading(true);
        setError("");

        const [activitiesData, submissionsData] = await Promise.all([
          getStudentActivities(currentUser.uid),
          getStudentSubmissions(currentUser.uid)
        ]);

        if (!isMounted) return;

        const writingActivities = (activitiesData || []).filter(
          (activity) =>
            activity.activityType?.toLowerCase() === "writing"
        );

        setAssignments(writingActivities);
        setSubmissions(submissionsData || []);

        setSelectedAssignment((previous) => {
          if (!previous) return writingActivities[0] || null;

          return (
            writingActivities.find(
              (activity) => activity.id === previous.id
            ) || writingActivities[0] || null
          );
        });
      } catch (err) {
        console.error("Load Writing Workshop error:", err);

        if (isMounted) {
          setError(
            err.message || "Unable to load your writing assignments."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadWritingActivities();

    return () => {
      isMounted = false;
    };
  }, [currentUser?.uid, authLoading]);

  // FIND THE SELECTED ASSIGNMENT'S SUBMISSION
  const currentSubmission = useMemo(() => {
    if (!selectedAssignment) return null;

    return submissions.find(
      (submission) =>
        submission.activityId === selectedAssignment.id
    ) || null;
  }, [selectedAssignment, submissions]);

  // LOAD EXISTING SUBMISSION TEXT
  useEffect(() => {
    if (!selectedAssignment) {
      setCurrentText("");
      return;
    }

    setCurrentText(currentSubmission?.answerText || "");
    setShowFeedback(false);
    setSuccessMessage("");
  }, [selectedAssignment?.id, currentSubmission?.id]);

  const wordCount = useMemo(() => {
    return currentText.trim()
      ? currentText.trim().split(/\s+/).length
      : 0;
  }, [currentText]);

  const getStatus = (activity) => {
    const submission = submissions.find(
      (item) => item.activityId === activity.id
    );

    return getSubmissionStatus(submission, activity);
  };

  const filteredAssignments = useMemo(() => {
    return assignments.filter((item) => {
      const status = getStatus(item);

      const matchesSearch = item.title
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All" ||
        status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [assignments, submissions, search, activeFilter]);

  const currentStatus = selectedAssignment
    ? getStatus(selectedAssignment)
    : "Pending";

  const isGraded = currentSubmission?.status === "graded";
  const isSubmitted = currentSubmission?.status === "submitted";

  const submittedCount = submissions.filter((submission) => {
    return (
      submission.status === "submitted" ||
      submission.status === "graded"
    ) && assignments.some(
      (activity) => activity.id === submission.activityId
    );
  }).length;

  const gradedCount = submissions.filter((submission) => {
    return (
      submission.status === "graded" &&
      assignments.some(
        (activity) => activity.id === submission.activityId
      )
    );
  }).length;

  const pendingCount = assignments.filter(
    (activity) => getStatus(activity) === "Pending"
  ).length;

  const selectAssignment = (assignment) => {
    setSelectedAssignment(assignment);
    setShowFeedback(false);
    setError("");
    setSuccessMessage("");
  };

  // SUBMIT WRITING ASSIGNMENT
  const submitAssignment = async () => {
    if (!selectedAssignment || !currentUser?.uid) return;

    if (!currentText.trim()) {
      setError("Please write your response before submitting.");
      setShowSubmitModal(false);
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccessMessage("");

      await submitStudentActivity(
        currentUser.uid,
        selectedAssignment,
        currentText.trim()
      );

      const updatedSubmissions = await getStudentSubmissions(
        currentUser.uid
      );

      setSubmissions(updatedSubmissions || []);
      setShowSubmitModal(false);

      setSuccessMessage("Your writing assignment was submitted successfully.");
    } catch (err) {
      console.error("Submit writing assignment error:", err);

      setError(
        err.message || "Unable to submit your writing assignment."
      );

      setShowSubmitModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  const getFeedbackText = () => {
    return currentSubmission?.feedback?.trim() || "";
  };

  if (authLoading || loading) {
    return (
      <div className="student-page">
        <div className="writing-content">
          <div className="writing-loading">
            Loading your writing assignments...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="student-page">
      <div className="writing-content">

        <div className="writing-breadcrumb">
          Student Portal <span>/</span> My Learning <span>/</span>
          <strong>Writing Workshop</strong>
        </div>

        <section className="writing-page-heading">
          <div>
            <span className="writing-eyebrow">MY LEARNING</span>
            <h1>Writing Workshop</h1>
            <p>
              Express your ideas, develop your writing skills,
              and turn what you learn into meaningful work.
            </p>
          </div>

          <div className="writing-heading-icon">
            <PenTool size={27} />
          </div>
        </section>

        {/* SUMMARY */}
        <section className="writing-summary">
          <div>
            <FileText size={21} />
            <span>Assigned Tasks</span>
            <strong>{assignments.length}</strong>
          </div>

          <div>
            <Clock size={21} />
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </div>

          <div>
            <CheckCircle2 size={21} />
            <span>Submitted</span>
            <strong>{submittedCount}</strong>
          </div>

          <div>
            <MessageSquare size={21} />
            <span>Graded</span>
            <strong>{gradedCount}</strong>
          </div>
        </section>

        {error && (
          <div className="writing-error-message">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        {successMessage && (
          <div className="writing-success-message">
            <CheckCircle2 size={17} />
            {successMessage}
          </div>
        )}

        <section className="writing-workspace">

          {/* ASSIGNMENT LIST */}
          <aside className="writing-assignment-panel">
            <div className="assignment-panel-heading">
              <div>
                <h2>My Assignments</h2>
                <p>Select an assignment to begin.</p>
              </div>

              <span>{filteredAssignments.length}</span>
            </div>

            <div className="writing-search">
              <Search size={16} />
              <input
                placeholder="Search assignments..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="writing-filters">
              {["All", "Pending", "Submitted", "Late", "Graded"].map(
                (filter) => (
                  <button
                    type="button"
                    key={filter}
                    className={activeFilter === filter ? "active" : ""}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                  </button>
                )
              )}
            </div>

            <div className="assignment-list">
              {filteredAssignments.map((assignment) => {
                const status = getStatus(assignment);

                return (
                  <button
                    type="button"
                    key={assignment.id}
                    className={`assignment-list-item ${
                      selectedAssignment?.id === assignment.id
                        ? "selected"
                        : ""
                    }`}
                    onClick={() => selectAssignment(assignment)}
                  >
                    <div className="assignment-list-top">
                      <span>Writing</span>

                      <span
                        className={`writing-status ${
                          status.toLowerCase().replace(" ", "-")
                        }`}
                      >
                        {status}
                      </span>
                    </div>

                    <strong>{assignment.title}</strong>

                    <p>{assignment.description}</p>

                    <div className="assignment-list-footer">
                      <span>
                        <CalendarDays size={13} />
                        {formatDate(assignment.dueDate)}
                      </span>

                      <ArrowRight size={15} />
                    </div>
                  </button>
                );
              })}

              {filteredAssignments.length === 0 && (
                <div className="writing-empty">
                  {assignments.length === 0
                    ? "No writing assignments have been published for your classes yet."
                    : "No assignments found."}
                </div>
              )}
            </div>
          </aside>

          {/* EDITOR */}
          <section className="writing-editor-panel">
            {selectedAssignment ? (
              <>
                <div className="editor-heading">
                  <div>
                    <span className="editor-category">WRITING</span>
                    <h2>{selectedAssignment.title}</h2>
                    <p>
                      {selectedAssignment.description ||
                        "Writing assignment"}
                    </p>
                  </div>

                  <span
                    className={`writing-status ${
                      currentStatus.toLowerCase().replace(" ", "-")
                    }`}
                  >
                    {currentStatus}
                  </span>
                </div>

                <div className="assignment-instructions">
                  <div className="instruction-title">
                    <BookOpen size={18} />
                    <strong>Assignment Instructions</strong>
                  </div>

                  <p>
                    {selectedAssignment.instructions ||
                      selectedAssignment.description ||
                      "Follow the instructions provided by your teacher."}
                  </p>

                  <div className="writing-requirements">
                    <span>
                      <FileText size={14} />
                      Total Points: {selectedAssignment.totalPoints || 0}
                    </span>

                    <span>
                      <Clock size={14} />
                      Due: {formatDate(selectedAssignment.dueDate)}
                    </span>
                  </div>
                </div>

                <div className="editor-toolbar">
                  <span>YOUR RESPONSE</span>
                  <span>Plain Text Editor</span>
                </div>

                <textarea
                  className="writing-textarea"
                  value={currentText}
                  onChange={(e) => setCurrentText(e.target.value)}
                  placeholder="Start writing your response here..."
                  disabled={isSubmitted || isGraded}
                />

                <div className="writing-editor-footer">
                  <span>
                    Word count: <strong>{wordCount}</strong>
                  </span>

                  <span>
                    {isGraded
                      ? "Your work has been graded."
                      : isSubmitted
                        ? "Your work has been submitted."
                        : "Review your response before submitting."}
                  </span>
                </div>

                <div className="writing-editor-actions">
                  <button
                    type="button"
                    className="save-draft-button"
                    disabled
                    title="Draft saving will be connected in the next step."
                  >
                    <Save size={16} />
                    Save Draft
                  </button>

                  <button
                    type="button"
                    className="submit-writing-button"
                    disabled={
                      !currentText.trim() ||
                      isSubmitted ||
                      isGraded ||
                      submitting
                    }
                    onClick={() => setShowSubmitModal(true)}
                  >
                    <Send size={16} />
                    Submit Work
                  </button>
                </div>

                {(isSubmitted || isGraded) && (
                  <div className="submitted-notice">
                    <CheckCircle2 size={18} />
                    {isGraded
                      ? "Your work has been reviewed by your teacher."
                      : "Your work has been submitted successfully."}
                  </div>
                )}

                {isGraded && (
                  <div className="writing-grade-display">
                    <strong>Teacher's Score</strong>
                    <span>
                      {currentSubmission.score ?? 0} /{" "}
                      {selectedAssignment.totalPoints || 0}
                    </span>
                  </div>
                )}

                <div className="writing-feedback-toggle">
                  <button
                    type="button"
                    onClick={() => setShowFeedback(!showFeedback)}
                  >
                    <MessageSquare size={17} />
                    Teacher Feedback
                    <span>{showFeedback ? "Hide" : "View"}</span>
                  </button>

                  {showFeedback && (
                    <div className="teacher-feedback">
                      {getFeedbackText() ? (
                        <>
                          <strong>Teacher's Comments</strong>
                          <p>{getFeedbackText()}</p>
                        </>
                      ) : (
                        <>
                          <strong>No feedback yet</strong>
                          <p>
                            Your teacher's comments and evaluation will
                            appear here after your work has been reviewed.
                          </p>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="writing-empty-editor">
                <FileText size={42} />
                <h2>No Writing Assignment Selected</h2>
                <p>
                  Published writing assignments from your teachers
                  will appear here.
                </p>
              </div>
            )}
          </section>

          {/* WRITING GUIDANCE */}
          <aside className="writing-guidance-panel">
            <div className="guidance-card">
              <div className="guidance-icon">
                <Lightbulb size={21} />
              </div>

              <h3>Writing Tips</h3>

              <ul>
                <li>Understand the writing prompt first.</li>
                <li>Organize your ideas before writing.</li>
                <li>Use clear and complete sentences.</li>
                <li>Check your grammar and spelling.</li>
                <li>Review your work before submitting.</li>
              </ul>
            </div>

            <div className="guidance-card ai-writing-card">
              <div className="guidance-icon">
                <PenTool size={20} />
              </div>

              <h3>AI Writing Assistant</h3>

              <p>
                Get learning suggestions to help improve clarity,
                organization, and grammar in your writing.
              </p>

              <button type="button" disabled>
                Coming Soon
              </button>
            </div>

            <div className="guidance-card writing-reminder">
              <AlertCircle size={19} />

              <div>
                <strong>Before submitting</strong>
                <p>
                  Make sure your response follows your teacher's
                  instructions and is ready for evaluation.
                </p>
              </div>
            </div>
          </aside>

        </section>

        <footer className="dashboard-footer">
          © 2026 ReadRight. READ. UNDERSTAND. WRITE. IMPROVE.
        </footer>
      </div>

      {/* SUBMISSION CONFIRMATION */}
      {showSubmitModal && selectedAssignment && (
        <div className="writing-modal-overlay">
          <div className="writing-modal">
            <button
              type="button"
              className="writing-modal-close"
              onClick={() => setShowSubmitModal(false)}
              aria-label="Close"
            >
              <X size={19} />
            </button>

            <div className="writing-modal-icon">
              <Send size={24} />
            </div>

            <h2>Submit Your Work?</h2>

            <p>
              Are you sure you want to submit
              <strong> {selectedAssignment.title}</strong>?
              You won't be able to edit it after submission.
            </p>

            <div className="writing-modal-count">
              Word count: <strong>{wordCount}</strong>
            </div>

            <div className="writing-modal-actions">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                disabled={submitting}
              >
                Continue Editing
              </button>

              <button
                type="button"
                onClick={submitAssignment}
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Confirm Submission"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default WritingWorkshop;
