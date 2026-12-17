
import { useState } from "react";
import { BookOpen, Eye, EyeOff, GraduationCap, Lock, Mail } from "lucide-react";
import "./Login.css";

function Login() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="login-page">
      <section className="login-brand">
        <div className="brand-content">
          <div className="brand-logo">
            <BookOpen size={32} />
          </div>

          <h1>ReadRight</h1>
          <p className="brand-tagline">
            READ. UNDERSTAND. WRITE. IMPROVE.
          </p>

          <div className="brand-divider"></div>

          <h2>Learning begins with understanding.</h2>
          <p className="brand-description">
            Discover a better way to learn English through reading,
            grammar, writing, and personalized learning support.
          </p>

          <div className="brand-decoration">
            <div className="decoration-circle circle-one"></div>
            <div className="decoration-circle circle-two"></div>
            <GraduationCap size={100} strokeWidth={1} />
          </div>
        </div>

        <p className="brand-footer">
          © 2026 ReadRight. All rights reserved.
        </p>
      </section>

      <section className="login-form-section">
        <div className="login-form-container">
          <div className="mobile-logo">
            <BookOpen size={28} />
            <span>ReadRight</span>
          </div>

          <div className="login-heading">
            <span className="welcome-label">WELCOME BACK</span>
            <h2>Sign in to ReadRight</h2>
            <p>Enter your account details to continue learning.</p>
          </div>

          <form className="login-form" onSubmit={(e) => e.preventDefault()}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <div className="input-wrapper">
                <Mail size={19} />
                <input
                  type="email"
                  id="email"
                  placeholder="Enter your email address"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <Lock size={19} />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-option">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>

              <a href="#" onClick={(e) => e.preventDefault()}>
                Forgot password?
              </a>
            </div>

            <button type="submit" className="login-button">
              Sign In
            </button>
          </form>

          <div className="login-security">
            <Lock size={14} />
            <span>Your account is protected and secure.</span>
          </div>

          <p className="login-footer">
            ReadRight — Making every word count.
          </p>
        </div>
      </section>
    </div>
  );
}

export default Login;
