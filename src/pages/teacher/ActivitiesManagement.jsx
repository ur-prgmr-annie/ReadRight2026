
import { useState } from "react";
import "./ActivitiesManagement.css";

function ActivitiesManagement() {
  const [activities] = useState([
    {
      id: "ACT-001",
      title: "Reading Comprehension Quiz",
      type: "Quiz",
      subject: "Reading",
      grade: "Grade 7",
      dueDate: "December 18, 2026",
      totalItems: 15,
      submissions: 28,
      status: "Published",
      description:
        "Assess students' understanding of a reading passage through questions about the main idea, supporting details, and vocabulary.",
      instructions:
        "Read the assigned passage carefully. Answer all 15 questions. Review your answers before submitting your quiz.",
    },
    {
      id: "ACT-002",
      title: "Parts of Speech Exercise",
      type: "Practice",
      subject: "Grammar",
      grade: "Grade 7",
      dueDate: "December 19, 2026",
      totalItems: 20,
      submissions: 25,
      status: "Published",
      description:
        "A grammar exercise that helps students identify and classify the eight parts of speech.",
      instructions:
        "Read each sentence and identify the correct part of speech of the highlighted word. Complete all 20 items.",
    },
    {
      id: "ACT-003",
      title: "Writing a Short Summary",
      type: "Assignment",
      subject: "Writing",
      grade: "Grade 8",
      dueDate: "December 20, 2026",
      totalItems: 1,
      submissions: 19,
      status: "Published",
      description:
        "Students will demonstrate their ability to identify key information and write a concise summary.",
      instructions:
        "Read the provided article. Write a summary using your own words. Include the main idea and important supporting details.",
    },
    {
      id: "ACT-004",
      title: "Verb Tenses Assessment",
      type: "Assessment",
      subject: "Grammar",
      grade: "Grade 8",
      dueDate: "December 22, 2026",
      totalItems: 25,
      submissions: 0,
      status: "Draft",
      description:
        "Evaluate students' understanding of present, past, and future verb tenses.",
      instructions:
        "Choose the correct verb form for each sentence. Answer all 25 questions.",
    },
    {
      id: "ACT-005",
      title: "Informational Text Analysis",
      type: "Assignment",
      subject: "Reading",
      grade: "Grade 9",
      dueDate: "December 23, 2026",
      totalItems: 5,
      submissions: 21,
      status: "Published",
      description:
        "Students will analyze an informational text and identify its purpose, main ideas, and supporting evidence.",
      instructions:
        "Read the informational text and answer the guide questions. Support your answers with details from the passage.",
    },
    {
      id: "ACT-006",
      title: "Complex Sentence Construction",
      type: "Practice",
      subject: "Grammar",
      grade: "Grade 10",
      dueDate: "December 27, 2026",
      totalItems: 10,
      submissions: 0,
      status: "Draft",
      description:
        "Practice constructing complex sentences using independent and dependent clauses.",
      instructions:
        "Construct 10 complex sentences. Use appropriate subordinating conjunctions and observe correct punctuation.",
    },
  ]);

  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [selectedActivity, setSelectedActivity] = useState(null);

  const filteredActivities = activities.filter((activity) => {
    const matchesSearch =
      activity.title.toLowerCase().includes(search.toLowerCase()) ||
      activity.id.toLowerCase().includes(search.toLowerCase()) ||
      activity.subject.toLowerCase().includes(search.toLowerCase());

    const matchesGrade =
      gradeFilter === "All Grades" || activity.grade === gradeFilter;

    const matchesType =
      typeFilter === "All Types" || activity.type === typeFilter;

    const matchesStatus =
      statusFilter === "All Status" || activity.status === statusFilter;

    return matchesSearch && matchesGrade && matchesType && matchesStatus;
  });

  const publishedCount = activities.filter(
    (activity) => activity.status === "Published"
  ).length;

  const draftCount = activities.filter(
    (activity) => activity.status === "Draft"
  ).length;

  const totalSubmissions = activities.reduce(
    (total, activity) => total + activity.submissions,
    0
  );

  return (
    <div className="activities-management-page">
      {/* PAGE HEADER */}
      <div className="activities-management-header">
        <div>
          <span className="activities-page-label">TEACHER PORTAL</span>
          <h1>Activities & Assessments</h1>
          <p>
            Create and manage learning activities, quizzes, and assessments.
          </p>
        </div>

        <button
          className="activities-primary-btn"
          onClick={() =>
            alert("Create Activity feature will be available soon.")
          }
        >
          <span>+</span> Create Activity
        </button>
      </div>

      {/* STATISTICS */}
      <div className="activities-stats-grid">
        <div className="activities-stat-card">
          <div className="activities-stat-icon blue">▤</div>
          <div>
            <p>Total Activities</p>
            <h2>{activities.length}</h2>
            <span>All created activities</span>
          </div>
        </div>

        <div className="activities-stat-card">
          <div className="activities-stat-icon teal">✓</div>
          <div>
            <p>Published</p>
            <h2>{publishedCount}</h2>
            <span>Available to students</span>
          </div>
        </div>

        <div className="activities-stat-card">
          <div className="activities-stat-icon orange">◷</div>
          <div>
            <p>Drafts</p>
            <h2>{draftCount}</h2>
            <span>Not yet published</span>
          </div>
        </div>

        <div className="activities-stat-card">
          <div className="activities-stat-icon purple">▣</div>
          <div>
            <p>Total Submissions</p>
            <h2>{totalSubmissions}</h2>
            <span>Student responses</span>
          </div>
        </div>
      </div>

      {/* ACTIVITY LIST */}
      <div className="activities-list-card">
        <div className="activities-list-heading">
          <div>
            <h2>Activity Library</h2>
            <p>View and manage your learning activities and assessments.</p>
          </div>

          <span className="activities-result-count">
            {filteredActivities.length} activities
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="activities-filter-toolbar">
          <div className="activities-search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search by activity title, ID, or subject..."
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
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option>All Types</option>
            <option>Quiz</option>
            <option>Practice</option>
            <option>Assignment</option>
            <option>Assessment</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Status</option>
            <option>Published</option>
            <option>Draft</option>
          </select>
        </div>

        {/* ACTIVITY TABLE */}
        <div className="activities-table-wrapper">
          <table className="activities-table">
            <thead>
              <tr>
                <th>ACTIVITY</th>
                <th>TYPE</th>
                <th>GRADE</th>
                <th>DUE DATE</th>
                <th>SUBMISSIONS</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredActivities.length > 0 ? (
                filteredActivities.map((activity) => (
                  <tr key={activity.id}>
                    <td>
                      <div className="activity-name-cell">
                        <div className="activity-icon">Aa</div>
                        <div>
                          <strong>{activity.title}</strong>
                          <span>{activity.id} · {activity.subject}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="activity-type">
                        {activity.type}
                      </span>
                    </td>

                    <td>{activity.grade}</td>

                    <td>{activity.dueDate}</td>

                    <td>
                      <span className="activity-submission-count">
                        {activity.submissions}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`activity-status ${
                          activity.status === "Published"
                            ? "published"
                            : "draft"
                        }`}
                      >
                        {activity.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="activity-view-btn"
                        onClick={() => setSelectedActivity(activity)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="activities-empty-state">
                    No activities found. Try changing your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ACTIVITY DETAILS MODAL */}
      {selectedActivity && (
        <div
          className="activity-modal-overlay"
          onClick={() => setSelectedActivity(null)}
        >
          <div
            className="activity-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="activity-modal-header">
              <div>
                <span>ACTIVITY DETAILS</span>
                <h2>{selectedActivity.title}</h2>
              </div>

              <button onClick={() => setSelectedActivity(null)}>×</button>
            </div>

            <div className="activity-modal-meta">
              <span>{selectedActivity.id}</span>
              <span>{selectedActivity.grade}</span>
              <span>{selectedActivity.subject}</span>
              <span>{selectedActivity.type}</span>
              <span
                className={`activity-status ${
                  selectedActivity.status === "Published"
                    ? "published"
                    : "draft"
                }`}
              >
                {selectedActivity.status}
              </span>
            </div>

            <div className="activity-modal-content">
              <h3>Description</h3>
              <p>{selectedActivity.description}</p>

              <h3>Student Instructions</h3>
              <p>{selectedActivity.instructions}</p>

              <div className="activity-information-grid">
                <div>
                  <span>Due Date</span>
                  <strong>{selectedActivity.dueDate}</strong>
                </div>

                <div>
                  <span>Total Items</span>
                  <strong>{selectedActivity.totalItems}</strong>
                </div>

                <div>
                  <span>Submissions</span>
                  <strong>{selectedActivity.submissions}</strong>
                </div>

                <div>
                  <span>Subject Area</span>
                  <strong>{selectedActivity.subject}</strong>
                </div>
              </div>
            </div>

            <div className="activity-modal-footer">
              <button onClick={() => setSelectedActivity(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ActivitiesManagement;
