
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./TeacherNotifications.css";

function TeacherNotifications() {
  const navigate = useNavigate();

  const [activeFilter, setActiveFilter] = useState("All");
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "submission",
      title: "New Student Submission",
      message:
        "Maria Santos submitted her Reading Comprehension Activity for Grade 7.",
      time: "10 minutes ago",
      date: "Today",
      unread: true,
      icon: "📝",
      action: "View Submission",
      link: "/teacher/submissions",
    },
    {
      id: 2,
      type: "reminder",
      title: "Pending Evaluations",
      message:
        "You have 12 student submissions waiting for evaluation.",
      time: "1 hour ago",
      date: "Today",
      unread: true,
      icon: "⏰",
      action: "Review Submissions",
      link: "/teacher/submissions",
    },
    {
      id: 3,
      type: "student",
      title: "Student Progress Update",
      message:
        "Juan Dela Cruz improved his Reading Comprehension score by 10%.",
      time: "3 hours ago",
      date: "Today",
      unread: true,
      icon: "📈",
      action: "View Students",
      link: "/teacher/students",
    },
    {
      id: 4,
      type: "announcement",
      title: "School Announcement",
      message:
        "The monthly academic performance review will be held this Friday.",
      time: "Yesterday",
      date: "Yesterday",
      unread: false,
      icon: "📢",
      action: "View Dashboard",
      link: "/teacher/dashboard",
    },
    {
      id: 5,
      type: "submission",
      title: "New Assignment Submission",
      message:
        "Angela Reyes submitted her Grammar Practice Activity for Grade 8.",
      time: "Yesterday",
      date: "Yesterday",
      unread: false,
      icon: "📚",
      action: "View Submission",
      link: "/teacher/submissions",
    },
    {
      id: 6,
      type: "system",
      title: "Reading Material Updated",
      message:
        "The reading material library has been successfully updated.",
      time: "2 days ago",
      date: "Earlier",
      unread: false,
      icon: "📖",
      action: "View Materials",
      link: "/teacher/reading-materials",
    },
    {
      id: 7,
      type: "reminder",
      title: "Activity Deadline Reminder",
      message:
        "Your Grade 9 Writing Activity is scheduled for evaluation.",
      time: "3 days ago",
      date: "Earlier",
      unread: false,
      icon: "📅",
      action: "View Activities",
      link: "/teacher/activities",
    },
  ]);

  const unreadCount = notifications.filter(
    (notification) => notification.unread
  ).length;

  const filteredNotifications = notifications.filter((notification) => {
    if (activeFilter === "Unread") return notification.unread;
    if (activeFilter === "Read") return !notification.unread;
    return true;
  });

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, unread: false }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        unread: false,
      }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((previous) =>
      previous.filter((notification) => notification.id !== id)
    );
  };

  const handleNotificationAction = (notification) => {
    markAsRead(notification.id);
    navigate(notification.link);
  };

  return (
    <div className="teacher-notifications-page">
      {/* PAGE HEADER */}
      <div className="teacher-notifications-header">
        <div>
          <span className="teacher-notifications-label">
            TEACHER PORTAL
          </span>
          <h1>Notifications</h1>
          <p>
            Stay updated with student activities, submissions, and
            important announcements.
          </p>
        </div>

        <button
          className="mark-all-read-btn"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          ✓ Mark All as Read
        </button>
      </div>

      {/* NOTIFICATION SUMMARY */}
      <div className="notification-summary">
        <div className="notification-summary-card">
          <div className="notification-summary-icon blue">
            🔔
          </div>
          <div>
            <span>Total Notifications</span>
            <h2>{notifications.length}</h2>
          </div>
        </div>

        <div className="notification-summary-card">
          <div className="notification-summary-icon orange">
            ✉
          </div>
          <div>
            <span>Unread Notifications</span>
            <h2>{unreadCount}</h2>
          </div>
        </div>

        <div className="notification-summary-card">
          <div className="notification-summary-icon teal">
            ✓
          </div>
          <div>
            <span>Read Notifications</span>
            <h2>{notifications.length - unreadCount}</h2>
          </div>
        </div>
      </div>

      {/* NOTIFICATION LIST */}
      <div className="notifications-content-card">
        <div className="notifications-toolbar">
          <div>
            <h2>Recent Notifications</h2>
            <p>Review your latest updates and reminders.</p>
          </div>

          <div className="notification-filters">
            {["All", "Unread", "Read"].map((filter) => (
              <button
                key={filter}
                className={
                  activeFilter === filter ? "active" : ""
                }
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
                {filter === "Unread" && unreadCount > 0 && (
                  <span>{unreadCount}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {filteredNotifications.length > 0 ? (
          <div className="notification-list">
            {filteredNotifications.map((notification) => (
              <div
                className={`teacher-notification-item ${
                  notification.unread ? "unread" : ""
                }`}
                key={notification.id}
              >
                <div className={`notification-type-icon ${notification.type}`}>
                  {notification.icon}
                </div>

                <div className="notification-details">
                  <div className="notification-title-row">
                    <h3>{notification.title}</h3>
                    {notification.unread && (
                      <span className="notification-unread-dot" />
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <div className="notification-meta">
                    <span>{notification.time}</span>
                    <span className="notification-meta-divider">•</span>
                    <span>{notification.date}</span>
                  </div>

                  <button
                    className="notification-action-btn"
                    onClick={() =>
                      handleNotificationAction(notification)
                    }
                  >
                    {notification.action} →
                  </button>
                </div>

                <div className="notification-item-actions">
                  {notification.unread && (
                    <button
                      title="Mark as read"
                      onClick={() => markAsRead(notification.id)}
                    >
                      ✓
                    </button>
                  )}

                  <button
                    className="delete-notification-btn"
                    title="Delete notification"
                    onClick={() =>
                      deleteNotification(notification.id)
                    }
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="notifications-empty-state">
            <div>🔔</div>
            <h3>No notifications found</h3>
            <p>
              {activeFilter === "Unread"
                ? "You are all caught up! There are no unread notifications."
                : "There are no notifications in this category."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default TeacherNotifications;
