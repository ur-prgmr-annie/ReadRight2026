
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
  CalendarDays,
  Download,
  Sparkles,
  LoaderCircle
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import {
  getStudentActivities,
  getStudentSubmissions,
  saveStudentActivityDraft,
  submitStudentActivity
} from "../../firebase/activityService";

import "./StudentDashboard.css";
import "./WritingWorkshop.css";

const API_BASE_URL = "http://localhost:3000";

function formatDate(value) {
  if (!value) return "No deadline";

  const date = value?.toDate ? value.toDate() : new Date(value);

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
    if (activity.dueDate && submission.submittedAt) {
      const dueDate = activity.dueDate?.toDate
        ? activity.dueDate.toDate()
        : new Date(activity.dueDate);

      const submittedAt = submission.submittedAt?.toDate
        ? submission.submittedAt.toDate()
        : new Date(submission.submittedAt);

      if (
        !Number.isNaN(dueDate.getTime()) &&
        !Number.isNaN(submittedAt.getTime()) &&
        submittedAt > dueDate
      ) {
        return "Late";
      }
    }

    return "Submitted";
  }

  return "Pending";
}

function isPdfAttachment(assignment) {
  const fileName = assignment?.fileName?.toLowerCase() || "";
  const fileType = assignment?.fileType?.toLowerCase() || "";
  const format = assignment?.format?.toLowerCase() || "";

  return (
    fileName.endsWith(".pdf") ||
    fileType.includes("pdf") ||
    format === "pdf"
  );
}

