import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  BookOpen,
  Check,
  CheckCheck,
  FileText,
  GraduationCap,
  Mail,
  RefreshCw,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  deleteTeacherNotification,
  getTeacherNotifications,
  markAllTeacherNotificationsAsRead,
  markTeacherNotificationAsRead,
  TEACHER_NOTIFICATIONS_UPDATED_EVENT,
} from "../../firebase/notificationService";
import "./TeacherNotifications.css";

const getNotificationDate = (timestamp) => {
  if (!timestamp) return null;
  if (typeof timestamp.toDate === "function") return timestamp.toDate();
  if (timestamp instanceof Date) return timestamp;
  if (typeof timestamp === "string" || typeof timestamp === "number") {
    const date = new Date(timestamp);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
};

const formatRelativeTime = (timestamp) => {
  const date = getNotificationDate(timestamp);
  if (!date) return "Just now";

  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return date.toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
};

const formatNotificationDate = (timestamp) => {
  const date = getNotificationDate(timestamp);
  if (!date) return "Recently";
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-PH", { month: "short", day: "numeric" });
};

const notificationIcon = (type) => {
  if (type === "submission") return FileText;
  if (type === "reading") return BookOpen;
  if (type === "grammar") return GraduationCap;
  return Bell;
};

function TeacherNotifications() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyNotificationId, setBusyNotificationId] = useState("");
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async (background = false) => {
    if (!currentUser?.uid) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    if (background) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const result = await getTeacherNotifications(currentUser.uid);
      setNotifications(result);
    } catch (loadError) {
      console.error("Teacher notification loading error:", loadError);
      setError(loadError.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser?.uid]);

  useEffect(() => {
    loadNotifications();
    const intervalId = window.setInterval(() => loadNotifications(true), 30000);
    const handleNotificationChange = () => loadNotifications(true);
    window.addEventListener(TEACHER_NOTIFICATIONS_UPDATED_EVENT, handleNotificationChange);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener(TEACHER_NOTIFICATIONS_UPDATED_EVENT, handleNotificationChange);
    };
  }, [loadNotifications]);

  const unreadCount = notifications.filter((notification) => notification.isRead !== true).length;
  const filteredNotifications = useMemo(() => notifications.filter((notification) => {
    if (activeFilter === "Unread") return notification.isRead !== true;
    if (activeFilter === "Read") return notification.isRead === true;
    return true;
  }), [notifications, activeFilter]);

  const markAsRead = async (notification) => {
    if (notification.isRead === true) return true;
    try {
      setBusyNotificationId(notification.id);
      await markTeacherNotificationAsRead(currentUser.uid, notification.id);
      setNotifications((previous) => previous.map((item) =>
        item.id === notification.id ? { ...item, isRead: true } : item
      ));
      return true;
    } catch (actionError) {
      setError(actionError.message || "Unable to mark notification as read.");
      return false;
    } finally {
      setBusyNotificationId("");
    }
  };

  const markAllAsRead = async () => {
    if (!unreadCount) return;
    try {
      setMarkingAll(true);
      await markAllTeacherNotificationsAsRead(currentUser.uid);
      setNotifications((previous) => previous.map((item) => ({ ...item, isRead: true })));
    } catch (actionError) {
      setError(actionError.message || "Unable to mark notifications as read.");
    } finally {
      setMarkingAll(false);
    }
  };

  const removeNotification = async (notificationId) => {
    try {
      setBusyNotificationId(notificationId);
      await deleteTeacherNotification(currentUser.uid, notificationId);
      setNotifications((previous) => previous.filter((item) => item.id !== notificationId));
    } catch (actionError) {
      setError(actionError.message || "Unable to delete notification.");
    } finally {
      setBusyNotificationId("");
    }
  };

  const handleNotificationAction = async (notification) => {
    if (await markAsRead(notification)) {
      navigate(notification.link || "/teacher/submissions");
    }
  };

  return (
    <div className="teacher-notifications-page">
      <div className="teacher-notifications-header">
        <div>
          <span className="teacher-notifications-label">TEACHER PORTAL</span>
          <h1>Notifications</h1>
          <p>Stay updated with student submissions and important class activity.</p>
        </div>
        <div className="teacher-notification-header-actions">
          <button
            className="notification-refresh-btn"
            type="button"
            onClick={() => loadNotifications(true)}
            disabled={refreshing}
          >
            <RefreshCw size={15} className={refreshing ? "refresh-spinning" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
          <button
            className="mark-all-read-btn"
            type="button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || markingAll}
          >
            <CheckCheck size={16} />
            {markingAll ? "Marking..." : "Mark All as Read"}
          </button>
        </div>
      </div>

      {error && (
        <div className="teacher-notification-error">
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} aria-label="Dismiss error"><X size={16} /></button>
        </div>
      )}

      <div className="notification-summary">
        <div className="notification-summary-card">
          <div className="notification-summary-icon blue"><Bell size={20} /></div>
          <div><span>Total Notifications</span><h2>{notifications.length}</h2></div>
        </div>
        <div className="notification-summary-card">
          <div className="notification-summary-icon orange"><Mail size={20} /></div>
          <div><span>Unread Notifications</span><h2>{unreadCount}</h2></div>
        </div>
        <div className="notification-summary-card">
          <div className="notification-summary-icon teal"><Check size={20} /></div>
          <div><span>Read Notifications</span><h2>{notifications.length - unreadCount}</h2></div>
        </div>
      </div>

      <div className="notifications-content-card">
        <div className="notifications-toolbar">
          <div><h2>Notifications</h2><p>New items appear as students submit class activities.</p></div>
          <div className="notification-filters">
            {["All", "Unread", "Read"].map((filter) => (
              <button
                key={filter}
                type="button"
                className={activeFilter === filter ? "active" : ""}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}{filter === "Unread" && unreadCount > 0 && <span>{unreadCount}</span>}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="notifications-empty-state"><RefreshCw size={23} className="refresh-spinning" /><p>Loading notifications...</p></div>
        ) : filteredNotifications.length ? (
          <div className="notification-list">
            {filteredNotifications.map((notification) => {
              const Icon = notificationIcon(notification.type);
              const busy = busyNotificationId === notification.id;
              return (
                <article className={`teacher-notification-item ${notification.isRead !== true ? "unread" : ""}`} key={notification.id}>
                  <div className={`notification-type-icon ${notification.type}`}><Icon size={19} /></div>
                  <div className="notification-details">
                    <div className="notification-title-row">
                      <h3>{notification.title || "Teacher notification"}</h3>
                      {notification.isRead !== true && <span className="notification-unread-dot" />}
                    </div>
                    <p>{notification.message || "You have a new class update."}</p>
                    <div className="notification-meta">
                      <span>{formatRelativeTime(notification.createdAt)}</span>
                      <span className="notification-meta-divider">·</span>
                      <span>{formatNotificationDate(notification.createdAt)}</span>
                    </div>
                    <button
                      className="notification-action-btn"
                      type="button"
                      onClick={() => handleNotificationAction(notification)}
                    >
                      {notification.isRead === true ? "Open" : "Mark read and open"} →
                    </button>
                  </div>
                  <div className="notification-item-actions">
                    {notification.isRead !== true && (
                      <button type="button" title="Mark as read" aria-label="Mark as read" disabled={busy} onClick={() => markAsRead(notification)}>
                        <Check size={15} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="delete-notification-btn"
                      title="Delete notification"
                      aria-label="Delete notification"
                      disabled={busy}
                      onClick={() => removeNotification(notification.id)}
                    >
                      <X size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="notifications-empty-state">
            <div><Bell size={24} /></div>
            <h3>{activeFilter === "Unread" ? "You’re all caught up" : "No notifications yet"}</h3>
            <p>{activeFilter === "Unread" ? "There are no unread notifications." : "Student activity updates will appear here."}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default TeacherNotifications;
