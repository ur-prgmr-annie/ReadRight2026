
import { useEffect, useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  X
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getTeacherNotifications,
  TEACHER_NOTIFICATIONS_UPDATED_EVENT,
} from "../../firebase/notificationService";

function TeacherTopbar({ menuOpen, onMenuToggle }) {
  const navigate = useNavigate();
  const { userProfile, currentUser, loading } = useAuth();
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    let active = true;
    const refreshUnreadCount = async () => {
      if (!currentUser?.uid) {
        setUnreadNotifications(0);
        return;
      }

      try {
        const notifications = await getTeacherNotifications(currentUser.uid);
        if (active) {
          setUnreadNotifications(
            notifications.filter((notification) => notification.isRead !== true).length
          );
        }
      } catch (error) {
        console.error("Unable to load teacher notification count:", error);
      }
    };

    refreshUnreadCount();
    const intervalId = window.setInterval(refreshUnreadCount, 30000);
    window.addEventListener(TEACHER_NOTIFICATIONS_UPDATED_EVENT, refreshUnreadCount);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener(TEACHER_NOTIFICATIONS_UPDATED_EVENT, refreshUnreadCount);
    };
  }, [currentUser?.uid]);

  const teacherName = userProfile
    ? `${userProfile.firstName || ""} ${userProfile.lastName || ""}`.trim()
    : "";

  const displayName = loading
    ? "Loading..."
    : teacherName || currentUser?.displayName || "Teacher";

  const initials = teacherName
    ? teacherName
        .split(/\s+/)
        .filter(Boolean)
        .map((name) => name.charAt(0))
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "T";

  return (
    <header className="teacher-topbar">
      <button
        className="teacher-mobile-menu"
        type="button"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        onClick={onMenuToggle}
      >
        {menuOpen ? <X size={21} /> : <Menu size={21} />}
      </button>

      <div className="teacher-topbar-search">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search students, classes, materials..."
        />
      </div>

      <div className="teacher-topbar-actions">
        <button
          type="button"
          className="teacher-notification-button"
          aria-label={`Notifications${unreadNotifications ? `, ${unreadNotifications} unread` : ""}`}
          onClick={() => navigate("/teacher/notifications")}
        >
          <Bell size={20} />
          {unreadNotifications > 0 && (
            <span className="teacher-notification-count">
              {unreadNotifications > 99 ? "99+" : unreadNotifications}
            </span>
          )}
        </button>

        <div className="teacher-topbar-divider" />

        <button
          type="button"
          className="teacher-profile-button"
          onClick={() => navigate("/teacher/profile")}
        >
          <div className="teacher-avatar">
            {userProfile?.profilePicture ? <img src={userProfile.profilePicture} alt="" /> : initials}
          </div>

          <div className="teacher-profile-info">
            <strong>{displayName}</strong>
            <span>{userProfile?.position || "Teacher"}</span>
          </div>

          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}

export default TeacherTopbar;
