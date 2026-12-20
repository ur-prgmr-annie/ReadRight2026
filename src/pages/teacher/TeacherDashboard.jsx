
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";

import { getTeacherStudents } from "../../firebase/classService";

import {
  getTeacherActivities,
  getTeacherSubmissions
} from "../../firebase/activityService";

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
  CircleAlert,
  RefreshCw
} from "lucide-react";

import "./TeacherDashboard.css";

// =====================================
// HELPERS
// =====================================

const getDate = (value) => {
  if (!value) return null;

  if (typeof value.toDate === "function") {
    return value.toDate();
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value) => {
  const date = getDate(value);

  if (!date) return "Date unavailable";

  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
};

const getActivityLabel = (type) => {
  const labels = {
    reading: "Reading",
    comprehension: "Reading Comprehension",
    grammar: "Grammar",
    writing: "Writing",
    summarization: "Summarization"
  };

  return labels[type?.toLowerCase()] ||
    (type ? type.charAt(0).toUpperCase() + type.slice(1) : "Other");
};

const getStudentName = (submission, students) => {
  const student = students.find(
    (item) => item.studentId === submission.studentId
  );

  return (
    submission.studentName ||
    submission.fullName ||
    student?.fullName ||
    submission.studentId ||
    "Unknown Student"
  );
};

function TeacherDashboard() {
  const { currentUser } = useAuth();

  const [students, setStudents] = useState([]);
  const [activities, setActivities] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [performancePeriod, setPerformancePeriod] = useState("this-month");

  // =====================================
  // LOAD DASHBOARD DATA
  // =====================================

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (!currentUser?.uid) {
      setLoading(false);
      return;
    }

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [
        studentData,
        activityData,
        submissionData
      ] = await Promise.all([
        getTeacherStudents(currentUser.uid),
        getTeacherActivities(currentUser.uid),
        getTeacherSubmissions(currentUser.uid)
      ]);

      setStudents(studentData);
      setActivities(activityData);
      setSubmissions(submissionData);

    } catch (err) {
      console.error("Error loading teacher dashboard:", err);
      setError(err.message || "Unable to load dashboard information.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser?.uid]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // =====================================
  // DASHBOARD STATISTICS
  // =====================================

  const pendingSubmissions = submissions.filter(
    (submission) => submission.status === "submitted"
  );

  const gradedSubmissions = submissions.filter(
    (submission) => submission.status === "graded"
  );

  const classAverage = useMemo(() => {
    if (gradedSubmissions.length === 0) return 0;

    const validScores = gradedSubmissions.filter(
      (submission) =>
        Number.isFinite(Number(submission.score)) &&
        Number(submission.totalPoints) > 0
    );

    if (validScores.length === 0) return 0;

    const totalPercentage = validScores.reduce(
      (total, submission) =>
        total +
        (Number(submission.score) /
          Number(submission.totalPoints)) * 100,
      0
    );

    return Math.round(totalPercentage / validScores.length);
  }, [gradedSubmissions]);

  // =====================================
  // PERFORMANCE BY ACTIVITY TYPE
  // =====================================

  const performanceData = useMemo(() => {
    const now = new Date();

    const filteredSubmissions = gradedSubmissions.filter((submission) => {
      const date = getDate(submission.gradedAt || submission.submittedAt);

      if (!date) return false;

      if (performancePeriod === "this-week") {
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0, 0, 0, 0);

        return date >= startOfWeek && date <= now;
      }

      if (performancePeriod === "this-month") {
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      }

      return date.getFullYear() === now.getFullYear();
    });

    const activityMap = new Map(
      activities.map((activity) => [
        activity.id,
        activity.activityType
      ])
    );

    const groups = {};

    filteredSubmissions.forEach((submission) => {
      const type = activityMap.get(submission.activityId) || "other";
      const totalPoints = Number(submission.totalPoints);
      const score = Number(submission.score);

      if (
        !Number.isFinite(score) ||
        !Number.isFinite(totalPoints) ||
        totalPoints <= 0
      ) {
        return;
      }

      if (!groups[type]) {
        groups[type] = {
          totalScore: 0,
          totalPoints: 0
        };
      }

      groups[type].totalScore += score;
      groups[type].totalPoints += totalPoints;
    });

    return Object.entries(groups).map(([type, values]) => ({
      type,
      label: getActivityLabel(type),
      percentage: Math.round(
        (values.totalScore / values.totalPoints) * 100
      )
    }));
  }, [activities, gradedSubmissions, performancePeriod]);

  // =====================================
  // RECENT SUBMISSIONS
  // =====================================

  const recentSubmissions = useMemo(() => {
    return [...submissions]
      .sort((a, b) => {
        const dateA = getDate(a.submittedAt)?.getTime() || 0;
        const dateB = getDate(b.submittedAt)?.getTime() || 0;

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [submissions]);

  // =====================================
  // UPCOMING ACTIVITIES
  // =====================================

  const upcomingActivities = useMemo(() => {
    const now = new Date();

    return activities
      .filter((activity) => {
        const dueDate = getDate(activity.dueDate);

        return (
          dueDate &&
          dueDate >= now &&
          activity.status !== "archived"
        );
      })
      .sort((a, b) => {
        return (
          getDate(a.dueDate).getTime() -
          getDate(b.dueDate).getTime()
        );
      })
      .slice(0, 5);
  }, [activities]);

  // =====================================
  // STUDENT NAME
  // =====================================

  const studentName = (submission) =>
    getStudentName(submission, students);

  // =====================================
  // LOADING STATE
  // =====================================

  if (loading) {
    return (
      <div className="teacher-dashboard">
        <div className="teacher-loading-state">
          <RefreshCw size={24} className="refresh-spinning" />
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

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

        <button
          className="teacher-primary-button"
          onClick={() => {
            window.location.href = "/teacher/activities";
          }}
        >
          <Plus size={18} />
          Create Activity
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="teacher-dashboard-error">
          <CircleAlert size={17} />
          <span>{error}</span>

          <button onClick={() => loadDashboard(true)}>
            Retry
          </button>
        </div>
      )}

      {/* OVERVIEW CARDS */}
      <div className="teacher-stats-grid">

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon blue">
            <Users size={22} />
          </div>

          <div>
            <span>Total Students</span>
            <h2>{students.length}</h2>
            <small>Unique enrolled students</small>
          </div>

          <ArrowUpRight className="teacher-stat-arrow" size={18} />
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon orange">
            <BookOpen size={22} />
          </div>

          <div>
            <span>Learning Activities</span>
            <h2>{activities.length}</h2>
            <small>Created classroom activities</small>
          </div>

          <ArrowUpRight className="teacher-stat-arrow" size={18} />
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon teal">
            <ClipboardCheck size={22} />
          </div>

          <div>
            <span>Pending Evaluations</span>
            <h2>{pendingSubmissions.length}</h2>
            <small>Require your attention</small>
          </div>

          <CircleAlert
            className="teacher-stat-arrow orange-text"
            size={18}
          />
        </div>

        <div className="teacher-stat-card">
          <div className="teacher-stat-icon purple">
            <TrendingUp size={22} />
          </div>

          <div>
            <span>Class Average</span>
            <h2>{classAverage}%</h2>
            <small>Based on graded submissions</small>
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
              <p>Average student performance by activity type</p>
            </div>

            <select
              value={performancePeriod}
              onChange={(e) => setPerformancePeriod(e.target.value)}
            >
              <option value="this-month">This Month</option>
              <option value="this-week">This Week</option>
              <option value="this-year">This Year</option>
            </select>
          </div>

          <div className="performance-list">
            {performanceData.length > 0 ? (
              performanceData.map((item) => (
                <div className="performance-item" key={item.type}>
                  <div className="performance-label">
                    <span>{item.label}</span>
                    <strong>{item.percentage}%</strong>
                  </div>

                  <div className="performance-track">
                    <div
                      className="performance-fill blue-fill"
                      style={{
                        width: `${Math.min(item.percentage, 100)}%`
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="teacher-empty-message">
                No graded activities available for this period.
              </p>
            )}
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

          <button
            className="teacher-action-item"
            onClick={() => {
              window.location.href = "/teacher/activities";
            }}
          >
            <span className="action-icon blue">
              <Plus size={19} />
            </span>

            <span>
              <strong>Create Activity</strong>
              <small>Prepare a new student activity</small>
            </span>

            <ArrowUpRight size={17} />
          </button>

          <button
            className="teacher-action-item"
            onClick={() => {
              window.location.href = "/teacher/materials";
            }}
          >
            <span className="action-icon orange">
              <BookOpen size={19} />
            </span>

            <span>
              <strong>Learning Materials</strong>
              <small>Manage reading resources</small>
            </span>

            <ArrowUpRight size={17} />
          </button>

          <button
            className="teacher-action-item"
            onClick={() => {
              window.location.href = "/teacher/submissions";
            }}
          >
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

          <button
            className="teacher-text-button"
            onClick={() => {
              window.location.href = "/teacher/submissions";
            }}
          >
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
              {recentSubmissions.length > 0 ? (
                recentSubmissions.map((submission) => (
                  <tr key={submission.id}>
                    <td>
                      <strong>{studentName(submission)}</strong>
                    </td>

                    <td>
                      {submission.activityTitle || "Untitled Activity"}
                    </td>

                    <td>
                      {submission.status === "graded"
                        ? `${submission.score}/${submission.totalPoints}`
                        : "Pending"}
                    </td>

                    <td>
                      <span
                        className={`submission-status ${
                          submission.status === "graded"
                            ? "completed"
                            : "pending"
                        }`}
                      >
                        {submission.status === "graded" ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <Clock size={13} />
                        )}

                        {submission.status === "graded"
                          ? "Graded"
                          : "For Review"}
                      </span>
                    </td>

                    <td>{formatDate(submission.submittedAt)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="teacher-empty-table">
                    No student submissions yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* BOTTOM INFORMATION */}
      <div className="teacher-bottom-grid">

        {/* UPCOMING ACTIVITIES */}
        <section className="teacher-panel">
          <div className="teacher-panel-header">
            <div>
              <h2>Upcoming Activities</h2>
              <p>Your scheduled classroom activities</p>
            </div>

            <CalendarDays size={20} />
          </div>

          {upcomingActivities.length > 0 ? (
            upcomingActivities.map((activity, index) => {
              const dueDate = getDate(activity.dueDate);

              return (
                <div
                  className="teacher-upcoming-item"
                  key={activity.id}
                >
                  <div className={`upcoming-date ${index % 2 ? "orange-date" : ""}`}>
                    <strong>
                      {dueDate.toLocaleDateString("en-PH", {
                        day: "2-digit"
                      })}
                    </strong>

                    <span>
                      {dueDate.toLocaleDateString("en-PH", {
                        month: "short"
                      }).toUpperCase()}
                    </span>
                  </div>

                  <div>
                    <strong>{activity.title}</strong>

                    <small>
                      {activity.gradeLevel
                        ? `${activity.gradeLevel} - ${activity.section || ""}`
                        : `Due ${formatDate(activity.dueDate)}`}
                    </small>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="teacher-empty-message">
              No upcoming activities with due dates.
            </p>
          )}
        </section>

        {/* TEACHER REMINDERS */}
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
              <strong>Evaluate student submissions</strong>
              <small>
                {pendingSubmissions.length} submissions are waiting for review.
              </small>
            </div>
          </div>

          <div className="teacher-reminder">
            <ClipboardCheck size={18} />

            <div>
              <strong>Monitor class performance</strong>
              <small>
                {gradedSubmissions.length} submissions have been evaluated.
              </small>
            </div>
          </div>

          <div className="teacher-reminder">
            <RefreshCw size={18} />

            <div>
              <strong>Dashboard data</strong>
              <small>
                Last refreshed: {new Date().toLocaleTimeString("en-PH")}
              </small>
            </div>
          </div>
        </section>

      </div>

      {/* REFRESH BUTTON */}
      <div className="teacher-dashboard-refresh">
        <button
          className="teacher-secondary-button"
          onClick={() => loadDashboard(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={15}
            className={refreshing ? "refresh-spinning" : ""}
          />

          {refreshing ? "Refreshing..." : "Refresh Dashboard"}
        </button>
      </div>

    </div>
  );
}

export default TeacherDashboard;
