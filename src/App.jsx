
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

// =================================
// AUTHENTICATION
// =================================
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import StudentLogin from "./pages/auth/StudentLogin";
import StudentRegister from "./pages/auth/StudentRegister";
import TeacherRegister from "./pages/auth/TeacherRegister";
import ForgotPassword from "./pages/auth/ForgotPassword";

// =================================
// STUDENT LAYOUT
// =================================
import StudentLayout from "./layouts/StudentLayout";

// STUDENT PAGES
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentClasses from "./pages/student/StudentClasses";
import ReadingLibrary from "./pages/student/ReadingLibrary";
import PassageViewer from "./pages/student/PassageViewer";
import Comprehension from "./pages/student/Comprehension";
import GrammarLessons from "./pages/student/GrammarLessons";
import GrammarLessonViewer from "./pages/student/GrammarLessonViewer";
import GrammarPractice from "./pages/student/GrammarPractice";
import WritingWorkshop from "./pages/student/WritingWorkshop";
import AILearningAssistant from "./pages/student/AILearningAssistant";
import MyLearningProgress from "./pages/student/MyLearningProgress";
import VocabularyNotebook from "./pages/student/VocabularyNotebook";
import StudentAchievements from "./pages/student/StudentAchievements";
import StudentNotifications from "./pages/student/StudentNotifications";
import StudentProfile from "./pages/student/StudentProfile";
import StudentActivities from "./pages/student/StudentActivities";
import GrammarPracticeHistory from "./pages/student/GrammarPracticeHistory";

// =================================
// TEACHER LAYOUT
// =================================
import TeacherLayout from "./layouts/TeacherLayout";

// TEACHER PAGES
import TeacherDashboard from "./pages/teacher/TeacherDashboard";
import StudentManagement from "./pages/teacher/StudentManagement";
import ClassManagement from "./pages/teacher/ClassManagement";
import ReadingMaterials from "./pages/teacher/ReadingMaterials";
import GrammarLessonsManagement from "./pages/teacher/GrammarLessonsManagement";
import ActivitiesManagement from "./pages/teacher/ActivitiesManagement";
import StudentSubmissions from "./pages/teacher/StudentSubmissions";
import ReportsAnalytics from "./pages/teacher/ReportsAnalytics";
import TeacherNotifications from "./pages/teacher/TeacherNotifications";
import TeacherProfile from "./pages/teacher/TeacherProfile";
import TeacherSettings from "./pages/teacher/TeacherSettings";
import GrammarPracticeManagement from "./pages/teacher/GrammarPracticeManagement";

// =================================
// ADMIN LAYOUT
// =================================
import AdminLayout from "./layouts/AdminLayout";

// ADMIN PAGES
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManagement from "./pages/admin/UserManagement";
import AdminStudentManagement from "./pages/admin/StudentManagement";
import AdminTeacherManagement from "./pages/admin/TeacherManagement";
import AdminClassManagement from "./pages/admin/ClassManagement";
import AdminReadingMaterials from "./pages/admin/ReadingMaterials";
import AdminGrammarLessons from "./pages/admin/GrammarLessons";
import AdminActivities from "./pages/admin/Activities";
import AdminReportsAnalytics from "./pages/admin/ReportsAnalytics";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminProfile from "./pages/admin/AdminProfile";
import AdminSettings from "./pages/admin/AdminSettings";

// =================================
// MAIN APP
// =================================
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* DEFAULT ROUTE */}
          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          {/* PUBLIC AUTHENTICATION ROUTES */}
          <Route path="/login" element={<StudentLogin />} />
          <Route path="/register" element={<StudentRegister />} />
          <Route path="/teacher-register" element={<TeacherRegister />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* =================================
              PROTECTED STUDENT PORTAL
          ================================= */}
          <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
            <Route path="/student" element={<StudentLayout />}>
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="classes" element={<StudentClasses />} />
              <Route path="reading-library" element={<ReadingLibrary />} />
              <Route path="passage" element={<PassageViewer />} />
              <Route path="comprehension" element={<Comprehension />} />

              <Route path="grammar-lessons" element={<GrammarLessons />} />
              <Route
                path="grammar-lessons/:lessonId"
                element={<GrammarLessonViewer />}
              />

              <Route path="grammar-practice" element={<GrammarPractice />} />
              <Route path="writing-workshop" element={<WritingWorkshop />} />
              <Route path="ai-assistant" element={<AILearningAssistant />} />
              <Route path="progress" element={<MyLearningProgress />} />
              <Route path="vocabulary" element={<VocabularyNotebook />} />
              <Route path="achievements" element={<StudentAchievements />} />
              <Route path="notifications" element={<StudentNotifications />} />
              <Route path="profile" element={<StudentProfile />} />
              <Route path="settings" element={<StudentProfile />} />
              <Route path="activities" element={<StudentActivities />} />
              <Route path="grammar-practice-history" element={<GrammarPracticeHistory />}
/>
            </Route>
          </Route>

          {/* =================================
              PROTECTED TEACHER PORTAL
          ================================= */}
          <Route element={<ProtectedRoute allowedRoles={["teacher"]} />}>
            <Route path="/teacher" element={<TeacherLayout />}>
              <Route path="dashboard" element={<TeacherDashboard />} />
              <Route path="students" element={<StudentManagement />} />
              <Route path="classes" element={<ClassManagement />} />
              <Route path="reading-materials" element={<ReadingMaterials />} />
              <Route path="grammar-lessons" element={<GrammarLessonsManagement />} />
              <Route path="activities" element={<ActivitiesManagement />} />
              <Route path="submissions" element={<StudentSubmissions />} />
              <Route path="reports" element={<ReportsAnalytics />} />
              <Route path="notifications" element={<TeacherNotifications />} />
              <Route path="profile" element={<TeacherProfile />} />
              <Route path="settings" element={<TeacherSettings />} />
              <Route path="grammar-practice"element={<GrammarPracticeManagement />}
/>
            </Route>
          </Route>

          {/* =================================
              PROTECTED ADMIN PORTAL
          ================================= */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="students" element={<AdminStudentManagement />} />
              <Route path="teachers" element={<AdminTeacherManagement />} />
              <Route path="classes" element={<AdminClassManagement />} />
              <Route path="reading-materials" element={<AdminReadingMaterials />} />
              <Route path="grammar-lessons" element={<AdminGrammarLessons />} />
              <Route path="activities" element={<AdminActivities />} />
              <Route path="reports" element={<AdminReportsAnalytics />} />
              <Route path="notifications" element={<AdminNotifications />} />
              <Route path="profile" element={<AdminProfile />} />
              <Route path="settings" element={<AdminSettings />} />
            </Route>
          </Route>

          {/* UNKNOWN ROUTES */}
          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
