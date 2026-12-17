
import { useMemo, useState } from "react";
import {
  Bell,
  CheckCheck,
  Users,
  GraduationCap,
  BookOpen,
  ClipboardList,
  Settings,
  AlertTriangle,
  Info,
  CheckCircle,
  Trash2,
  Filter,
  Search
} from "lucide-react";
import "./AdminNotifications.css";

const initialNotifications = [
  {
    id: 1,
    title: "New teacher account registered",
    message: "A new teacher account is awaiting administrator review.",
    category: "Users",
    type: "warning",
    date: "2026-12-16T09:30:00",
    read: false
  },
  {
    id: 2,
    title: "New student enrollment",
    message: "A new student record has been added to the system.",
    category: "Students",
    type: "info",
    date: "2026-12-16T08:15:00",
    read: false
  },
  {
    id: 3,
    title: "Reading material published",
    message: "A new reading material has been published and is available to students.",
    category: "Content",
    type: "success",
    date: "2026-12-15T15:45:00",
    read: false
  },
  {
    id: 4,
    title: "Activity created",
    message: "A new learning activity has been added to the platform.",
    category: "Activities",
    type: "info",
    date: "2026-12-15T13:20:00",
    read: true
  },
  {
    id: 5,
    title: "System maintenance reminder",
    message: "Review the system maintenance schedule and ensure that all services are functioning properly.",
    category: "System",
    type: "warning",
    date: "2026-12-14T10:00:00",
    read: true
  },
  {
    id: 6,
    title: "Grammar lesson updated",
    message: "An existing grammar lesson has been updated.",
    category: "Content",
    type: "success",
    date: "2026-12-13T14:10:00",
    read: true
  }
];

const categoryIcons = {
  Users,
  Students: GraduationCap,
  Content: BookOpen,
  Activities: ClipboardList,
  System: Settings
};

function formatDate(dateString) {
  const date = new Date(dateString);

  return date.toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Unread" && !notification.read) ||
        (activeFilter === "Read" && notification.read);

      const search = searchTerm.toLowerCase();

      const matchesSearch =
        notification.title.toLowerCase().includes(search) ||
        notification.message.toLowerCase().includes(search) ||
        notification.category.toLowerCase().includes(search);

      return matchesFilter && matchesSearch;
    });
  }, [notifications, activeFilter, searchTerm]);

  const markAsRead = (id) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true
      }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((previous) =>
      previous.filter((notification) => notification.id !== id)
    );
  };

  const getTypeIcon = (type) => {
    if (type === "warning") return <AlertTriangle size={19} />;
    if (type === "success") return <CheckCircle size={19} />;
    return <Info size={19} />;
  };

  const getCategoryIcon = (category) => {
    const Icon = categoryIcons[category] || Bell;
    return <Icon size={17} />;
  };

  return (
    <div className="admin-notifications-page">
      <div className="admin-notifications-header">
        <div>
          <div className="admin-notifications-breadcrumb">
            Administration / Notifications
          </div>
          <h1>Notifications</h1>
          <p>Stay updated with important system activities and alerts.</p>
        </div>

        <button
          className="admin-notifications-mark-all"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
        >
          <CheckCheck size={17} />
          Mark all as read
        </button>
      </div>

      <div className="admin-notifications-stats">
        <div className="admin-notifications-stat-card">
          <div className="admin-notifications-stat-icon blue">
            <Bell size={21} />
          </div>
          <div>
            <span>Total Notifications</span>
            <strong>{notifications.length}</strong>
          </div>
        </div>

        <div className="admin-notifications-stat-card">
          <div className="admin-notifications-stat-icon orange">
            <AlertTriangle size={21} />
          </div>
          <div>
            <span>Unread Notifications</span>
            <strong>{unreadCount}</strong>
          </div>
        </div>

        <div className="admin-notifications-stat-card">
          <div className="admin-notifications-stat-icon green">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Read Notifications</span>
            <strong>{notifications.length - unreadCount}</strong>
          </div>
        </div>
      </div>

      <div className="admin-notifications-content">
        <div className="admin-notifications-toolbar">
          <div className="admin-notifications-filters">
            {["All", "Unread", "Read"].map((filter) => (
              <button
                key={filter}
                className={`admin-notifications-filter ${
                  activeFilter === filter ? "active" : ""
                }`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
                {filter === "Unread" && unreadCount > 0 && (
                  <span>{unreadCount}</span>
                )}
              </button>
            ))}
          </div>

          <div className="admin-notifications-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search notifications..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </div>

        <div className="admin-notifications-list-header">
          <div>
            <h2>Recent Notifications</h2>
            <p>
              {filteredNotifications.length} notification
              {filteredNotifications.length !== 1 ? "s" : ""} displayed
            </p>
          </div>
          <Filter size={18} />
        </div>

        <div className="admin-notifications-list">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`admin-notification-item ${
                  !notification.read ? "unread" : ""
                }`}
              >
                <div
                  className={`admin-notification-type-icon ${notification.type}`}
                >
                  {getTypeIcon(notification.type)}
                </div>

                <div className="admin-notification-main">
                  <div className="admin-notification-title-row">
                    <h3>{notification.title}</h3>
                    {!notification.read && (
                      <span className="admin-notification-unread-dot" />
                    )}
                  </div>

                  <p>{notification.message}</p>

                  <div className="admin-notification-meta">
                    <span className="admin-notification-category">
                      {getCategoryIcon(notification.category)}
                      {notification.category}
                    </span>
                    <span>{formatDate(notification.date)}</span>
                  </div>
                </div>

                <div className="admin-notification-actions">
                  {!notification.read && (
                    <button
                      title="Mark as read"
                      onClick={() => markAsRead(notification.id)}
                    >
                      <CheckCheck size={17} />
                    </button>
                  )}

                  <button
                    className="delete"
                    title="Delete notification"
                    onClick={() => deleteNotification(notification.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="admin-notifications-empty">
              <Bell size={35} />
              <h3>No notifications found</h3>
              <p>There are no notifications matching your search or filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
