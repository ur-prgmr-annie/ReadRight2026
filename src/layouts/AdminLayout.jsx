import { useState } from "react";
import { Outlet } from "react-router-dom";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminTopbar from "../components/admin/AdminTopbar";

import "../components/admin/AdminLayout.css";

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={`admin-layout ${menuOpen ? "mobile-sidebar-open" : ""}`}>
      <AdminSidebar onNavigate={() => setMenuOpen(false)} />

      {menuOpen && (
        <button
          className="admin-sidebar-overlay show"
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className="admin-main">
        <AdminTopbar onMenuToggle={() => setMenuOpen((open) => !open)} />

        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
