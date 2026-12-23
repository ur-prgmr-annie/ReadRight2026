
import { useState } from "react";
import { Outlet } from "react-router-dom";

import TeacherSidebar from "../components/teacher/TeacherSidebar";
import TeacherTopbar from "../components/teacher/TeacherTopbar";

import "../pages/teacher/TeacherDashboard.css";
import "../components/teacher/TeacherLayout.css";

function TeacherLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className={`teacher-layout ${mobileMenuOpen ? "mobile-sidebar-open" : ""}`}>
      <TeacherSidebar onNavigate={() => setMobileMenuOpen(false)} />

      {mobileMenuOpen && (
        <button
          className="teacher-mobile-backdrop"
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <main className="teacher-main">
        <TeacherTopbar
          menuOpen={mobileMenuOpen}
          onMenuToggle={() => setMobileMenuOpen((open) => !open)}
        />

        <div className="teacher-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default TeacherLayout;
