
import {
  Search,
  Bell,
  ChevronDown,
  Menu
} from "lucide-react";

import { useNavigate } from "react-router-dom";

function TeacherTopbar() {
  const navigate = useNavigate();

  return (
    <header className="teacher-topbar">
      <button
        className="teacher-mobile-menu"
        type="button"
        aria-label="Open menu"
      >
        <Menu size={21} />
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
          aria-label="Notifications"
          onClick={() => navigate("/teacher/notifications")}
        >
          <Bell size={20} />
          <span className="teacher-notification-dot" />
        </button>

        <div className="teacher-topbar-divider" />

        <button
          type="button"
          className="teacher-profile-button"
          onClick={() => navigate("/teacher/profile")}
        >
          <div className="teacher-avatar">TC</div>

          <div className="teacher-profile-info">
            <strong>Teacher Clara</strong>
            <span>English Teacher</span>
          </div>

          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}

export default TeacherTopbar;
