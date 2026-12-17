
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  GraduationCap,
  UserPlus,
  AlertCircle,
  CheckCircle
} from "lucide-react";

import { registerStudent } from "../../firebase/authService";
import "./StudentRegister.css";

export default function StudentRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    gradeLevel: "",
    section: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.email.trim() ||
      !formData.password ||
      !formData.gradeLevel
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await registerStudent({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        gradeLevel: formData.gradeLevel,
        section: formData.section
      });

      setSuccess("Your student account has been created successfully.");

      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
        gradeLevel: "",
        section: ""
      });

      // Registration automatically signs the student in.
      // The authentication guard and role-based routing
      // will be implemented in the upcoming steps.
      setTimeout(() => {
        navigate("/student/dashboard");
      }, 1200);

    } catch (err) {
      console.error("Registration error:", err);

      const errorMessages = {
        "auth/email-already-in-use":
          "This email address is already registered.",
        "auth/invalid-email":
          "Please enter a valid email address.",
        "auth/weak-password":
          "Your password is too weak. Use at least 8 characters.",
        "auth/network-request-failed":
          "Network error. Please check your internet connection.",
        "auth/too-many-requests":
          "Too many attempts. Please try again later.",
        "permission-denied":
          "Your account profile could not be saved because of a database permission issue."
      };

      setError(
        errorMessages[err.code] ||
        err.message ||
        "Registration failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="student-register-page">
      <div className="student-register-container">

        <div className="student-register-brand">
          <div className="student-register-logo">
            <BookOpen size={29} />
          </div>

          <h1>Read<span>Right</span></h1>
          <p>Learn. Read. Grow.</p>
        </div>

        <div className="student-register-card">
          <div className="student-register-heading">
            <div className="student-register-heading-icon">
              <GraduationCap size={25} />
            </div>

            <h2>Create Your Student Account</h2>
            <p>
              Join ReadRight and start improving your English
              reading and grammar skills.
            </p>
          </div>

          {error && (
            <div className="student-register-alert error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="student-register-alert success">
              <CheckCircle size={18} />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="student-register-form-grid">
              <div className="student-register-field">
                <label htmlFor="firstName">First Name *</label>
                <div className="student-register-input">
                  <UserRound size={17} />
                  <input
                    id="firstName"
                    type="text"
                    name="firstName"
                    placeholder="Enter first name"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="student-register-field">
                <label htmlFor="lastName">Last Name *</label>
                <div className="student-register-input">
                  <UserRound size={17} />
                  <input
                    id="lastName"
                    type="text"
                    name="lastName"
                    placeholder="Enter last name"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="student-register-field">
              <label htmlFor="email">Email Address *</label>
              <div className="student-register-input">
                <Mail size={17} />
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="student-register-form-grid">
              <div className="student-register-field">
                <label htmlFor="gradeLevel">Grade Level *</label>
                <div className="student-register-input">
                  <GraduationCap size={17} />
                  <select
                    id="gradeLevel"
                    name="gradeLevel"
                    value={formData.gradeLevel}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Grade</option>
                    <option value="Grade 7">Grade 7</option>
                    <option value="Grade 8">Grade 8</option>
                    <option value="Grade 9">Grade 9</option>
                    <option value="Grade 10">Grade 10</option>
                  </select>
                </div>
              </div>

              <div className="student-register-field">
                <label htmlFor="section">Section</label>
                <div className="student-register-input">
                  <UserRound size={17} />
                  <input
                    id="section"
                    type="text"
                    name="section"
                    placeholder="Enter section"
                    value={formData.section}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            <div className="student-register-field">
              <label htmlFor="password">Password *</label>
              <div className="student-register-input">
                <LockKeyhole size={17} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  className="student-register-eye"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              <small>Use at least 8 characters.</small>
            </div>

            <div className="student-register-field">
              <label htmlFor="confirmPassword">Confirm Password *</label>
              <div className="student-register-input">
                <LockKeyhole size={17} />
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="student-register-eye"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="student-register-submit"
              disabled={loading}
            >
              {loading ? (
                "Creating Account..."
              ) : (
                <>
                  <UserPlus size={18} />
                  Create Student Account
                </>
              )}
            </button>
          </form>

          <div className="student-register-login">
            Already have an account?
            <Link to="/login">Sign in</Link>
          </div>
        </div>

        <p className="student-register-footer">
          © 2026 ReadRight. All rights reserved.
        </p>

      </div>
    </div>
  );
}
