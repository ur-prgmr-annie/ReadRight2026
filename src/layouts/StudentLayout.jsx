import { useState } from "react";
import { Outlet } from "react-router-dom";
import StudentSidebar from "../components/layout/StudentSidebar";
import StudentTopbar from "../components/layout/StudentTopbar";
import "../pages/student/StudentDashboard.css";

function StudentLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className={`student-layout ${mobileMenuOpen ? "mobile-sidebar-open" : ""}`}>
      <StudentSidebar onNavigate={() => setMobileMenuOpen(false)} />

      {mobileMenuOpen && (
        <button
          className="student-mobile-backdrop"
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <main className="student-main">
        <StudentTopbar
          menuOpen={mobileMenuOpen}
          onMenuToggle={() => setMobileMenuOpen((open) => !open)}
        />

        <div className="student-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default StudentLayout;
