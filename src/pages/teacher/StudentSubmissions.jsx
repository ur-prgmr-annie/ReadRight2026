
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import GrammarPracticeSubmissions from "./GrammarPracticeSubmissions";

import {
  getTeacherSubmissions,
  gradeActivitySubmission
} from "../../firebase/activityService";

import {
  Search,
  FileText,
  Clock,
  CheckCircle,
  Percent,
  Eye,
  X,
  RefreshCw,
  Send,
  ExternalLink
} from "lucide-react";

import "./StudentSubmissions.css";

function StudentSubmissions() {
  const { currentUser } = useAuth();
  const [activeSubmissionTab, setActiveSubmissionTab] = useState("activities");

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState("");

  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [gradeScore, setGradeScore] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");
  const [grading, setGrading] = useState(false);

  // =====================================
  // DATE FORMATTER
  // =====================================

  const formatDate = (timestamp) => {
    if (!timestamp) return "Not available";

    let date;

    if (typeof timestamp?.toDate === "function") {
      date = timestamp.toDate();
    } else {
      date = new Date(timestamp);
    }

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  // =====================================
  // LOAD SUBMISSIONS
  // =====================================

  const loadSubmissions = useCallback(async (showLoader = true) => {
    if (!currentUser?.uid) return;

    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      setError("");

      const result = await getTeacherSubmissions(currentUser.uid);

      setSubmissions(result);
    } catch (err) {
      console.error("Error loading student submissions:", err);
      setError(err.message || "Unable to load student submissions.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser?.uid]);

  useEffect(() => {
    loadSubmissions();
  }, [loadSubmissions]);

  // =====================================
  // SUBMISSION STATUS
  // =====================================

  const getDisplayStatus = (submission) => {
    return submission.status === "graded"
      ? "Evaluated"
      : "Pending";
  };

  // =====================================
  // FILTER SUBMISSIONS
  // =====================================

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((submission) => {
      const studentId = submission.studentId || "";

      const studentName =
        submission.studentName ||
        submission.studentFullName ||
        submission.fullName ||
        studentId;

      const activityName =
        submission.activityTitle ||
        submission.activityName ||
        "Untitled Activity";

      const matchesSearch =
        studentName.toLowerCase().includes(search.toLowerCase()) ||
        studentId.toLowerCase().includes(search.toLowerCase()) ||
        activityName.toLowerCase().includes(search.toLowerCase());

      // Grade is not currently stored in the submission document.
      // Until class grade information is added, only All Grades
      // can match reliably.
      const matchesGrade = gradeFilter === "All Grades";

      const matchesStatus =
        statusFilter === "All Status" ||
        getDisplayStatus(submission) === statusFilter;

      return matchesSearch && matchesGrade && matchesStatus;
    });
  }, [submissions, search, gradeFilter, statusFilter]);

  // =====================================
  // STATISTICS
  // =====================================

  const pendingCount = submissions.filter(
    (item) => item.status === "submitted"
  ).length;

  const evaluatedCount = submissions.filter(
    (item) => item.status === "graded"
  ).length;

  const totalSubmissions = submissions.length;

  const evaluationRate = totalSubmissions > 0
    ? Math.round((evaluatedCount / totalSubmissions) * 100)
    : 0;

  // =====================================
  // OPEN SUBMISSION REVIEW
  // =====================================

  const handleReview = (submission) => {
    setSelectedSubmission(submission);

    setGradeScore(
      submission.score !== undefined && submission.score !== null
        ? String(submission.score)
        : ""
    );

    setGradeFeedback(submission.feedback || "");
    setNotification("");
  };

  // =====================================
  // CLOSE REVIEW MODAL
  // =====================================

  const closeReview = () => {
    if (grading) return;

    setSelectedSubmission(null);
    setGradeScore("");
    setGradeFeedback("");
  };

  // =====================================
  // GRADE SUBMISSION
  // =====================================

  const handleGradeSubmission = async (event) => {
    event.preventDefault();

    if (!selectedSubmission || !currentUser?.uid) return;

    const totalPoints = Number(
      selectedSubmission.totalPoints || 0
    );

    const score = Number(gradeScore);

    if (gradeScore.trim() === "" || !Number.isFinite(score)) {
      setNotification("Please enter a valid score.");
      return;
    }

    if (score < 0 || score > totalPoints) {
      setNotification(
        `Score must be between 0 and ${totalPoints}.`
      );
      return;
    }

    try {
      setGrading(true);
      setNotification("");

      await gradeActivitySubmission(
        currentUser.uid,
        selectedSubmission.id,
        score,
        gradeFeedback
      );

      // Reload actual Firestore submissions.
      const updatedSubmissions = await getTeacherSubmissions(
        currentUser.uid
      );

      setSubmissions(updatedSubmissions);

      const updatedSubmission = updatedSubmissions.find(
        (item) => item.id === selectedSubmission.id
      );

      if (updatedSubmission) {
        setSelectedSubmission(updatedSubmission);
        setGradeScore(String(updatedSubmission.score ?? ""));
        setGradeFeedback(updatedSubmission.feedback || "");
      }

      setNotification("Submission successfully evaluated.");

    } catch (err) {
      console.error("Error grading submission:", err);
      setNotification(
        err.message || "Unable to evaluate this submission."
      );
    } finally {
      setGrading(false);
    }
  };

  // =====================================
  // GET STUDENT DISPLAY NAME
  // =====================================

  const getStudentName = (submission) => {
    return (
      submission.studentName ||
      submission.studentFullName ||
      submission.fullName ||
      "Student"
    );
  };

  // =====================================
  // GET INITIALS
  // =====================================

  const getInitials = (name) => {
    return name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="student-submissions-page">

      {/* PAGE HEADER */}
      <div className="submissions-page-header">
        <div>
          <span className="submissions-page-label">
            TEACHER PORTAL
          </span>

          <h1>Student Submissions</h1>

          <p>
            Review student work, evaluate performance, and provide feedback.
          </p>
        </div>

        <div className="submissions-header-info">
          <span>SUBMISSION OVERVIEW</span>
          <strong>{totalSubmissions} Total Submissions</strong>
        </div>
      </div>

      <div className="submission-view-tabs" role="tablist" aria-label="Submission type">
        <button type="button" role="tab" aria-selected={activeSubmissionTab === "activities"} className={activeSubmissionTab === "activities" ? "active" : ""} onClick={() => setActiveSubmissionTab("activities")}>
          Activity Submissions
        </button>
        <button type="button" role="tab" aria-selected={activeSubmissionTab === "grammar"} className={activeSubmissionTab === "grammar" ? "active" : ""} onClick={() => setActiveSubmissionTab("grammar")}>
          Grammar Practice
        </button>
      </div>

      {activeSubmissionTab === "activities" ? <>
        {/* NOTIFICATION */}
      {error && (
        <div className="submission-error-message">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="submissions-stats-grid">

        <div className="submission-stat-card">
          <div className="submission-stat-icon blue">
            <FileText size={21} />
          </div>

          <div>
            <p>Total Submissions</p>
            <h2>{totalSubmissions}</h2>
            <span>Received student work</span>
          </div>
        </div>

        <div className="submission-stat-card">
          <div className="submission-stat-icon orange">
            <Clock size={21} />
          </div>

          <div>
            <p>Pending Evaluation</p>
            <h2>{pendingCount}</h2>
            <span>Awaiting review</span>
          </div>
        </div>

        <div className="submission-stat-card">
          <div className="submission-stat-icon teal">
            <CheckCircle size={21} />
          </div>

          <div>
            <p>Evaluated</p>
            <h2>{evaluatedCount}</h2>
            <span>Already reviewed</span>
          </div>
        </div>

        <div className="submission-stat-card">
          <div className="submission-stat-icon purple">
            <Percent size={21} />
          </div>

          <div>
            <p>Evaluation Rate</p>
            <h2>{evaluationRate}%</h2>
            <span>Submissions evaluated</span>
          </div>
        </div>

      </div>

      {/* SUBMISSIONS TABLE */}
      <div className="submissions-list-card">

        <div className="submissions-list-heading">
          <div>
            <h2>Submission Records</h2>

            <p>
              View and manage submitted student activities.
            </p>
          </div>

          <div className="submissions-heading-actions">
            <span className="submissions-result-count">
              {filteredSubmissions.length} records
            </span>

            <button
              type="button"
              className="submissions-refresh-btn"
              onClick={() => loadSubmissions(false)}
              disabled={refreshing || loading}
            >
              <RefreshCw
                size={15}
                className={refreshing ? "refresh-spinning" : ""}
              />

              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="submissions-filter-toolbar">

          <div className="submissions-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search student, ID, or activity..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
          >
            <option value="All Grades">All Grades</option>
            <option value="Grade 7">Grade 7</option>
            <option value="Grade 8">Grade 8</option>
            <option value="Grade 9">Grade 9</option>
            <option value="Grade 10">Grade 10</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All Status">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Evaluated">Evaluated</option>
          </select>

        </div>

        {/* TABLE */}
        <div className="submissions-table-wrapper">

          <table className="submissions-table">

            <thead>
              <tr>
                <th>STUDENT</th>
                <th>ACTIVITY</th>
                <th>CLASS ID</th>
                <th>SUBMITTED DATE</th>
                <th>SCORE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="7" className="submissions-empty-state">
                    Loading student submissions...
                  </td>
                </tr>
              ) : filteredSubmissions.length > 0 ? (

                filteredSubmissions.map((submission) => {
                  const studentName = getStudentName(submission);
                  const activityName =
                    submission.activityTitle ||
                    submission.activityName ||
                    "Untitled Activity";

                  const status = getDisplayStatus(submission);

                  return (
                    <tr key={submission.id}>

                      <td>
                        <div className="submission-student-cell">

                          <div className="submission-avatar">
                            {getInitials(studentName)}
                          </div>

                          <div>
                            <strong>{studentName}</strong>
                          </div>

                        </div>
                      </td>

                      <td className="submission-activity-name">
                        {activityName}
                      </td>

                      <td>
                        {submission.classId || "—"}
                      </td>

                      <td>
                        {formatDate(submission.submittedAt)}
                      </td>

                      <td>
                        {status === "Evaluated"
                          ? `${submission.score}/${submission.totalPoints}`
                          : "Not graded"}
                      </td>

                      <td>
                        <span
                          className={`submission-status ${
                            status.toLowerCase()
                          }`}
                        >
                          {status}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="submission-view-btn"
                          onClick={() => handleReview(submission)}
                        >
                          <Eye size={15} />
                          Review
                        </button>
                      </td>

                    </tr>
                  );
                })

              ) : (

                <tr>
                  <td colSpan="7" className="submissions-empty-state">
                    {error
                      ? "Unable to display submissions."
                      : "No submissions found. Try changing your search or filters."}
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* SUBMISSION REVIEW MODAL */}
      {selectedSubmission && (
        <div
          className="submission-modal-overlay"
          onClick={closeReview}
        >

          <div
            className="submission-review-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="submission-modal-header">

              <div>
                <span>STUDENT SUBMISSION REVIEW</span>

                <h2>
                  {getStudentName(selectedSubmission)}
                </h2>


              </div>

              <button
                type="button"
                onClick={closeReview}
                disabled={grading}
                aria-label="Close review"
              >
                <X size={21} />
              </button>

            </div>

            {/* SUBMISSION INFORMATION */}
            <div className="submission-modal-meta">

              <div>
                <span>Activity</span>

                <strong>
                  {selectedSubmission.activityTitle ||
                    selectedSubmission.activityName ||
                    "Untitled Activity"}
                </strong>
              </div>

              <div>
                <span>Class ID</span>

                <strong>
                  {selectedSubmission.classId || "—"}
                </strong>
              </div>

              <div>
                <span>Submitted Date</span>

                <strong>
                  {formatDate(selectedSubmission.submittedAt)}
                </strong>
              </div>

              <div>
                <span>Current Status</span>

                <strong
                  className={`submission-status ${
                    getDisplayStatus(selectedSubmission).toLowerCase()
                  }`}
                >
                  {getDisplayStatus(selectedSubmission)}
                </strong>
              </div>

            </div>

            {/* STUDENT ANSWER */}
            <div className="submission-answer-section">

              <h3>Student's Submitted Work</h3>

              <div className="submission-answer-content">
                {selectedSubmission.answerText ||
                  "No written answer was submitted."}
              </div>

              {/* ATTACHED FILE */}
              {selectedSubmission.fileUrl && (
                <div className="submission-file-attachment">

                  <FileText size={18} />

                  <div>
                    <strong>
                      {selectedSubmission.fileName || "Attached File"}
                    </strong>

                    <a
                      href={selectedSubmission.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open attachment
                      <ExternalLink size={13} />
                    </a>
                  </div>

                </div>
              )}

            </div>

            {/* EVALUATION SECTION */}
            <div className="submission-feedback-section">

              <h3>Evaluation Details</h3>

              {selectedSubmission.status === "graded" ? (

                <>
                  <div className="submission-score-display">
                    <span>Final Score</span>

                    <strong>
                      {selectedSubmission.score} / {selectedSubmission.totalPoints}
                    </strong>
                  </div>

                  <div className="submission-feedback-content">
                    <span>Teacher Feedback</span>

                    <p>
                      {selectedSubmission.feedback ||
                        "No feedback provided."}
                    </p>
                  </div>

                  <div className="submission-graded-notice">
                    <CheckCircle size={17} />
                    This submission has already been evaluated.
                  </div>
                </>

              ) : (

                <form onSubmit={handleGradeSubmission}>

                  {notification && (
                    <div className="submission-form-notification">
                      {notification}
                    </div>
                  )}

                  <div className="submission-grading-form">

                    <div className="submission-score-input">
                      <label htmlFor="gradeScore">
                        Score
                      </label>

                      <div className="submission-score-input-wrapper">

                        <input
                          id="gradeScore"
                          type="number"
                          min="0"
                          max={selectedSubmission.totalPoints}
                          step="any"
                          value={gradeScore}
                          onChange={(e) => setGradeScore(e.target.value)}
                          placeholder="Enter score"
                          required
                          disabled={grading}
                        />

                        <span>
                          / {selectedSubmission.totalPoints} points
                        </span>

                      </div>
                    </div>

                    <div className="submission-feedback-input">
                      <label htmlFor="gradeFeedback">
                        Teacher Feedback
                      </label>

                      <textarea
                        id="gradeFeedback"
                        rows="4"
                        value={gradeFeedback}
                        onChange={(e) => setGradeFeedback(e.target.value)}
                        placeholder="Write feedback for the student..."
                        disabled={grading}
                      />
                    </div>

                  </div>

                  <button
                    type="submit"
                    className="submission-grade-btn"
                    disabled={grading}
                  >
                    {grading ? (
                      <>
                        <RefreshCw size={16} className="refresh-spinning" />
                        Saving Evaluation...
                      </>
                    ) : (
                      <>
                        <Send size={16} />
                        Submit Evaluation
                      </>
                    )}
                  </button>

                </form>

              )}

            </div>

            {/* SUCCESS NOTIFICATION */}
            {notification && selectedSubmission.status === "graded" && (
              <div className="submission-form-notification success">
                {notification}
              </div>
            )}

            {/* MODAL FOOTER */}
            <div className="submission-modal-footer">

              <button
                type="button"
                onClick={closeReview}
                disabled={grading}
              >
                Close Review
              </button>

            </div>

          </div>

        </div>
      )}

          </> : <GrammarPracticeSubmissions embedded />}
    </div>
  );
}

export default StudentSubmissions;
