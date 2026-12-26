
import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  PenTool,
  Bot,
  ChartNoAxesColumnIncreasing,
  Bookmark,
  Trophy,
  Settings,
  ClipboardList,
  Bell,
  UserRound,
  Users
} from "lucide-react";

import { NavLink } from "react-router-dom";
import LogoutButton from "../LogoutButton";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/student/dashboard" },
  { name: "My Classes", icon: Users, path: "/student/classes" },
  { name: "Activities", icon: ClipboardList, path: "/student/activities" },
  { name: "Reading Library", icon: BookOpen, path: "/student/reading-library" },
  { name: "Grammar Lessons", icon: GraduationCap, path: "/student/grammar-lessons" },
  { name: "Grammar Practice", icon: ClipboardList, path: "/student/grammar-practice" },
  { name: "Writing Workshop", icon: PenTool, path: "/student/writing-workshop" },
  { name: "AI Learning Assistant", icon: Bot, path: "/student/ai-assistant" },
  { name: "My Progress", icon: ChartNoAxesColumnIncreasing, path: "/student/progress" },
  { name: "My Vocabulary", icon: Bookmark, path: "/student/vocabulary" },
  { name: "Achievements", icon: Trophy, path: "/student/achievements" },
  { name: "Notifications", icon: Bell, path: "/student/notifications" }
];

function StudentSidebar({ onNavigate = () => {} }) {
  return (
    <aside className="student-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <BookOpen size={25} />
        </div>

        <div>
          <h2>ReadRight</h2>
          <span>STUDENT PORTAL</span>
        </div>
      </div>

      <div className="sidebar-label">MENU</div>

      <nav className="sidebar-navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end
              onClick={onNavigate}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-label">PREFERENCES</div>

        <NavLink
          to="/student/settings"
          end
          onClick={onNavigate}
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

        <NavLink
          to="/student/profile"
          end
          onClick={onNavigate}
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <UserRound size={19} />
          <span>My Profile</span>
        </NavLink>

        <LogoutButton className="sidebar-link logout-link">
          Sign Out
        </LogoutButton>

        <div className="sidebar-version">ReadRight v1.0.0</div>
      </div>
    </aside>
  );
}

export default StudentSidebar;
