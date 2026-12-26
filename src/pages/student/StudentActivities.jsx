
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../apiClient";

import {
  getStudentActivities,
  getStudentSubmissions,
  submitStudentActivity,
  uploadStudentActivityFile
} from "../../firebase/activityService";

import "./StudentActivities.css";


function StudentActivities() {
  const { currentUser, userProfile, loading: authLoading } = useAuth();

  const [activities, setActivities] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [selectedActivity, setSelectedActivity] = useState(null);
  const [attachmentPreviewUrl, setAttachmentPreviewUrl] = useState("");
  const [attachmentLoading, setAttachmentLoading] = useState(false);
  const [answerText, setAnswerText] = useState("");
  const [submissionFile, setSubmissionFile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =====================================
  // DATE HELPERS
  // =====================================

  const getDateValue = (value) => {
    if (!value) return null;

    if (typeof value === "string") {
      const date = new Date(`${value.slice(0, 10)}T23:59:59`);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    if (value?.toDate) {
      const date = value.toDate();
      date.setHours(23, 59, 59, 999);
      return date;
    }

    if (value instanceof Date) {
      const date = new Date(value);
      date.setHours(23, 59, 59, 999);
      return date;
    }

    return null;
  };

  const formatDate = (value) => {
    const date = getDateValue(value);

    if (!date) return "No due date";

    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  };

  const isPastDue = (activity) => {
    const dueDate = getDateValue(activity.dueDate);

    return dueDate ? new Date() > dueDate : false;
  };

  // =====================================
  // LOAD STUDENT DATA
  // =====================================

  const loadStudentData = async () => {
    if (!currentUser) return;

    setLoading(true);
    setError("");

    try {
      const [studentActivities, studentSubmissions] = await Promise.all([
        getStudentActivities(currentUser.uid),
        getStudentSubmissions(currentUser.uid)
      ]);

      setActivities(studentActivities || []);
      setSubmissions(studentSubmissions || []);
    } catch (err) {
      console.error("Error loading student activities:", err);
      setError(err.message || "Unable to load activities.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;

    if (!currentUser || userProfile?.role !== "student") {
      setLoading(false);
      return;
    }

    loadStudentData();
  }, [currentUser, userProfile, authLoading]);

  // =====================================
  // SUBMISSION HELPERS
  // =====================================

  const getSubmission = (activityId) => {
    return submissions.find(
      (submission) => submission.activityId === activityId
    );
  };

  const getActivityStatus = (activity) => {
    const submission = getSubmission(activity.id);

    if (submission?.status === "graded") {
      return "graded";
    }

    if (
      submission?.status === "submitted" ||
      submission?.status === "completed"
    ) {
      return "submitted";
    }

    if (isPastDue(activity)) {
      return "past due";
    }

    return "upcoming";
  };

  const isCompleted = (activity) => {
    const status = getActivityStatus(activity);

    return status === "submitted" || status === "graded";
  };

  const getStatusLabel = (activity) => {
    const status = getActivityStatus(activity);

    const labels = {
      upcoming: "Upcoming",
      "past due": "Past Due",
      submitted: "Submitted",
      graded: "Graded"
    };

    return labels[status] || "Upcoming";
  };

  const getActivityTypeLabel = (type) => {
    const labels = {
      reading: "Reading",
      grammar: "Grammar",
      writing: "Writing",
      summarization: "Summarization"
    };

    return labels[type] || type || "Activity";
  };

  const getClassLabel = (activity) => {
    if (activity.className) {
      return activity.className;
    }

    if (activity.gradeLevel && activity.section) {
      return `${activity.gradeLevel} - ${activity.section}`;
    }

    if (activity.gradeLevel) {
      return activity.gradeLevel;
    }

    return "My Class";
  };

  // =====================================
  // STATISTICS
  // =====================================

  const upcomingCount = activities.filter(
    (activity) => getActivityStatus(activity) === "upcoming"
  ).length;

  const pastDueCount = activities.filter(
    (activity) => getActivityStatus(activity) === "past due"
  ).length;

  const completedCount = activities.filter(
    (activity) => isCompleted(activity)
  ).length;

  // =====================================
  // FILTER ACTIVITIES
  // =====================================

  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      const submission = submissions.find(
        (item) => item.activityId === activity.id
      );

      let activityStatus = "upcoming";

      if (submission?.status === "graded") {
        activityStatus = "graded";
      } else if (
        submission?.status === "submitted" ||
        submission?.status === "completed"
      ) {
        activityStatus = "submitted";
      } else {
        const dueDate = getDateValue(activity.dueDate);

        if (dueDate && new Date() > dueDate) {
          activityStatus = "past due";
        }
      }

      const matchesSearch =
        activity.title?.toLowerCase().includes(search.toLowerCase()) ||
        activity.id?.toLowerCase().includes(search.toLowerCase()) ||
        activity.description?.toLowerCase().includes(search.toLowerCase());

      const matchesType =
        typeFilter === "All Types" ||
        activity.activityType === typeFilter;

      let matchesStatus = true;

      if (statusFilter === "Upcoming") {
        matchesStatus = activityStatus === "upcoming";
      } else if (statusFilter === "Past Due") {
        matchesStatus = activityStatus === "past due";
      } else if (statusFilter === "Completed") {
        matchesStatus =
          activityStatus === "submitted" ||
          activityStatus === "graded";
      }

      return matchesSearch && matchesType && matchesStatus;
    });
  }, [activities, submissions, search, typeFilter, statusFilter]);

  // =====================================
  // OPEN ACTIVITY DETAILS
  // =====================================

  const handleOpenActivity = (activity) => {
    setAttachmentPreviewUrl("");
    setSelectedActivity(activity);
    setError("");
    setSuccess("");

    const submission = getSubmission(activity.id);

    setAnswerText(submission?.answerText || "");
    setSubmissionFile(null);
  };

  const handleViewAttachment = async () => {
    if (!selectedActivity?.id || !currentUser) return;
    setAttachmentLoading(true);
    setError("");
    try {
      const token = await currentUser.getIdToken();
      const response = await apiFetch(
        `/api/writing-activities/${encodeURIComponent(selectedActivity.id)}/view`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!response.ok) {
        let message = "Unable to open the attachment.";
        try {
          const result = await response.json();
          message = result.message || message;
        } catch { /* Keep the default message. */ }
        throw new Error(message);
      }
      const blob = await response.blob();
      if (!blob.type.toLowerCase().includes("pdf")) {
        throw new Error("Only PDF attachments can be previewed in the app.");
      }
      setAttachmentPreviewUrl((previousUrl) => {
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        return URL.createObjectURL(blob);
      });
    } catch (err) {
      setError(err.message || "Unable to open the attachment.");
    } finally {
      setAttachmentLoading(false);
    }
  };

  useEffect(() => () => {
    if (attachmentPreviewUrl) URL.revokeObjectURL(attachmentPreviewUrl);
  }, [attachmentPreviewUrl]);

  // =====================================
  // SUBMIT ACTIVITY
  // =====================================

  const handleSubmitActivity = async (e) => {
    e.preventDefault();

    if (!currentUser || !selectedActivity) {
      setError("Unable to submit this activity.");
      return;
    }

    if (!answerText.trim() && !submissionFile && !getSubmission(selectedActivity.id)?.fileUrl) {
      setError("Write an answer or attach a file before submitting.");
      return;
    }

    const existingSubmission = getSubmission(selectedActivity.id);

    if (existingSubmission?.status === "graded") {
      setError("This activity has already been graded.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const uploadedFile = submissionFile
        ? await uploadStudentActivityFile(submissionFile)
        : getSubmission(selectedActivity.id)?.fileUrl
          ? {
              fileUrl: getSubmission(selectedActivity.id).fileUrl,
              fileName: getSubmission(selectedActivity.id).fileName,
              fileType: getSubmission(selectedActivity.id).fileType,
              fileSize: getSubmission(selectedActivity.id).fileSize
            }
          : null;
      await submitStudentActivity(
        currentUser.uid,
        selectedActivity,
        answerText,
        uploadedFile
      );

      await loadStudentData();

      setSuccess("Your activity has been submitted successfully.");
      setAnswerText("");
      setSubmissionFile(null);
    } catch (err) {
      console.error("Error submitting activity:", err);
      setError(err.message || "Unable to submit your activity.");
    } finally {
      setSubmitting(false);
    }
  };

  // =====================================
  // LOADING AND ACCESS STATES
  // =====================================

  if (authLoading || loading) {
    return (
      <div className="student-activities-page">
        <p>Loading activities...</p>
      </div>
    );
  }

  if (!currentUser || userProfile?.role !== "student") {
    return (
      <div className="student-activities-page">
        <p>You are not authorized to access this page.</p>
      </div>
    );
  }

  // =====================================
  // PAGE
  // =====================================

  return (
    <div className="student-activities-page">

      {/* PAGE HEADER */}

      <div className="student-activities-header">
        <div>
          <span className="student-activities-page-label">
            STUDENT PORTAL
          </span>

          <h1>My Learning Activities</h1>

          <p>
            View your assigned activities, complete your tasks, and track
            your learning progress.
          </p>
        </div>

        <button
          className="student-activities-refresh-btn"
          onClick={loadStudentData}
          disabled={loading}
        >
          Refresh Activities
        </button>
      </div>

      {/* NOTIFICATIONS */}

      {error && (
        <div className="student-activities-notification error">
          <span>{error}</span>

          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div className="student-activities-notification success">
          <span>{success}</span>

          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="student-activities-stats-grid">

        <div className="student-activities-stat-card">
          <div className="student-activities-stat-icon blue">
            Aa
          </div>

          <div>
            <p>Total Activities</p>
            <h2>{activities.length}</h2>
            <span>All assigned activities</span>
          </div>
        </div>

        <div className="student-activities-stat-card">
          <div className="student-activities-stat-icon teal">
            ◷
          </div>

          <div>
            <p>Upcoming</p>
            <h2>{upcomingCount}</h2>
            <span>Ready to complete</span>
          </div>
        </div>

        <div className="student-activities-stat-card">
          <div className="student-activities-stat-icon orange">
            !
          </div>

          <div>
            <p>Past Due</p>
            <h2>{pastDueCount}</h2>
            <span>Not yet submitted</span>
          </div>
        </div>

        <div className="student-activities-stat-card">
          <div className="student-activities-stat-icon purple">
            ✓
          </div>

          <div>
            <p>Completed</p>
            <h2>{completedCount}</h2>
            <span>Submitted activities</span>
          </div>
        </div>

      </div>

      {/* ACTIVITY LIBRARY */}

      <div className="student-activities-list-card">

        <div className="student-activities-list-heading">
          <div>
            <h2>Activity Library</h2>

            <p>
              View your assigned learning activities and submission status.
            </p>
          </div>

          <span className="student-activities-result-count">
            {filteredActivities.length} activities
          </span>
        </div>

        {/* SEARCH AND FILTERS */}

        <div className="student-activities-filter-toolbar">

          <div className="student-activities-search-box">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search by activity title, ID, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All Types">All Types</option>
            <option value="reading">Reading</option>
            <option value="grammar">Grammar</option>
            <option value="writing">Writing</option>
            <option value="summarization">Summarization</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All Status">All Status</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Past Due">Past Due</option>
            <option value="Completed">Completed</option>
          </select>

        </div>

        {/* ACTIVITIES TABLE */}

        <div className="student-activities-table-wrapper">

          <table className="student-activities-table">

            <thead>
              <tr>
                <th>ACTIVITY</th>
                <th>TYPE</th>
                <th>CLASS</th>
                <th>DUE DATE</th>
                <th>POINTS</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {filteredActivities.length > 0 ? (
                filteredActivities.map((activity) => {
                  const status = getActivityStatus(activity);

                  return (
                    <tr key={activity.id}>

                      <td>
                        <div className="student-activity-name-cell">
                          <div className="student-activity-icon">
                            Aa
                          </div>

                          <div>
                            <strong>{activity.title}</strong>

                            <span>{activity.id}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="student-activity-type">
                          {getActivityTypeLabel(activity.activityType)}
                        </span>
                      </td>

                      <td>{getClassLabel(activity)}</td>

                      <td>{formatDate(activity.dueDate)}</td>

                      <td>
                        <span className="student-activity-points">
                          {activity.totalPoints || 0} pts
                        </span>
                      </td>

                      <td>
                        <span
                          className={`student-activity-status ${status.replace(
                            " ",
                            "-"
                          )}`}
                        >
                          {getStatusLabel(activity)}
                        </span>
                      </td>

                      <td>
                        <button
                          className="student-activity-view-btn"
                          onClick={() => handleOpenActivity(activity)}
                        >
                          View Details
                        </button>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="student-activities-empty-state"
                  >
                    No activities found. Try changing your search or filters.
                  </td>
                </tr>
              )}

            </tbody>
          </table>

        </div>
      </div>

      {/* ACTIVITY DETAILS AND SUBMISSION MODAL */}

      {selectedActivity && (
        <div
          className="student-activity-modal-overlay"
          onClick={() => {
            if (!submitting) {
              setSelectedActivity(null);
              setError("");
              setSuccess("");
            }
          }}
        >
          <div
            className="student-activity-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <div className="student-activity-modal-header">
              <div>
                <span>ACTIVITY DETAILS</span>
                <h2>{selectedActivity.title}</h2>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setSelectedActivity(null);
                  setError("");
                  setSuccess("");
                }}
              >
                ×
              </button>
            </div>

            {/* ACTIVITY META */}

            <div className="student-activity-modal-meta">

              <span>{selectedActivity.id}</span>

              <span>{getClassLabel(selectedActivity)}</span>

              <span>
                {getActivityTypeLabel(selectedActivity.activityType)}
              </span>

              <span
                className={`student-activity-status ${getActivityStatus(
                  selectedActivity
                ).replace(" ", "-")}`}
              >
                {getStatusLabel(selectedActivity)}
              </span>

            </div>

            {/* MODAL CONTENT */}

            <div className="student-activity-modal-content">

              <h3>Description</h3>

              <p>
                {selectedActivity.description || "No description provided."}
              </p>

              <h3>Student Instructions</h3>

              <p>
                {selectedActivity.instructions || "No instructions provided."}
              </p>

              {selectedActivity.fileUrl && (
                <div className="student-activity-attachment">
                  <h3>Activity Attachment</h3>
                  <div className="student-activity-attachment-actions">
                    {selectedActivity.fileName?.toLowerCase().endsWith(".pdf") && (
                      <button type="button" onClick={handleViewAttachment} disabled={attachmentLoading}>
                        {attachmentLoading ? "Opening…" : "View in app"}
                      </button>
                    )}
                    <a href={selectedActivity.fileUrl} target="_blank" rel="noreferrer">
                      {selectedActivity.fileName || "Open attached file"}
                    </a>
                  </div>
                  {attachmentPreviewUrl && (
                    <iframe
                      className="student-activity-attachment-preview"
                      src={attachmentPreviewUrl}
                      title={selectedActivity.fileName || "Activity attachment preview"}
                    />
                  )}
                </div>
              )}

              <div className="student-activity-information-grid">

                <div>
                  <span>Due Date</span>
                  <strong>{formatDate(selectedActivity.dueDate)}</strong>
                </div>

                <div>
                  <span>Total Points</span>
                  <strong>
                    {selectedActivity.totalPoints || 0} points
                  </strong>
                </div>

                <div>
                  <span>Activity Type</span>
                  <strong>
                    {getActivityTypeLabel(selectedActivity.activityType)}
                  </strong>
                </div>

                <div>
                  <span>Submission Status</span>
                  <strong>
                    {getStatusLabel(selectedActivity)}
                  </strong>
                </div>

              </div>

              {/* SUBMISSION FEEDBACK */}

              {getSubmission(selectedActivity.id)?.status === "graded" && (
                <div className="student-activity-grade-panel">

                  <h3>Teacher Evaluation</h3>

                  <div className="student-activity-grade-score">
                    <span>Your Score</span>

                    <strong>
                      {getSubmission(selectedActivity.id).score ?? 0}
                      {" / "}
                      {selectedActivity.totalPoints || 0}
                    </strong>
                  </div>

                  <div className="student-activity-feedback">
                    <span>Teacher Feedback</span>

                    <p>
                      {getSubmission(selectedActivity.id).feedback ||
                        "No feedback provided."}
                    </p>
                  </div>

                </div>
              )}

              {/* ANSWER AND SUBMISSION */}

              <div className="student-activity-submission-section">

                <h3>Your Answer</h3>

                {getSubmission(selectedActivity.id)?.status === "graded" ? (
                  <div className="student-activity-submitted-answer">
                    <p>{getSubmission(selectedActivity.id).answerText || "No text answer available."}</p>
                    {getSubmission(selectedActivity.id).fileUrl && (
                      <a href={getSubmission(selectedActivity.id).fileUrl} target="_blank" rel="noreferrer">
                        {getSubmission(selectedActivity.id).fileName || "Open submitted file"}
                      </a>
                    )}
                  </div>
                ) : (
                  <>
                    {getSubmission(selectedActivity.id)?.status ===
                      "submitted" && (
                      <div className="student-activity-submission-notice">
                        You have already submitted this activity. You may
                        update your answer until it is graded.
                      </div>
                    )}

                    <form onSubmit={handleSubmitActivity}>

                      <textarea
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        placeholder="Write your answer here..."
                        rows="7"
                        disabled={submitting}
                      />

                      <label className="student-activity-file-upload">
                        <span>Attach your work (PDF, DOC, DOCX, JPG, or PNG; up to 15 MB)</span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
                          onChange={(e) => setSubmissionFile(e.target.files?.[0] || null)}
                          disabled={submitting}
                        />
                      </label>
                      {submissionFile && (
                        <div className="student-activity-selected-file">
                          <span>{submissionFile.name}</span>
                          <button type="button" onClick={() => setSubmissionFile(null)} disabled={submitting}>Remove</button>
                        </div>
                      )}
                      {!submissionFile && getSubmission(selectedActivity.id)?.fileUrl && (
                        <p className="student-activity-existing-file">
                          Attached: <a href={getSubmission(selectedActivity.id).fileUrl} target="_blank" rel="noreferrer">{getSubmission(selectedActivity.id).fileName || "Submitted file"}</a>
                        </p>
                      )}

                      <div className="student-activity-submit-footer">

                        <span>
                          {isPastDue(selectedActivity)
                            ? "Late submissions are allowed."
                            : "Make sure to review your answer before submitting."}
                        </span>

                        <button
                          type="submit"
                          disabled={submitting || (!answerText.trim() && !submissionFile && !getSubmission(selectedActivity.id)?.fileUrl)}
                        >
                          {submitting
                            ? submissionFile ? "Uploading and submitting..." : "Submitting..."
                            : getSubmission(selectedActivity.id)?.status ===
                              "submitted"
                            ? "Update Submission"
                            : "Submit Activity"}
                        </button>

                      </div>

                    </form>
                  </>
                )}

              </div>

            </div>

            {/* MODAL FOOTER */}

            <div className="student-activity-modal-footer">
              <button
                type="button"
                onClick={() => {
                  setSelectedActivity(null);
                  setError("");
                  setSuccess("");
                }}
                disabled={submitting}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default StudentActivities;
