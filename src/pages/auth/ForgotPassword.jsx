
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  BookOpen,
  Mail,
  ArrowLeft,
  Send,
  CheckCircle,
  AlertCircle,
  LoaderCircle
} from "lucide-react";

import { resetUserPassword } from "../../firebase/authService";

import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }

    try {
      setLoading(true);

      await resetUserPassword(email.trim());

      setSuccess(
        "If an account exists with this email address, a password reset link has been sent. Please check your inbox and spam folder."
      );

      setEmail("");
    } catch (err) {
      console.error("Password reset error:", err);

      switch (err.code) {
        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;

        case "auth/too-many-requests":
          setError(
            "Too many attempts. Please wait a while before trying again."
          );
          break;

        case "auth/network-request-failed":
          setError(
            "Network error. Please check your internet connection."
          );
          break;

        default:
          setError(
            "Unable to process your request right now. Please try again."
          );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-page">
      <div className="forgot-password-container">

        {/* BRAND */}
        <div className="forgot-password-brand">
          <div className="forgot-password-logo">
            <BookOpen size={28} />
          </div>

          <h1>
            Read<span>Right</span>
          </h1>

          <p>PASSWORD RECOVERY</p>
        </div>

        {/* CARD */}
        <div className="forgot-password-card">

          <div className="forgot-password-icon">
            <Mail size={26} />
          </div>

          <div className="forgot-password-heading">
            <h2>Forgot Your Password?</h2>

            <p>
              Don't worry! Enter the email address associated with
              your ReadRight account and we'll send you instructions
              to reset your password.
            </p>
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="forgot-password-alert error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {success && (
            <div className="forgot-password-alert success" role="status">
              <CheckCircle size={18} />
              <span>{success}</span>
            </div>
          )}

          {/* FORM */}
          <form onSubmit={handleSubmit}>

            <div className="forgot-password-field">
              <label htmlFor="reset-email">
                Email Address
              </label>

              <div className="forgot-password-input">
                <Mail size={18} />

                <input
                  type="email"
                  id="reset-email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                    setSuccess("");
                  }}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="forgot-password-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoaderCircle
                    size={18}
                    className="forgot-password-spinner"
                  />
                  Sending Reset Link...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Send Reset Link
                </>
              )}
            </button>

          </form>

          {/* BACK TO LOGIN */}
          <div className="forgot-password-back">
            <Link to="/login">
              <ArrowLeft size={16} />
              Back to Sign In
            </Link>
          </div>

        </div>

        <p className="forgot-password-footer">
          © 2026 ReadRight. All rights reserved.
        </p>

      </div>
    </div>
  );
}

export default ForgotPassword;
