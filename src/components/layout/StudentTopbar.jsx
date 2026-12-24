
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Search,
  Menu,
  ChevronDown,
  CheckCheck,
  X
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { getStudentClasses } from "../../firebase/classService";

import {
  subscribeToStudentNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from "../../firebase/notificationService";

import "./StudentTopbar.css";

function StudentTopbar() {
  const { currentUser, userProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(true);
  const [notificationError, setNotificationError] = useState("");
  const [updatingNotifications, setUpdatingNotifications] = useState(false);
  const [studentClass, setStudentClass] = useState(null);

  const notificationRef = useRef(null);

  const unreadCount = notifications.filter(
    (notification) => notification.isRead !== true
  ).length;

  // =====================================
  // LOAD CURRENT CLASS DETAILS
  // =====================================

  useEffect(() => {
    let active = true;

    if (!currentUser?.uid) {
      setStudentClass(null);
      return () => {
        active = false;
      };
    }

    getStudentClasses(currentUser.uid)
      .then((classes) => {
        if (active) {
          setStudentClass(classes[0] || null);
        }
      })
      .catch((error) => {
        console.error("Unable to load student class details:", error);
        if (active) {
          setStudentClass(null);
        }
      });

    return () => {
      active = false;
    };
  }, [currentUser?.uid, location.pathname]);

  // =====================================
  // SUBSCRIBE TO NOTIFICATIONS
  // =====================================

  useEffect(() => {
    if (!currentUser?.uid) {
      setNotifications([]);
      setLoadingNotifications(false);
      return;
    }

    setLoadingNotifications(true);
    setNotificationError("");

    const unsubscribe = subscribeToStudentNotifications(
      currentUser.uid,
      (data) => {
        setNotifications(data);
        setLoadingNotifications(false);
      },
      (error) => {
        setNotificationError(
          error.message || "Unable to load notifications."
        );
        setLoadingNotifications(false);
      }
    );

    return unsubscribe;
  }, [currentUser?.uid]);

  // =====================================
  // CLOSE DROPDOWN WHEN CLICKING OUTSIDE
  // =====================================

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // =====================================
  // MOBILE SIDEBAR
  // =====================================

  const toggleMobileSidebar = () => {
    document.querySelectorAll(".student-layout").forEach((layout) => {
      layout.classList.toggle("mobile-sidebar-open");
    });
  };

  // =====================================
  // STUDENT PROFILE
  // =====================================

  const studentName = userProfile
    ? `${userProfile.firstName || ""} ${userProfile.lastName || ""}`.trim()
    : "Student";

  const initials = userProfile
    ? `${userProfile.firstName?.[0] || ""}${userProfile.lastName?.[0] || ""}`.toUpperCase()
    : "S";

  const gradeSection = [
    studentClass?.gradeLevel,
    studentClass?.section ? `Section ${studentClass.section}` : ""
  ]
    .filter(Boolean)
    .join(" - ");

  // =====================================
  // FORMAT NOTIFICATION DATE
  // =====================================

  const formatNotificationDate = (timestamp) => {
    if (!timestamp?.toDate) {
      return "Just now";
    }

    const date = timestamp.toDate();

    return date.toLocaleString("en-PH", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  };

  // =====================================
  // OPEN NOTIFICATION
  // =====================================

  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.isRead) {
        await markNotificationAsRead(
          currentUser.uid,
          notification.id
        );
      }

      setShowNotifications(false);

      if (notification.link) {
        navigate(notification.link);
      }
    } catch (error) {
      console.error("Unable to open notification:", error);
      setNotificationError(
        error.message || "Unable to update notification."
      );
    }
  };

  // =====================================
  // MARK ALL AS READ
  // =====================================

  const handleMarkAllAsRead = async () => {
    if (!currentUser?.uid || unreadCount === 0) {
      return;
    }

    try {
      setUpdatingNotifications(true);
      setNotificationError("");

      await markAllNotificationsAsRead(currentUser.uid);
    } catch (error) {
      console.error("Mark all as read error:", error);
      setNotificationError(
        error.message || "Unable to update notifications."
      );
    } finally {
      setUpdatingNotifications(false);
    }
  };

  return (
    <header className="student-topbar">
      <button
        className="mobile-menu-button"
        type="button"
        aria-label="Toggle navigation menu"
        onClick={toggleMobileSidebar}
      >
        <Menu size={22} />
      </button>

      <div className="topbar-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search lessons, materials..."
        />
      </div>

      <div className="topbar-actions">
        {/* NOTIFICATION BELL */}

        <div className="notification-wrapper" ref={notificationRef}>
          <button
            className="notification-button"
            type="button"
            aria-label={`Notifications, ${unreadCount} unread`}
            aria-expanded={showNotifications}
            onClick={() => setShowNotifications((previous) => !previous)}
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="notification-count">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="notification-dropdown">
              <div className="notification-header">
                <div>
                  <h3>Notifications</h3>
                  <span>
                    {unreadCount > 0
                      ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
                      : "You're all caught up"}
                  </span>
                </div>

                <button
                  type="button"
                  className="notification-close"
                  aria-label="Close notifications"
                  onClick={() => setShowNotifications(false)}
                >
                  <X size={17} />
                </button>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  className="mark-all-read"
                  onClick={handleMarkAllAsRead}
                  disabled={updatingNotifications}
                >
                  <CheckCheck size={15} />
                  {updatingNotifications
                    ? "Updating..."
                    : "Mark all as read"}
                </button>
              )}

              {notificationError && (
                <div className="notification-error">
                  {notificationError}
                </div>
              )}

              <div className="notification-list">
                {loadingNotifications ? (
                  <div className="notification-empty">
                    Loading notifications...
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="notification-empty">
                    <Bell size={25} />
                    <strong>No notifications yet</strong>
                    <span>
                      New updates from your teachers will appear here.
                    </span>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <button
                      type="button"
                      key={notification.id}
                      className={`notification-item ${
                        notification.isRead !== true
                          ? "notification-unread"
                          : ""
                      }`}
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                    >
                      <span className="notification-indicator"></span>

                      <span className="notification-content">
                        <strong>
                          {notification.title || "New notification"}
                        </strong>

                        <span className="notification-message">
                          {notification.message || ""}
                        </span>

                        <small>
                          {formatNotificationDate(notification.createdAt)}
                        </small>
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="topbar-divider"></div>

        <button className="student-profile" type="button">
          {userProfile?.profilePicture ? (
            <img
              src={userProfile.profilePicture}
              alt={studentName}
              className="profile-avatar"
            />
          ) : (
            <div className="profile-avatar">{initials}</div>
          )}

          <div className="profile-info">
            <strong>{studentName || "Student"}</strong>
            <span>{gradeSection || "Student Account"}</span>
          </div>

          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}

export default StudentTopbar;
