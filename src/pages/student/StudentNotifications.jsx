
import { useMemo, useState } from "react";
import {
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  MessageSquare,
  Trophy,
  Clock,
  CalendarDays,
  Check,
  CheckCheck,
  Trash2,
  Settings,
  Filter,
  Inbox,
  GraduationCap,
  AlertCircle,
} from "lucide-react";


import "./StudentDashboard.css";
import "./StudentNotifications.css";

const initialNotifications = [
  {
    id: 1,
    title: "New Reading Assignment",
    message:
      "Your teacher has assigned a new reading comprehension activity. Read the passage and answer the questions.",
    category: "Assignments",
    time: "10 minutes ago",
    date: "Today",
    icon: BookOpen,
    color: "blue",
    unread: true,
  },
  {
    id: 2,
    title: "Your Writing Has Been Reviewed",
    message:
      "Your submission for 'My Reading Reflection' has received teacher feedback. Check your Writing Workshop.",
    category: "Feedback",
    time: "1 hour ago",
    date: "Today",
    icon: MessageSquare,
    color: "teal",
    unread: true,
  },
  {
    id: 3,
    title: "Achievement Unlocked!",
    message:
      "Congratulations! You earned the Perfect Score badge. Keep up the excellent work!",
    category: "Achievements",
    time: "3 hours ago",
    date: "Today",
    icon: Trophy,
    color: "orange",
    unread: true,
  },
  {
    id: 4,
    title: "Grammar Practice Completed",
    message:
      "You successfully completed the Subject-Verb Agreement practice activity.",
    category: "Activities",
    time: "Yesterday",
    date: "Yesterday",
    icon: CheckCircle2,
    color: "purple",
    unread: false,
  },
  {
    id: 5,
    title: "Learning Reminder",
    message:
      "Take a few minutes today to review your saved vocabulary words and strengthen your English skills.",
    category: "Reminders",
    time: "Yesterday",
    date: "Yesterday",
    icon: Clock,
    color: "orange",
    unread: false,
  },
  {
    id: 6,
    title: "New Grammar Lesson Available",
    message:
      "A new lesson about Verb Tenses is now available in your Grammar Lessons library.",
    category: "Assignments",
    time: "2 days ago",
    date: "Earlier",
    icon: BookOpen,
    color: "blue",
    unread: false,
  },
  {
    id: 7,
    title: "Weekly Learning Summary",
    message:
      "Your weekly learning summary is ready. Review your progress and completed activities.",
    category: "Activities",
    time: "3 days ago",
    date: "Earlier",
    icon: GraduationCap,
    color: "teal",
    unread: false,
  },
];

const categories = [
  "All",
  "Assignments",
  "Feedback",
  "Achievements",
  "Activities",
  "Reminders",
];

