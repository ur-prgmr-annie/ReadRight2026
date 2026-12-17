
import { Outlet } from "react-router-dom";

import TeacherSidebar from "../components/teacher/TeacherSidebar";
import TeacherTopbar from "../components/teacher/TeacherTopbar";

import "../pages/teacher/TeacherDashboard.css";
import "../components/teacher/TeacherLayout.css";

function TeacherLayout() {
  return (
    <div className="teacher-layout">
      <TeacherSidebar />

      <main className="teacher-main">
        <TeacherTopbar />

        <div className="teacher-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default TeacherLayout;
