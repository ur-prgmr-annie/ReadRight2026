
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  BookOpen,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  AlertCircle,
  LoaderCircle,
  GraduationCap,
  ShieldCheck,
  Users
} from "lucide-react";

import { authenticateUser } from "../../firebase/authService";
import "./StudentLogin.css";

function StudentLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const result = await authenticateUser(
        formData.email,
        formData.password
      );

      const roleRoutes = {
        student: "/student/dashboard",
        teacher: "/teacher/dashboard",
        admin: "/admin/dashboard"
      };

      const destination = roleRoutes[result.role];

      if (!destination) {
        setError("Your account role is not recognized.");
        return;
      }

      navigate(destination, { replace: true });

    } catch (err) {
      console.error("Login failed:", err);

      switch (err.code) {
        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;

        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
          setError("Incorrect email or password.");
          break;

        case "auth/too-many-requests":
          setError("Too many login attempts. Please try again later.");
          break;

        case "auth/network-request-failed":
          setError("Network error. Please check your internet connection.");
          break;

        case "auth/account-pending":
        case "auth/account-rejected":
        case "auth/account-suspended":
          setError(err.message);
          break;

        default:
          setError(
            err.message || "Unable to log in. Please try again."
          );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="student-login-page">
      <div className="student-login-container">

        {/* BRAND */}
        <div className="student-login-brand">
          <div className="student-login-logo">
            <BookOpen size={29} />
          </div>

          <h1>
            Read<span>Right</span>
          </h1>

          <p>Read, Learn, and Grow</p>
        </div>

        {/* LOGIN CARD */}
        <div className="student-login-card">

          <div className="student-login-heading">
            <div className="student-login-heading-icon">
              <LogIn size={24} />
            </div>

            <h2>Welcome Back!</h2>

            <p>
              Sign in to your ReadRight account and
              continue your learning journey.
            </p>
          </div>

          {/* ACCOUNT TYPES */}
          <div className="login-account-types">
            <div>
              <GraduationCap size={17} />
              <span>Student</span>
            </div>

            <div>
              <Users size={17} />
              <span>Teacher</span>
            </div>

            <div>
              <ShieldCheck size={17} />
              <span>Admin</span>
            </div>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="student-login-alert" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          <form onSubmit={handleSubmit}>

            <div className="student-login-field">
              <label htmlFor="email">Email Address</label>

              <div className="student-login-input">
                <Mail size={17} />

                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="student-login-field">
              <div className="student-login-password-label">
                <label htmlFor="password">Password</label>

                <Link to="/forgot-password">
                  Forgot Password?
                </Link>
              </div>

              <div className="student-login-input">
                <Lock size={17} />

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="student-login-eye"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* SIGN IN BUTTON */}
            <button
              type="submit"
              className="student-login-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={17}
                    className="student-login-spinner"
                  />
                  Signing In...
                </>
              ) : (
                <>
                  <LogIn size={17} />
                  Sign In
                </>
              )}
            </button>

          </form>

          {/* REGISTRATION OPTIONS */}
          <div className="student-login-register">
            <p>Don't have an account yet?</p>

            <div className="login-register-links">
              <Link to="/register">
                Register as Student
              </Link>

              <span>or</span>

              <Link to="/teacher-register">
                Register as Teacher
              </Link>
            </div>
          </div>

          {/* TEACHER APPROVAL NOTE */}
          <div className="login-teacher-note">
            <Users size={16} />

            <p>
              Teacher accounts require administrator approval
              before access to the Teacher Portal.
            </p>
          </div>

        </div>

        {/* FOOTER */}
        <p className="student-login-footer">
          © 2026 ReadRight. All rights reserved.
        </p>

      </div>
    </div>
  );
}

export default StudentLogin;
