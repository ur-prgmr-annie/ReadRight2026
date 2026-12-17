
import { useState } from "react";
import "./StudentSubmissions.css";

function StudentSubmissions() {
  const [submissions] = useState([
    {
      id: "SUB-001",
      student: "Alexandra Cruz",
      studentId: "STU-001",
      activity: "Reading Comprehension Quiz",
      grade: "Grade 7",
      submitted: "December 12, 2026",
      score: 14,
      total: 15,
      status: "Evaluated",
      answers:
        "The main idea of the passage is that reading helps people gain knowledge and improve their understanding of the world.",
      feedback:
        "Excellent work! Your answers demonstrate a good understanding of the reading passage.",
    },
    {
      id: "SUB-002",
      student: "Joshua Reyes",
      studentId: "STU-002",
      activity: "Parts of Speech Exercise",
      grade: "Grade 7",
      submitted: "December 12, 2026",
      score: null,
      total: 20,
      status: "Pending",
      answers:
        "The student identified nouns, verbs, adjectives, and other parts of speech in the given sentences.",
      feedback: "",
    },
    {
      id: "SUB-003",
      student: "Samantha Garcia",
      studentId: "STU-003",
      activity: "Writing a Short Summary",
      grade: "Grade 8",
      submitted: "December 13, 2026",
      score: 18,
      total: 20,
      status: "Evaluated",
      answers:
        "The article explains the importance of environmental protection and how people can help reduce pollution through responsible daily practices.",
      feedback:
        "Very good summary. You included the main idea and relevant supporting details. Continue improving sentence organization.",
    },
    {
      id: "SUB-004",
      student: "Daniel Mendoza",
      studentId: "STU-004",
      activity: "Verb Tenses Assessment",
      grade: "Grade 8",
      submitted: "December 13, 2026",
      score: null,
      total: 25,
      status: "Pending",
      answers:
        "The student completed the assessment covering present, past, and future verb tenses.",
      feedback: "",
    },
    {
      id: "SUB-005",
      student: "Isabella Torres",
      studentId: "STU-005",
      activity: "Informational Text Analysis",
      grade: "Grade 9",
      submitted: "December 14, 2026",
      score: 16,
      total: 20,
      status: "Evaluated",
      answers:
        "The text discusses climate change, its causes, and its effects on the environment and communities.",
      feedback:
        "Good analysis. Include more specific evidence from the passage to strengthen your explanations.",
    },
    {
      id: "SUB-006",
      student: "Nathan Flores",
      studentId: "STU-006",
      activity: "Complex Sentence Construction",
      grade: "Grade 10",
      submitted: "December 14, 2026",
      score: null,
      total: 10,
      status: "Pending",
      answers:
        "The student submitted ten sentences using independent and dependent clauses.",
      feedback: "",
    },
    {
      id: "SUB-007",
      student: "Mia Santos",
      studentId: "STU-007",
      activity: "Reading Comprehension Quiz",
      grade: "Grade 7",
      submitted: "December 14, 2026",
      score: 12,
      total: 15,
      status: "Evaluated",
      answers:
        "The passage explains how reading improves vocabulary and communication skills.",
      feedback:
        "Good effort! Review the supporting details to improve your comprehension.",
    },
    {
      id: "SUB-008",
      student: "Ethan Villanueva",
      studentId: "STU-008",
      activity: "Writing a Short Summary",
      grade: "Grade 8",
      submitted: "December 15, 2026",
      score: null,
      total: 20,
      status: "Pending",
      answers:
        "The student submitted a summary of the assigned article.",
      feedback: "",
    },
  ]);

  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const filteredSubmissions = submissions.filter((submission) => {
    const matchesSearch =
      submission.student.toLowerCase().includes(search.toLowerCase()) ||
      submission.activity.toLowerCase().includes(search.toLowerCase()) ||
      submission.studentId.toLowerCase().includes(search.toLowerCase());

    const matchesGrade =
      gradeFilter === "All Grades" || submission.grade === gradeFilter;

    const matchesStatus =
      statusFilter === "All Status" ||
      submission.status === statusFilter;

    return matchesSearch && matchesGrade && matchesStatus;
  });

  const pendingCount = submissions.filter(
    (item) => item.status === "Pending"
  ).length;

  const evaluatedCount = submissions.filter(
    (item) => item.status === "Evaluated"
  ).length;

  const totalSubmissions = submissions.length;

  return (
    <div className="student-submissions-page">
      {/* PAGE HEADER */}
      <div className="submissions-page-header">
        <div>
          <span className="submissions-page-label">TEACHER PORTAL</span>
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

      {/* STATISTICS */}
      <div className="submissions-stats-grid">
        <div className="submission-stat-card">
          <div className="submission-stat-icon blue">▤</div>
          <div>
            <p>Total Submissions</p>
            <h2>{totalSubmissions}</h2>
            <span>Received student work</span>
          </div>
        </div>

        <div className="submission-stat-card">
          <div className="submission-stat-icon orange">◷</div>
          <div>
            <p>Pending Evaluation</p>
            <h2>{pendingCount}</h2>
            <span>Awaiting review</span>
          </div>
        </div>

        <div className="submission-stat-card">
          <div className="submission-stat-icon teal">✓</div>
          <div>
            <p>Evaluated</p>
            <h2>{evaluatedCount}</h2>
            <span>Already reviewed</span>
          </div>
        </div>

        <div className="submission-stat-card">
          <div className="submission-stat-icon purple">%</div>
          <div>
            <p>Evaluation Rate</p>
            <h2>
              {Math.round((evaluatedCount / totalSubmissions) * 100)}%
            </h2>
            <span>Submissions evaluated</span>
          </div>
        </div>
      </div>

      {/* SUBMISSIONS TABLE */}
      <div className="submissions-list-card">
        <div className="submissions-list-heading">
          <div>
            <h2>Submission Records</h2>
            <p>View and manage submitted student activities.</p>
          </div>

          <span className="submissions-result-count">
            {filteredSubmissions.length} records
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="submissions-filter-toolbar">
          <div className="submissions-search-box">
            <span>⌕</span>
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
            <option>All Grades</option>
            <option>Grade 7</option>
            <option>Grade 8</option>
            <option>Grade 9</option>
            <option>Grade 10</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Status</option>
            <option>Pending</option>
            <option>Evaluated</option>
          </select>
        </div>

        {/* TABLE */}
        <div className="submissions-table-wrapper">
          <table className="submissions-table">
            <thead>
              <tr>
                <th>STUDENT</th>
                <th>ACTIVITY</th>
                <th>GRADE</th>
                <th>SUBMITTED DATE</th>
                <th>SCORE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredSubmissions.length > 0 ? (
                filteredSubmissions.map((submission) => (
                  <tr key={submission.id}>
                    <td>
                      <div className="submission-student-cell">
                        <div className="submission-avatar">
                          {submission.student
                            .split(" ")
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join("")}
                        </div>
                        <div>
                          <strong>{submission.student}</strong>
                          <span>{submission.studentId}</span>
                        </div>
                      </div>
                    </td>

                    <td className="submission-activity-name">
                      {submission.activity}
                    </td>

                    <td>{submission.grade}</td>

                    <td>{submission.submitted}</td>

                    <td>
                      {submission.score !== null
                        ? `${submission.score}/${submission.total}`
                        : "Not graded"}
                    </td>

                    <td>
                      <span
                        className={`submission-status ${
                          submission.status.toLowerCase()
                        }`}
                      >
                        {submission.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="submission-view-btn"
                        onClick={() => setSelectedSubmission(submission)}
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="submissions-empty-state">
                    No submissions found. Try changing your search or filters.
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
          onClick={() => setSelectedSubmission(null)}
        >
          <div
            className="submission-review-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="submission-modal-header">
              <div>
                <span>STUDENT SUBMISSION REVIEW</span>
                <h2>{selectedSubmission.student}</h2>
                <p>{selectedSubmission.studentId}</p>
              </div>

              <button onClick={() => setSelectedSubmission(null)}>
                ×
              </button>
            </div>

            <div className="submission-modal-meta">
              <div>
                <span>Activity</span>
                <strong>{selectedSubmission.activity}</strong>
              </div>

              <div>
                <span>Grade Level</span>
                <strong>{selectedSubmission.grade}</strong>
              </div>

              <div>
                <span>Submitted Date</span>
                <strong>{selectedSubmission.submitted}</strong>
              </div>

              <div>
                <span>Current Status</span>
                <strong
                  className={`submission-status ${
                    selectedSubmission.status.toLowerCase()
                  }`}
                >
                  {selectedSubmission.status}
                </strong>
              </div>
            </div>

            <div className="submission-answer-section">
              <h3>Student's Submitted Work</h3>
              <div className="submission-answer-content">
                {selectedSubmission.answers}
              </div>
            </div>

            <div className="submission-feedback-section">
              <h3>Evaluation Details</h3>

              {selectedSubmission.status === "Evaluated" ? (
                <>
                  <div className="submission-score-display">
                    <span>Final Score</span>
                    <strong>
                      {selectedSubmission.score} / {selectedSubmission.total}
                    </strong>
                  </div>

                  <div className="submission-feedback-content">
                    <span>Teacher Feedback</span>
                    <p>{selectedSubmission.feedback}</p>
                  </div>
                </>
              ) : (
                <div className="submission-pending-message">
                  This submission is waiting for evaluation. The scoring and
                  feedback feature will be implemented in the next stage.
                </div>
              )}
            </div>

            <div className="submission-modal-footer">
              <button onClick={() => setSelectedSubmission(null)}>
                Close Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentSubmissions;
