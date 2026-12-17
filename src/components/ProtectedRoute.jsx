
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ allowedRoles }) {
  const {
    currentUser,
    userProfile,
    loading,
    authError
  } = useAuth();

  const location = useLocation();

  // Wait until Firebase finishes checking authentication.
  if (loading) {
    return (
      <div className="auth-loading">
        <div className="auth-loading-spinner"></div>
        <p>Checking your account...</p>
      </div>
    );
  }

  // If the profile could not be retrieved, deny access.
  if (authError || (currentUser && !userProfile)) {
    return (
      <div className="auth-loading">
        <p>Unable to verify your account. Please sign in again.</p>
        <button onClick={() => window.location.assign("/login")}>
          Return to Login
        </button>
      </div>
    );
  }

  // Redirect users who are not logged in.
  if (!currentUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // Check account status.
  if (userProfile.status !== "active") {
    return <Navigate to="/login" replace />;
  }

  // Check the user's assigned role.
  if (
    allowedRoles &&
    !allowedRoles.includes(userProfile.role)
  ) {
    // Send users to the portal matching their role.
    if (userProfile.role === "student") {
      return <Navigate to="/student/dashboard" replace />;
    }

    if (userProfile.role === "teacher") {
      return <Navigate to="/teacher/dashboard" replace />;
    }

    if (userProfile.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  // Allow access to the requested page.
  return <Outlet />;
}

export default ProtectedRoute;
