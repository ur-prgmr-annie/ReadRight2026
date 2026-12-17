import { Outlet } from "react-router-dom";
import StudentSidebar from "../components/layout/StudentSidebar";
import StudentTopbar from "../components/layout/StudentTopbar";
import "../pages/student/StudentDashboard.css";

function StudentLayout() {
  return (
    <div className="student-layout">
      <StudentSidebar />

      <main className="student-main">
        <StudentTopbar />

        <div className="student-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default StudentLayout;