function WritingWorkshop() {
  const { currentUser, loading: authLoading } = useAuth();

  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [currentText, setCurrentText] = useState("");

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showAttachmentViewer, setShowAttachmentViewer] = useState(false);

  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [loadingAttachment, setLoadingAttachment] = useState(false);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // AI WRITING ASSISTANT STATES
  const [reviewingWriting, setReviewingWriting] = useState(false);
  const [writingFeedback, setWritingFeedback] = useState("");
  const [writingFeedbackError, setWritingFeedbackError] = useState("");

  // CLEAN UP TEMPORARY PDF URL
  useEffect(() => {
    if (!attachmentUrl) return undefined;

    return () => {
      window.URL.revokeObjectURL(attachmentUrl);
    };
  }, [attachmentUrl]);

  // LOAD WRITING ACTIVITIES AND SUBMISSIONS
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
          (activity) => ["writing", "summarization"].includes(
            activity.activityType?.toLowerCase()
          )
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

  // FIND SELECTED SUBMISSION
  const currentSubmission = useMemo(() => {
    if (!selectedAssignment) return null;

    return submissions.find(
      (submission) =>
        submission.activityId === selectedAssignment.id
    ) || null;
  }, [selectedAssignment, submissions]);

  // LOAD EXISTING RESPONSE
  useEffect(() => {
    if (!selectedAssignment) {
      setCurrentText("");
      setWritingFeedback("");
      setWritingFeedbackError("");
      return;
    }

    setCurrentText(currentSubmission?.answerText || "");
    setShowFeedback(false);
    setSuccessMessage("");

    // Reset AI feedback when changing assignments
    setWritingFeedback("");
    setWritingFeedbackError("");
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
        activeFilter === "All" || status === activeFilter;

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
      (submission.status === "submitted" ||
        submission.status === "graded") &&
      assignments.some(
        (activity) => activity.id === submission.activityId
      )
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

  // CLOSE PDF VIEWER
  const closeAttachmentViewer = () => {
    setShowAttachmentViewer(false);
    setAttachmentUrl("");
  };

  // SELECT ASSIGNMENT
  const selectAssignment = (assignment) => {
    closeAttachmentViewer();
    setSelectedAssignment(assignment);
    setShowFeedback(false);
    setError("");
    setSuccessMessage("");
    setWritingFeedback("");
    setWritingFeedbackError("");
  };

  // GET AUTHENTICATED BACKEND REQUEST HEADERS
  const getAttachmentHeaders = async () => {
    if (!currentUser) {
      throw new Error("Please sign in again to access this attachment.");
    }

    const token = await currentUser.getIdToken();

    return {
      Authorization: `Bearer ${token}`
    };
  };

  // VIEW PDF WITHOUT DOWNLOADING IT
  const viewAttachment = async () => {
    if (!selectedAssignment?.id || !currentUser) return;

    if (!isPdfAttachment(selectedAssignment)) {
      setError("Only PDF attachments can be viewed in the browser.");
      return;
    }

    try {
      setLoadingAttachment(true);
      setError("");

      const headers = await getAttachmentHeaders();

      const response = await fetch(
        `${API_BASE_URL}/api/writing-activities/${encodeURIComponent(
          selectedAssignment.id
        )}/view`,
        {
          method: "GET",
          headers
        }
      );

      if (!response.ok) {
        let message = "Unable to open the PDF attachment.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Keep the default error message.
        }

        throw new Error(message);
      }

      const blob = await response.blob();

      if (blob.type && !blob.type.toLowerCase().includes("pdf")) {
        throw new Error("The attachment is not a valid PDF file.");
      }

      const temporaryUrl = window.URL.createObjectURL(blob);

      setAttachmentUrl(temporaryUrl);
      setShowAttachmentViewer(true);
    } catch (err) {
      console.error("View attachment error:", err);

      setError(
        err.message || "Unable to open the PDF attachment."
      );
    } finally {
      setLoadingAttachment(false);
    }
  };

  // DOWNLOAD ONLY WHEN THE DOWNLOAD BUTTON IS CLICKED
  const downloadAttachment = async () => {
    if (!selectedAssignment?.id || !currentUser) {
      setError("No attachment is available to download.");
      return;
    }

    try {
      setLoadingAttachment(true);
      setError("");

      const headers = await getAttachmentHeaders();

      const response = await fetch(
        `${API_BASE_URL}/api/writing-activities/${encodeURIComponent(
          selectedAssignment.id
        )}/download`,
        {
          method: "GET",
          headers
        }
      );

      if (!response.ok) {
        let message = "Unable to download the attachment.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Keep the default error message.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const temporaryUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = temporaryUrl;
      link.download =
        selectedAssignment.fileName || "assignment-file";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.setTimeout(() => {
        window.URL.revokeObjectURL(temporaryUrl);
      }, 1000);
    } catch (err) {
      console.error("Download attachment error:", err);

      setError(
        err.message || "Unable to download the attachment."
      );
    } finally {
      setLoadingAttachment(false);
    }
  };

  // SAVE DRAFT
  const saveDraft = async () => {
    if (!selectedAssignment || !currentUser?.uid) return;

    if (!currentText.trim()) {
      setError("Please write your response before saving your draft.");
      return;
    }

    try {
      setSavingDraft(true);
      setError("");
      setSuccessMessage("");

      await saveStudentActivityDraft(
        currentUser.uid,
        selectedAssignment,
        currentText.trim()
      );

      const updatedSubmissions = await getStudentSubmissions(
        currentUser.uid
      );

      setSubmissions(updatedSubmissions || []);

      setSuccessMessage("Your writing draft was saved successfully.");
    } catch (err) {
      console.error("Save writing draft error:", err);

      setError(
        err.message || "Unable to save your writing draft."
      );
    } finally {
      setSavingDraft(false);
    }
  };

  // SUBMIT ASSIGNMENT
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

      setSuccessMessage(
        "Your writing assignment was submitted successfully."
      );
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

  // AI WRITING ASSISTANT
  const reviewWriting = async () => {
    if (!currentText.trim()) {
      setWritingFeedbackError(
        "Please write your response before requesting feedback."
      );
      return;
    }

    if (!currentUser) {
      setWritingFeedbackError(
        "Please sign in again to use the AI Writing Assistant."
      );
      return;
    }

    try {
      setReviewingWriting(true);
      setWritingFeedback("");
      setWritingFeedbackError("");

      const token = await currentUser.getIdToken();

      const response = await fetch(
        `${API_BASE_URL}/api/writing-assistant/review`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            text: currentText.trim(),
            assignmentTitle:
              selectedAssignment?.title || "Writing Assignment",
            instructions:
              selectedAssignment?.instructions ||
              selectedAssignment?.description ||
              ""
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to review your writing."
        );
      }

      setWritingFeedback(result.feedback || "");
    } catch (err) {
      console.error("AI Writing Assistant error:", err);

      setWritingFeedbackError(
        err.message ||
          "Unable to review your writing. Please try again."
      );
    } finally {
      setReviewingWriting(false);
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
                      <span>
                        {assignment.activityType === "summarization"
                          ? "Summarization"
                          : "Writing"}
                      </span>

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
                    <span className="editor-category">
                      {selectedAssignment.activityType === "summarization"
                        ? "SUMMARIZATION"
                        : "WRITING"}
                    </span>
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

                {/* ATTACHMENT */}
                {selectedAssignment.fileUrl && (
                  <div className="writing-attachment">
                    <div className="writing-attachment-icon">
                      <FileText size={20} />
                    </div>

                    <div className="writing-attachment-info">
                      <strong>
                        {selectedAssignment.fileName ||
                          "Assignment Attachment"}
                      </strong>

                      <span>
                        {selectedAssignment.fileType ||
                          "Attached learning material"}
                      </span>
                    </div>

                    <div className="writing-attachment-actions">

                      {isPdfAttachment(selectedAssignment) && (
                        <button
                          type="button"
                          className="writing-attachment-button"
                          onClick={viewAttachment}
                          disabled={loadingAttachment}
                        >
                          {loadingAttachment
                            ? "Opening..."
                            : "View File"}

                          {!loadingAttachment && (
                            <ArrowRight size={15} />
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        className="writing-attachment-download"
                        onClick={downloadAttachment}
                        disabled={loadingAttachment}
                      >
                        <Download size={15} />
                        {loadingAttachment ? "Processing..." : "Download"}
                      </button>

                    </div>
                  </div>
                )}

                <div className="editor-toolbar">
                  <span>YOUR RESPONSE</span>
                  <span>Plain Text Editor</span>
                </div>

                <textarea
                  className="writing-textarea"
                  value={currentText}
                  onChange={(e) => {
                    setCurrentText(e.target.value);
                    setWritingFeedback("");
                    setWritingFeedbackError("");
                  }}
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
                    onClick={saveDraft}
                    disabled={
                      !currentText.trim() ||
                      isSubmitted ||
                      isGraded ||
                      savingDraft ||
                      submitting
                    }
                  >
                    <Save size={16} />
                    {savingDraft ? "Saving..." : "Save Draft"}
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

                {/* AI FEEDBACK ERROR */}
                {writingFeedbackError && (
                  <div className="writing-error-message ai-writing-error">
                    <AlertCircle size={17} />
                    {writingFeedbackError}
                  </div>
                )}

                {/* AI FEEDBACK RESULT */}
                {writingFeedback && (
                  <div className="ai-writing-feedback">
                    <div className="ai-writing-feedback-heading">
                      <div className="ai-writing-feedback-title">
                        <Sparkles size={19} />

                        <div>
                          <strong>AI Writing Feedback</strong>
                          <span>
                            Suggestions to help improve your writing
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setWritingFeedback("")}
                        aria-label="Close AI feedback"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <div className="ai-writing-feedback-content">
                      {writingFeedback}
                    </div>

                    <div className="ai-writing-feedback-note">
                      <Lightbulb size={16} />

                      <span>
                        Use these suggestions to improve your work.
                        Your original response has not been changed.
                      </span>
                    </div>
                  </div>
                )}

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

            {/* AI WRITING ASSISTANT */}
            <div className="guidance-card ai-writing-card">
              <div className="guidance-icon">
                <Sparkles size={20} />
              </div>

              <h3>AI Writing Assistant</h3>

              <p>
                Get helpful feedback on grammar, spelling, sentence
                clarity, and organization before submitting your work.
              </p>

              <button
                type="button"
                onClick={reviewWriting}
                disabled={
                  !currentText.trim() ||
                  reviewingWriting ||
                  !selectedAssignment
                }
              >
                {reviewingWriting ? (
                  <>
                    <LoaderCircle
                      size={16}
                      className="ai-writing-spinner"
                    />
                    Reviewing...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    Review My Writing
                  </>
                )}
              </button>

              <span className="ai-writing-helper">
                {isSubmitted || isGraded
                  ? "You can review your submitted response."
                  : "Review your draft before submitting."}
              </span>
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

      {/* PDF VIEWER */}
      {showAttachmentViewer && attachmentUrl && (
        <div className="writing-modal-overlay">
          <div className="writing-attachment-modal">
            <div className="writing-attachment-modal-header">
              <div>
                <h2>
                  {selectedAssignment?.fileName ||
                    "Assignment Attachment"}
                </h2>
                <p>PDF assignment learning material</p>
              </div>

              <button
                type="button"
                onClick={closeAttachmentViewer}
                aria-label="Close viewer"
              >
                <X size={20} />
              </button>
            </div>

            <iframe
              src={attachmentUrl}
              title="Writing Assignment PDF"
              className="writing-attachment-frame"
            />
          </div>
        </div>
      )}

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
