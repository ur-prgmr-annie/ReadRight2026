
import { useState } from "react";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [stats] = useState({
    students: 120,
    teachers: 8,
    classes: 12,
    materials: 24,
    activities: 36,
    pendingApprovals: 5,
  });

  const recentActivities = [
    {
      id: 1,
      user: "Maria Santos",
      role: "Student",
      action: "Completed a Reading Comprehension Activity",
      time: "10 minutes ago",
      icon: "📖",
      type: "student",
    },
    {
      id: 2,
      user: "Teacher Clara",
      role: "Teacher",
      action: "Uploaded a new reading material",
      time: "35 minutes ago",
      icon: "📚",
      type: "teacher",
    },
    {
      id: 3,
      user: "Juan Dela Cruz",
      role: "Student",
      action: "Submitted a Grammar Practice Activity",
      time: "1 hour ago",
      icon: "✏️",
      type: "student",
    },
    {
      id: 4,
      user: "Teacher Angela",
      role: "Teacher",
      action: "Created a new classroom activity",
      time: "3 hours ago",
      icon: "📝",
      type: "teacher",
    },
    {
      id: 5,
      user: "Admin",
      role: "Administrator",
      action: "Updated system settings",
      time: "Yesterday",
      icon: "⚙️",
      type: "admin",
    },
  ];

  const systemOverview = [
    { label: "Student Accounts", value: 120, color: "blue" },
    { label: "Teacher Accounts", value: 8, color: "orange" },
    { label: "Learning Materials", value: 24, color: "teal" },
    { label: "Learning Activities", value: 36, color: "purple" },
  ];

  return (
    <div className="admin-dashboard-page">
      {/* PAGE HEADER */}
      <div className="admin-dashboard-header">
        <div>
          <span className="admin-dashboard-label">
            ADMINISTRATOR PORTAL
          </span>
          <h1>Dashboard</h1>
          <p>
            Monitor ReadRight users, learning resources, and system activities.
          </p>
        </div>

        <div className="admin-dashboard-date">
          <span>📅</span>
          <div>
            <strong>Admin Overview</strong>
            <small>System Summary</small>
          </div>
        </div>
      </div>

      {/* WELCOME BANNER */}
      <div className="admin-welcome-banner">
        <div>
          <span>READRIGHT ADMINISTRATION</span>
          <h2>Welcome to the Admin Dashboard!</h2>
          <p>
            Manage users, monitor educational resources, and oversee
            platform operations in one place.
          </p>
        </div>

        <div className="admin-welcome-icon">⚙️</div>
      </div>

      {/* STATISTICS */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon blue">👨‍🎓</div>
          <div>
            <span>Total Students</span>
            <h2>{stats.students}</h2>
            <small>Registered student accounts</small>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon orange">👩‍🏫</div>
          <div>
            <span>Total Teachers</span>
            <h2>{stats.teachers}</h2>
            <small>Registered teacher accounts</small>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon teal">🏫</div>
          <div>
            <span>Total Classes</span>
            <h2>{stats.classes}</h2>
            <small>Available class sections</small>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon purple">📚</div>
          <div>
            <span>Learning Materials</span>
            <h2>{stats.materials}</h2>
            <small>Published learning resources</small>
          </div>
        </div>
      </div>

      {/* SECONDARY STATISTICS */}
      <div className="admin-secondary-stats">
        <div className="admin-secondary-stat">
          <div className="admin-secondary-icon">📝</div>
          <div>
            <span>Total Activities</span>
            <h3>{stats.activities}</h3>
          </div>
        </div>

        <div className="admin-secondary-stat">
          <div className="admin-secondary-icon pending">⏳</div>
          <div>
            <span>Pending Approvals</span>
            <h3>{stats.pendingApprovals}</h3>
          </div>
          <span className="admin-pending-badge">Needs Review</span>
        </div>
      </div>

      {/* DASHBOARD CONTENT */}
      <div className="admin-dashboard-content">
        {/* SYSTEM OVERVIEW */}
        <section className="admin-dashboard-card">
          <div className="admin-card-heading">
            <div>
              <h2>System Overview</h2>
              <p>Current platform resource distribution.</p>
            </div>
            <span className="admin-card-heading-icon">📊</span>
          </div>

          <div className="admin-overview-list">
            {systemOverview.map((item) => (
              <div className="admin-overview-item" key={item.label}>
                <div className="admin-overview-info">
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                </div>

                <div className="admin-overview-track">
                  <div
                    className={`admin-overview-fill ${item.color}`}
                    style={{
                      width: `${Math.min(
                        (item.value / 120) * 100,
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* RECENT ACTIVITIES */}
        <section className="admin-dashboard-card">
          <div className="admin-card-heading">
            <div>
              <h2>Recent System Activities</h2>
              <p>Latest activities recorded on the platform.</p>
            </div>
            <span className="admin-card-heading-icon">🔔</span>
          </div>

          <div className="admin-activity-list">
            {recentActivities.map((activity) => (
              <div className="admin-activity-item" key={activity.id}>
                <div className={`admin-activity-icon ${activity.type}`}>
                  {activity.icon}
                </div>

                <div className="admin-activity-details">
                  <h3>{activity.user}</h3>
                  <p>{activity.action}</p>
                  <span>{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* ADMIN QUICK ACCESS */}
      <section className="admin-dashboard-card admin-quick-access">
        <div className="admin-card-heading">
          <div>
            <h2>Administration Overview</h2>
            <p>Important areas to manage in ReadRight.</p>
          </div>
        </div>

        <div className="admin-quick-access-grid">
          <div className="admin-quick-access-item">
            <span>👥</span>
            <div>
              <h3>User Management</h3>
              <p>Manage student and teacher accounts.</p>
            </div>
          </div>

          <div className="admin-quick-access-item">
            <span>🏫</span>
            <div>
              <h3>Class Management</h3>
              <p>Organize grade levels and class sections.</p>
            </div>
          </div>

          <div className="admin-quick-access-item">
            <span>📚</span>
            <div>
              <h3>Learning Resources</h3>
              <p>Oversee reading and grammar materials.</p>
            </div>
          </div>

          <div className="admin-quick-access-item">
            <span>⚙️</span>
            <div>
              <h3>System Settings</h3>
              <p>Manage platform configurations.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminDashboard;
