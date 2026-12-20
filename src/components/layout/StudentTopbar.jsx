
import { Bell, Search, Menu, ChevronDown } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function StudentTopbar() {
  const { userProfile } = useAuth();

  const toggleMobileSidebar = () => {
    document.querySelectorAll(".student-layout").forEach((layout) => {
      layout.classList.toggle("mobile-sidebar-open");
    });
  };

  const studentName = userProfile
    ? `${userProfile.firstName || ""} ${userProfile.lastName || ""}`.trim()
    : "Student";

  const initials = userProfile
    ? `${userProfile.firstName?.[0] || ""}${userProfile.lastName?.[0] || ""}`.toUpperCase()
    : "S";

  const gradeSection = [
    userProfile?.gradeLevel,
    userProfile?.section ? `Section ${userProfile.section}` : ""
  ]
    .filter(Boolean)
    .join(" - ");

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
        <button
          className="notification-button"
          type="button"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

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
