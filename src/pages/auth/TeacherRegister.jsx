
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  BookOpen,
  UserRound,
  Mail,
  School,
  BriefcaseBusiness,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  AlertCircle,
  CheckCircle,
  LoaderCircle
} from "lucide-react";

import { registerTeacher } from "../../firebase/authService";
import "./TeacherRegister.css";

function TeacherRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    schoolName: "",
    position: "",
    password: "",
    confirmPassword: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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
    setSuccess("");

    const {
      firstName,
      lastName,
      email,
      schoolName,
      position,
      password,
      confirmPassword
    } = formData;

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !schoolName.trim() ||
      !position ||
      !password ||
      !confirmPassword
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await registerTeacher({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        schoolName: schoolName.trim(),
        position,
        password
      });

      setSuccess(
        "Your teacher registration has been submitted successfully. Please wait for administrator approval."
      );

      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        schoolName: "",
        position: "",
        password: "",
        confirmPassword: ""
      });

      // Return to login after displaying the confirmation.
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 3000);

    } catch (err) {
      console.error("Teacher registration error:", err);

      switch (err.code) {
        case "auth/email-already-in-use":
          setError("This email address is already registered.");
          break;

        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;

        case "auth/weak-password":
          setError("Please choose a stronger password.");
          break;

        case "auth/network-request-failed":
          setError("Network error. Please check your connection.");
          break;

        default:
          setError(
            err.message || "Unable to submit your registration."
          );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="teacher-register-page">
      <div className="teacher-register-container">

        {/* BRAND */}
        <div className="teacher-register-brand">
          <div className="teacher-register-logo">
            <BookOpen size={28} />
          </div>

          <h1>
            Read<span>Right</span>
          </h1>

          <p>TEACHER REGISTRATION</p>
        </div>

        {/* REGISTRATION CARD */}
        <div className="teacher-register-card">

          <div className="teacher-register-heading">
            <div className="teacher-register-heading-icon">
              <UserPlus size={24} />
            </div>

            <h2>Teacher Registration</h2>

            <p>
              Create your teacher account and submit your
              application for administrator approval.
            </p>
          </div>

          {/* APPROVAL NOTICE */}
          <div className="teacher-register-notice">
            <AlertCircle size={18} />

            <div>
              <strong>Administrator Approval Required</strong>
              <p>
                Your account will remain pending until an
                administrator reviews and approves your application.
              </p>
            </div>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="teacher-register-alert error" role="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {success && (
            <div className="teacher-register-alert success" role="status">
              <CheckCircle size={17} />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>

            {/* PERSONAL INFORMATION */}
            <div className="teacher-register-section-title">
              Personal Information
            </div>

            <div className="teacher-register-grid">

              <div className="teacher-register-field">
                <label htmlFor="firstName">First Name *</label>

                <div className="teacher-register-input">
                  <UserRound size={17} />

                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    placeholder="Enter first name"
                    value={formData.firstName}
                    onChange={handleChange}
                    autoComplete="given-name"
                    required
                  />
                </div>
              </div>

              <div className="teacher-register-field">
                <label htmlFor="lastName">Last Name *</label>

                <div className="teacher-register-input">
                  <UserRound size={17} />

                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    placeholder="Enter last name"
                    value={formData.lastName}
                    onChange={handleChange}
                    autoComplete="family-name"
                    required
                  />
                </div>
              </div>

            </div>

            {/* PROFESSIONAL INFORMATION */}
            <div className="teacher-register-section-title">
              Professional Information
            </div>

            <div className="teacher-register-field">
              <label htmlFor="email">Email Address *</label>

              <div className="teacher-register-input">
                <Mail size={17} />

                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="teacher-register-field">
              <label htmlFor="schoolName">School Name *</label>

              <div className="teacher-register-input">
                <School size={17} />

                <input
                  type="text"
                  id="schoolName"
                  name="schoolName"
                  placeholder="Enter your school name"
                  value={formData.schoolName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="teacher-register-field">
              <label htmlFor="position">Teaching Position *</label>

              <div className="teacher-register-input">
                <BriefcaseBusiness size={17} />

                <select
                  id="position"
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select your position</option>
                  <option value="Teacher I">Teacher I</option>
                  <option value="Teacher II">Teacher II</option>
                  <option value="Teacher III">Teacher III</option>
                  <option value="Master Teacher I">Master Teacher I</option>
                  <option value="Master Teacher II">Master Teacher II</option>
                  <option value="School Head">School Head</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* SECURITY INFORMATION */}
            <div className="teacher-register-section-title">
              Account Security
            </div>

            <div className="teacher-register-field">
              <label htmlFor="password">Password *</label>

              <div className="teacher-register-input">
                <Lock size={17} />

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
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
                  className="teacher-register-eye"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              <small>Use at least 8 characters.</small>
            </div>

            <div className="teacher-register-field">
              <label htmlFor="confirmPassword">Confirm Password *</label>

              <div className="teacher-register-input">
                <Lock size={17} />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="teacher-register-eye"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              className="teacher-register-submit"
              disabled={loading || !!success}
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="teacher-register-spinner"
                  />
                  Submitting Application...
                </>
              ) : (
                <>
                  <UserPlus size={18} />
                  Submit Registration
                </>
              )}
            </button>

          </form>

          <div className="teacher-register-login">
            Already have an account?
            <Link to="/login">Sign In</Link>
          </div>

        </div>

        <p className="teacher-register-footer">
          © 2026 ReadRight. All rights reserved.
        </p>

      </div>
    </div>
  );
}

export default TeacherRegister;
