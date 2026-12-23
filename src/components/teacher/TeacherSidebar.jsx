
import "./TeacherSidebar.css";

import {
  LayoutDashboard,
  Users,
  School,
  BookOpen,
  GraduationCap,
  ClipboardList,
  FileCheck,
  ChartNoAxesColumnIncreasing,
  Bell,
  Settings,
  UserRound
} from "lucide-react";

import { NavLink } from "react-router-dom";
import LogoutButton from "../LogoutButton";
import { useAuth } from "../../context/AuthContext";

const teacherMenuItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/teacher/dashboard"
  },
  {
    name: "Student Management",
    icon: Users,
    path: "/teacher/students"
  },
  {
    name: "Class Management",
    icon: School,
    path: "/teacher/classes"
  },
  {
    name: "Reading Materials",
    icon: BookOpen,
    path: "/teacher/reading-materials"
  },
  {
  name: "Grammar Lessons",
  icon: GraduationCap,
  path: "/teacher/grammar-lessons"
},
{
  name: "Grammar Practice",
  icon: ClipboardList,
  path: "/teacher/grammar-practice"
},
  {
    name: "Activities & Assessments",
    icon: ClipboardList,
    path: "/teacher/activities"
  },
  {
    name: "Student Submissions",
    icon: FileCheck,
    path: "/teacher/submissions"
  },
  {
    name: "Reports & Analytics",
    icon: ChartNoAxesColumnIncreasing,
    path: "/teacher/reports"
  },
  {
    name: "Notifications",
    icon: Bell,
    path: "/teacher/notifications"
  }
];

function TeacherSidebar({ onNavigate }) {
  const { userProfile, currentUser, loading } = useAuth();

  const teacherName = userProfile
    ? `${userProfile.firstName || ""} ${userProfile.lastName || ""}`.trim()
    : "";

  const displayName = loading
    ? "Loading profile..."
    : teacherName || currentUser?.displayName || "Teacher";

  const initials = teacherName
    ? teacherName
        .split(/\s+/)
        .filter(Boolean)
        .map((name) => name[0])
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "T";

  return (
    <aside className="teacher-sidebar">

      {/* BRAND */}
      <div className="teacher-sidebar-brand">
        <div className="teacher-sidebar-logo">
          <BookOpen size={25} />
        </div>

        <div>
          <h2>ReadRight</h2>
          <span>TEACHER PORTAL</span>
        </div>
      </div>

      {/* TEACHER ACCOUNT */}
      <div className="teacher-sidebar-user">
        <div className="teacher-sidebar-avatar">
          {initials}
        </div>

        <div className="teacher-sidebar-user-info">
          <strong>{displayName}</strong>
          <span>Teacher</span>
        </div>
      </div>

      {/* MAIN MENU */}
      <div className="teacher-sidebar-label">
        MAIN MENU
      </div>

      <nav className="teacher-sidebar-navigation">
        {teacherMenuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                `teacher-sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* BOTTOM MENU */}
      <div className="teacher-sidebar-bottom">

        <div className="teacher-sidebar-label">
          PREFERENCES
        </div>

        <NavLink
          to="/teacher/profile"
          end
          onClick={onNavigate}
          className={({ isActive }) =>
            `teacher-sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <UserRound size={19} />
          <span>My Profile</span>
        </NavLink>

        <NavLink
          to="/teacher/settings"
          end
          onClick={onNavigate}
          className={({ isActive }) =>
            `teacher-sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

        <LogoutButton className="teacher-sidebar-link teacher-logout-link">
          Sign Out
        </LogoutButton>

        <div className="teacher-sidebar-version">
          ReadRight v1.0.0
        </div>

      </div>
    </aside>
  );
}

export default TeacherSidebar;
