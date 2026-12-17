
import { Bell, Search, Menu, ChevronDown } from "lucide-react";

function StudentTopbar() {
  const toggleMobileSidebar = () => {
    document.querySelectorAll(".student-layout").forEach((layout) => {
      layout.classList.toggle("mobile-sidebar-open");
    });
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
        <input type="text" placeholder="Search lessons, materials..." />
      </div>

      <div className="topbar-actions">
        <button className="notification-button" type="button">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="topbar-divider"></div>

        <button className="student-profile" type="button">
          <div className="profile-avatar">LS</div>
          <div className="profile-info">
            <strong>Student Name</strong>
            <span>Grade 10 - Section A</span>
          </div>
          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}

export default StudentTopbar;
