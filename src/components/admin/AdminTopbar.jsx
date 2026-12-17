import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
} from "lucide-react";
import "./AdminTopbar.css";

function AdminTopbar() {
  const navigate = useNavigate();

  const handleSignOut = () => {
    alert("Sign out functionality will be connected later.");
  };

  return (
    <header className="admin-topbar">
      <div className="admin-topbar-left">
        <button
          className="admin-mobile-menu"
          type="button"
          aria-label="Open sidebar"
          onClick={() => {
            document.querySelector(".admin-sidebar")?.classList.toggle("open");
          }}
        >
          <Menu size={21} />
        </button>

        <div className="admin-topbar-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search users, classes, materials..."
            aria-label="Search"
          />
        </div>
      </div>

      <div className="admin-topbar-right">
        <button
          className="admin-topbar-icon-button"
          type="button"
          aria-label="Notifications"
          onClick={() => navigate("/admin/notifications")}
        >
          <Bell size={20} />
          <span className="admin-notification-dot"></span>
        </button>

        <div className="admin-topbar-divider"></div>

        <div className="admin-topbar-profile">
          <div className="admin-topbar-avatar">SA</div>

          <div className="admin-topbar-user-info">
            <span className="admin-topbar-user-name">System Admin</span>
            <span className="admin-topbar-user-role">Administrator</span>
          </div>

          <button
            className="admin-topbar-dropdown"
            type="button"
            aria-label="Profile options"
            onClick={() => navigate("/admin/profile")}
          >
            <ChevronDown size={17} />
          </button>
        </div>
      </div>
    </header>
  );
}

export default AdminTopbar;