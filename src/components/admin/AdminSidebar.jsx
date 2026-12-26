import { NavLink } from "react-router-dom";
import {
  Activity,
  Bell,
  BookOpen,
  ChartNoAxesCombined,
  GraduationCap,
  LayoutDashboard,
  Settings,
  Users,
  UserRound,
  UserRoundCog,
} from "lucide-react";
import LogoutButton from "../LogoutButton";
import "./AdminSidebar.css";

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
  { label: "User Management", icon: Users, path: "/admin/users" },
  { label: "Student Management", icon: GraduationCap, path: "/admin/students" },
  { label: "Teacher Management", icon: UserRoundCog, path: "/admin/teachers" },
  { label: "Class Management", icon: BookOpen, path: "/admin/classes" },
  { label: "Reading Materials", icon: BookOpen, path: "/admin/reading-materials" },
  { label: "Grammar Lessons", icon: GraduationCap, path: "/admin/grammar-lessons" },
  { label: "Activities & Assessments", icon: Activity, path: "/admin/activities" },
  { label: "Reports & Analytics", icon: ChartNoAxesCombined, path: "/admin/reports" },
];

const supportItems = [
  { label: "Notifications", icon: Bell, path: "/admin/notifications" },
  { label: "My Profile", icon: UserRound, path: "/admin/profile" },
  { label: "Settings", icon: Settings, path: "/admin/settings" },
];

function AdminSidebar({ onNavigate = () => {} }) {
  const renderLinks = (items) => items.map((item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.path === "/admin/dashboard"}
        onClick={onNavigate}
        className={({ isActive }) => `admin-sidebar-link ${isActive ? "active" : ""}`}
      >
        <span className="admin-sidebar-link-icon"><Icon size={17} /></span>
        <span>{item.label}</span>
      </NavLink>
    );
  });

  return (
    <aside className="admin-sidebar" aria-label="Admin navigation">
      <div className="admin-sidebar-brand">
        <div className="admin-brand-logo">R</div>
        <div className="admin-brand-text">
          <h2>ReadRight</h2>
          <span>ADMINISTRATION</span>
        </div>
      </div>

      <div className="admin-sidebar-profile">
        <div className="admin-sidebar-avatar">AD</div>
        <div className="admin-sidebar-profile-info">
          <strong>System Admin</strong>
          <span>Administrator</span>
        </div>
        <span className="admin-profile-status" aria-label="Active" />
      </div>

      <div className="admin-sidebar-section">
        <span className="admin-sidebar-section-label">MAIN MENU</span>
        <nav className="admin-sidebar-nav">{renderLinks(menuItems)}</nav>
      </div>

      <div className="admin-sidebar-section admin-sidebar-support">
        <span className="admin-sidebar-section-label">ACCOUNT</span>
        <nav className="admin-sidebar-nav">{renderLinks(supportItems)}</nav>
      </div>

      <div className="admin-sidebar-footer">
        <div className="admin-sidebar-footer-info">
          <span className="admin-footer-indicator" />
          <span>ReadRight Admin Portal</span>
        </div>
        <LogoutButton className="admin-sidebar-signout">
          Sign Out
        </LogoutButton>
      </div>
    </aside>
  );
}

export default AdminSidebar;
