
import { NavLink } from "react-router-dom";
import LogoutButton from "../LogoutButton";
import "./AdminSidebar.css";

function AdminSidebar() {
  const menuItems = [
    {
      label: "Dashboard",
      icon: "▦",
      path: "/admin/dashboard",
    },
    {
      label: "User Management",
      icon: "♙",
      path: "/admin/users",
    },
    {
      label: "Student Management",
      icon: "♧",
      path: "/admin/students",
    },
    {
      label: "Teacher Management",
      icon: "♙",
      path: "/admin/teachers",
    },
    {
      label: "Class Management",
      icon: "▤",
      path: "/admin/classes",
    },
    {
      label: "Reading Materials",
      icon: "▧",
      path: "/admin/reading-materials",
    },
    {
      label: "Grammar Lessons",
      icon: "✎",
      path: "/admin/grammar-lessons",
    },
    {
      label: "Activities & Assessments",
      icon: "☷",
      path: "/admin/activities",
    },
    {
      label: "Reports & Analytics",
      icon: "▥",
      path: "/admin/reports",
    },
  ];

  const supportItems = [
    {
      label: "Notifications",
      icon: "♢",
      path: "/admin/notifications",
    },
    {
      label: "My Profile",
      icon: "♙",
      path: "/admin/profile",
    },
    {
      label: "Settings",
      icon: "⚙",
      path: "/admin/settings",
    },
  ];

  return (
    <aside className="admin-sidebar">
      {/* BRAND */}
      <div className="admin-sidebar-brand">
        <div className="admin-brand-logo">R</div>

        <div className="admin-brand-text">
          <h2>ReadRight</h2>
          <span>ADMINISTRATION</span>
        </div>
      </div>

      {/* ADMIN PROFILE */}
      <div className="admin-sidebar-profile">
        <div className="admin-sidebar-avatar">AD</div>

        <div className="admin-sidebar-profile-info">
          <strong>System Admin</strong>
          <span>Administrator</span>
        </div>

        <span className="admin-profile-status" />
      </div>

      {/* MAIN NAVIGATION */}
      <div className="admin-sidebar-section">
        <span className="admin-sidebar-section-label">
          MAIN MENU
        </span>

        <nav className="admin-sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin/dashboard"}
              className={({ isActive }) =>
                `admin-sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="admin-sidebar-link-icon">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* SUPPORT AND ACCOUNT */}
      <div className="admin-sidebar-section admin-sidebar-support">
        <span className="admin-sidebar-section-label">
          ACCOUNT
        </span>

        <nav className="admin-sidebar-nav">
          {supportItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              className={({ isActive }) =>
                `admin-sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="admin-sidebar-link-icon">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* SIDEBAR FOOTER */}
      <div className="admin-sidebar-footer">
        <div className="admin-sidebar-footer-info">
          <span className="admin-footer-indicator" />
          <span>ReadRight Admin Portal</span>
        </div>

        {/* FIREBASE LOGOUT */}
        <LogoutButton className="admin-sidebar-signout">
          <span>↪</span>
          Sign Out
        </LogoutButton>
      </div>
    </aside>
  );
}

export default AdminSidebar;
