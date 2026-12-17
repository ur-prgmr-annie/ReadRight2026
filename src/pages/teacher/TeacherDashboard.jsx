
import {
  Users,
  BookOpen,
  ClipboardCheck,
  TrendingUp,
  ArrowUpRight,
  Clock,
  FileText,
  Plus,
  CalendarDays,
  CheckCircle2,
  CircleAlert
} from "lucide-react";

import "./TeacherDashboard.css";

const activities = [
  {
    student: "Maria Santos",
    activity: "Reading Comprehension",
    score: "18/20",
    status: "Completed",
    date: "Today, 9:30 AM"
  },
  {
    student: "John Reyes",
    activity: "Grammar Practice",
    score: "16/20",
    status: "Completed",
    date: "Today, 9:15 AM"
  },
  {
    student: "Angela Cruz",
    activity: "Writing Workshop",
    score: "Pending",
    status: "For Review",
    date: "Today, 8:45 AM"
  },
  {
    student: "Mark Garcia",
    activity: "Reading Comprehension",
    score: "14/20",
    status: "Completed",
    date: "Yesterday"
  }
];

function TeacherDashboard() {
  return (
    <div className="teacher-dashboard">

      {/* PAGE HEADER */}
      <div className="teacher-page-header">
        <div>
          <span className="teacher-eyebrow">TEACHER PORTAL</span>
          <h1>Dashboard Overview</h1>
          <p>
            Monitor your classes, manage learning activities,
            and track your students' progress.
          </p>
        </div>

        <button className="teacher-primary-button">
          <Plus size={18} />
          Create Activity
        </button>
      </div>

      {/* OVERVIEW CARDS */}
      <div className="teacher-stats-grid">

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <span>Total Students</span>
            <h2>120</h2>
            <small>Across 4 sections</small>
          </div>
          <ArrowUpRight className="teacher-stat-arrow" size={18} />
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon orange">
            <BookOpen size={22} />
          </div>
          <div>
            <span>Learning Materials</span>
            <h2>24</h2>
            <small>Available materials</small>
          </div>
          <ArrowUpRight className="teacher-stat-arrow" size={18} />
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon teal">
            <ClipboardCheck size={22} />
          </div>
          <div>
            <span>Pending Evaluations</span>
            <h2>12</h2>
            <small>Require your attention</small>
          </div>
          <CircleAlert className="teacher-stat-arrow orange-text" size={18} />
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon purple">
            <TrendingUp size={22} />
          </div>
          <div>
            <span>Class Average</span>
            <h2>86%</h2>
            <small>Overall performance</small>
          </div>
          <ArrowUpRight className="teacher-stat-arrow" size={18} />
        </div>

      </div>

      {/* MAIN CONTENT */}
      <div className="teacher-dashboard-grid">

        {/* PERFORMANCE PANEL */}
        <section className="teacher-panel performance-panel">
          <div className="teacher-panel-header">
            <div>
              <h2>Class Performance</h2>
              <p>Average student performance by subject</p>
            </div>

            <select defaultValue="this-month">
              <option value="this-month">This Month</option>
              <option value="this-week">This Week</option>
              <option value="this-year">This Year</option>
            </select>
          </div>

          <div className="performance-list">

            <div className="performance-item">
              <div className="performance-label">
                <span>Reading Comprehension</span>
                <strong>88%</strong>
              </div>
              <div className="performance-track">
                <div className="performance-fill blue-fill" style={{ width: "88%" }} />
              </div>
            </div>

            <div className="performance-item">
              <div className="performance-label">
                <span>Grammar</span>
                <strong>84%</strong>
              </div>
              <div className="performance-track">
                <div className="performance-fill orange-fill" style={{ width: "84%" }} />
              </div>
            </div>

            <div className="performance-item">
              <div className="performance-label">
                <span>Writing</span>
                <strong>79%</strong>
              </div>
              <div className="performance-track">
                <div className="performance-fill teal-fill" style={{ width: "79%" }} />
              </div>
            </div>

            <div className="performance-item">
              <div className="performance-label">
                <span>Summarization</span>
                <strong>91%</strong>
              </div>
              <div className="performance-track">
                <div className="performance-fill purple-fill" style={{ width: "91%" }} />
              </div>
            </div>

          </div>
        </section>

        {/* QUICK ACTIONS */}
        <section className="teacher-panel quick-actions-panel">
          <div className="teacher-panel-header">
            <div>
              <h2>Quick Actions</h2>
              <p>Frequently used tools</p>
            </div>
          </div>

          <button className="teacher-action-item">
            <span className="action-icon blue">
              <Plus size={19} />
            </span>
            <span>
              <strong>Create Activity</strong>
              <small>Prepare a new student activity</small>
            </span>
            <ArrowUpRight size={17} />
          </button>

          <button className="teacher-action-item">
            <span className="action-icon orange">
              <BookOpen size={19} />
            </span>
            <span>
              <strong>Add Reading Material</strong>
              <small>Upload a new reading resource</small>
            </span>
            <ArrowUpRight size={17} />
          </button>

          <button className="teacher-action-item">
            <span className="action-icon teal">
              <ClipboardCheck size={19} />
            </span>
            <span>
              <strong>Review Submissions</strong>
              <small>Check student activities</small>
            </span>
            <ArrowUpRight size={17} />
          </button>
        </section>

      </div>

      {/* RECENT SUBMISSIONS */}
      <section className="teacher-panel submissions-panel">
        <div className="teacher-panel-header">
          <div>
            <h2>Recent Student Submissions</h2>
            <p>Latest activities submitted by your students</p>
          </div>

          <button className="teacher-text-button">
            View All
            <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="teacher-table-wrapper">
          <table className="teacher-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Activity</th>
                <th>Score</th>
                <th>Status</th>
                <th>Date Submitted</th>
              </tr>
            </thead>

            <tbody>
              {activities.map((activity, index) => (
                <tr key={index}>
                  <td>
                    <strong>{activity.student}</strong>
                  </td>
                  <td>{activity.activity}</td>
                  <td>{activity.score}</td>
                  <td>
                    <span
                      className={`submission-status ${
                        activity.status === "Completed"
                          ? "completed"
                          : "pending"
                      }`}
                    >
                      {activity.status === "Completed"
                        ? <CheckCircle2 size={13} />
                        : <Clock size={13} />}
                      {activity.status}
                    </span>
                  </td>
                  <td>{activity.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* BOTTOM INFORMATION */}
      <div className="teacher-bottom-grid">

        <section className="teacher-panel">
          <div className="teacher-panel-header">
            <div>
              <h2>Upcoming Activities</h2>
              <p>Your scheduled classroom activities</p>
            </div>
            <CalendarDays size={20} />
          </div>

          <div className="teacher-upcoming-item">
            <div className="upcoming-date">
              <strong>15</strong>
              <span>DEC</span>
            </div>
            <div>
              <strong>Reading Assessment</strong>
              <small>Grade 10 - Section A</small>
            </div>
          </div>

          <div className="teacher-upcoming-item">
            <div className="upcoming-date orange-date">
              <strong>17</strong>
              <span>DEC</span>
            </div>
            <div>
              <strong>Grammar Quiz</strong>
              <small>Grade 9 - Section B</small>
            </div>
          </div>
        </section>

        <section className="teacher-panel">
          <div className="teacher-panel-header">
            <div>
              <h2>Teacher Reminders</h2>
              <p>Tasks that need your attention</p>
            </div>
            <FileText size={20} />
          </div>

          <div className="teacher-reminder">
            <CircleAlert size={18} />
            <div>
              <strong>Evaluate writing submissions</strong>
              <small>12 submissions are waiting for review.</small>
            </div>
          </div>

          <div className="teacher-reminder">
            <ClipboardCheck size={18} />
            <div>
              <strong>Update student progress</strong>
              <small>Review the latest class performance.</small>
            </div>
          </div>
        </section>

      </div>

    </div>
  );
}

export default TeacherDashboard;