function StudentNotifications() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [activeCategory, setActiveCategory] = useState("All");
  const [view, setView] = useState("All");
  const [showSettings, setShowSettings] = useState(false);

  const unreadCount = notifications.filter((item) => item.unread).length;

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const matchesCategory =
        activeCategory === "All" || item.category === activeCategory;

      const matchesView =
        view === "All" ||
        (view === "Unread" && item.unread) ||
        (view === "Read" && !item.unread);

      return matchesCategory && matchesView;
    });
  }, [notifications, activeCategory, view]);

  const groupedNotifications = filteredNotifications.reduce((groups, item) => {
    if (!groups[item.date]) groups[item.date] = [];
    groups[item.date].push(item);
    return groups;
  }, {});

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, unread: false } : item
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, unread: false }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <div className="student-page">

        <div className="notifications-page">
          <div className="notifications-heading">
            <div>
              <span className="notifications-eyebrow">
                <Bell size={14} /> STAY UPDATED
              </span>
              <h1>Notifications</h1>
              <p>
                Keep track of your assignments, feedback, achievements,
                and important learning updates.
              </p>
            </div>

            <button
              className="notifications-settings-button"
              onClick={() => setShowSettings(!showSettings)}
            >
              <Settings size={16} />
              Preferences
            </button>
          </div>

          {/* Summary cards */}
          <div className="notifications-summary">
            <div className="notification-summary-card">
              <span className="notification-summary-icon blue">
                <Bell size={20} />
              </span>
              <div>
                <h2>{notifications.length}</h2>
                <p>Total Notifications</p>
              </div>
            </div>

            <div className="notification-summary-card">
              <span className="notification-summary-icon orange">
                <Inbox size={20} />
              </span>
              <div>
                <h2>{unreadCount}</h2>
                <p>Unread Notifications</p>
              </div>
            </div>

            <div className="notification-summary-card">
              <span className="notification-summary-icon teal">
                <CheckCheck size={20} />
              </span>
              <div>
                <h2>{notifications.length - unreadCount}</h2>
                <p>Read Notifications</p>
              </div>
            </div>
          </div>

          {/* Preferences panel */}
          {showSettings && (
            <section className="notification-preferences">
              <div>
                <Settings size={19} />
                <div>
                  <h3>Notification Preferences</h3>
                  <p>
                    Notification delivery preferences will be configurable
                    when account settings are connected.
                  </p>
                </div>
              </div>
              <button onClick={() => setShowSettings(false)}>
                Close
              </button>
            </section>
          )}

          {/* Notification controls */}
          <section className="notifications-container">
            <div className="notifications-toolbar">
              <div>
                <h3>Recent Notifications</h3>
                <p>You have {unreadCount} unread updates.</p>
              </div>

              <div className="notifications-actions">
                <button
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0}
                >
                  <CheckCheck size={15} />
                  Mark all as read
                </button>

                <button
                  className="notification-clear-button"
                  onClick={clearAllNotifications}
                  disabled={notifications.length === 0}
                >
                  <Trash2 size={15} />
                  Clear all
                </button>
              </div>
            </div>

            {/* Category filters */}
            <div className="notification-filters">
              <div className="notification-category-tabs">
                {categories.map((category) => (
                  <button
                    key={category}
                    className={
                      activeCategory === category ? "active" : ""
                    }
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                    {category === "All" && (
                      <span>{notifications.length}</span>
                    )}
                  </button>
                ))}
              </div>

              <div className="notification-view-filter">
                <Filter size={15} />
                <select
                  value={view}
                  onChange={(e) => setView(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Unread">Unread</option>
                  <option value="Read">Read</option>
                </select>
              </div>
            </div>

            {/* Notification list */}
            <div className="notification-list">
              {Object.entries(groupedNotifications).map(([date, items]) => (
                <div className="notification-date-group" key={date}>
                  <h4>{date}</h4>

                  {items.map((item) => {
                    const Icon = item.icon;

                    return (
                      <article
                        className={`notification-item ${
                          item.unread ? "unread" : ""
                        }`}
                        key={item.id}
                      >
                        <div
                          className={`notification-item-icon ${item.color}`}
                        >
                          <Icon size={20} />
                        </div>

                        <div className="notification-item-content">
                          <div className="notification-item-heading">
                            <h3>{item.title}</h3>
                            {item.unread && (
                              <span className="notification-new-label">
                                New
                              </span>
                            )}
                          </div>

                          <p>{item.message}</p>

                          <div className="notification-item-meta">
                            <span>{item.category}</span>
                            <span>
                              <Clock size={12} /> {item.time}
                            </span>
                          </div>
                        </div>

                        <div className="notification-item-actions">
                          {item.unread && (
                            <button
                              title="Mark as read"
                              onClick={() => markAsRead(item.id)}
                            >
                              <Check size={16} />
                            </button>
                          )}

                          <button
                            title="Delete notification"
                            onClick={() => deleteNotification(item.id)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ))}

              {filteredNotifications.length === 0 && (
                <div className="notifications-empty">
                  <Inbox size={38} />
                  <h3>No notifications found</h3>
                  <p>
                    You're all caught up, or there are no notifications
                    in this category.
                  </p>
                </div>
              )}
            </div>
          </section>

          <div className="notifications-footer-tip">
            <AlertCircle size={18} />
            <p>
              Check your notifications regularly so you don't miss
              important assignments and teacher feedback.
            </p>
          </div>
        </div>
    </div>
  );
}

export default StudentNotifications;
