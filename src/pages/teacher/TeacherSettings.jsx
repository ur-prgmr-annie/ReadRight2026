
import { useState } from "react";
import "./TeacherSettings.css";

function TeacherSettings() {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    submissionAlerts: true,
    studentProgressAlerts: true,
    announcementAlerts: false,
    weeklySummary: true,
    soundNotifications: false,
    compactMode: false,
    showProfile: true,
    twoFactorAuth: false,
  });

  const [language, setLanguage] = useState("English");
  const [theme, setTheme] = useState("Light");
  const [savedMessage, setSavedMessage] = useState("");

  const handleToggle = (name) => {
    setSettings((previous) => ({
      ...previous,
      [name]: !previous[name],
    }));
  };

  const handleSave = () => {
    setSavedMessage("Your settings have been saved successfully.");

    setTimeout(() => {
      setSavedMessage("");
    }, 3000);
  };

  const handleReset = () => {
    setSettings({
      emailNotifications: true,
      submissionAlerts: true,
      studentProgressAlerts: true,
      announcementAlerts: false,
      weeklySummary: true,
      soundNotifications: false,
      compactMode: false,
      showProfile: true,
      twoFactorAuth: false,
    });

    setLanguage("English");
    setTheme("Light");
    setSavedMessage("");
  };

  const renderToggle = (name, title, description) => (
    <div className="teacher-setting-row" key={name}>
      <div className="teacher-setting-description">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>

      <button
        type="button"
        className={`teacher-setting-toggle ${
          settings[name] ? "enabled" : ""
        }`}
        onClick={() => handleToggle(name)}
        role="switch"
        aria-checked={settings[name]}
        aria-label={title}
      >
        <span />
      </button>
    </div>
  );

  return (
    <div className="teacher-settings-page">
      {/* PAGE HEADER */}
      <div className="teacher-settings-header">
        <div>
          <span className="teacher-settings-label">
            TEACHER PORTAL
          </span>
          <h1>Settings</h1>
          <p>
            Customize your account preferences and ReadRight experience.
          </p>
        </div>
      </div>

      {savedMessage && (
        <div className="teacher-settings-success">
          ✓ {savedMessage}
        </div>
      )}

      <div className="teacher-settings-layout">
        {/* NOTIFICATION SETTINGS */}
        <section className="teacher-settings-card">
          <div className="teacher-settings-card-heading">
            <div className="teacher-settings-heading-icon blue">
              🔔
            </div>
            <div>
              <h2>Notification Preferences</h2>
              <p>Choose which updates you want to receive.</p>
            </div>
          </div>

          <div className="teacher-settings-options">
            {renderToggle(
              "emailNotifications",
              "Email Notifications",
              "Receive important notifications through your email."
            )}

            {renderToggle(
              "submissionAlerts",
              "Student Submission Alerts",
              "Get notified when students submit their activities."
            )}

            {renderToggle(
              "studentProgressAlerts",
              "Student Progress Updates",
              "Receive updates about student learning progress."
            )}

            {renderToggle(
              "announcementAlerts",
              "School Announcements",
              "Receive school-wide announcements and updates."
            )}

            {renderToggle(
              "weeklySummary",
              "Weekly Performance Summary",
              "Receive a weekly overview of student performance."
            )}

            {renderToggle(
              "soundNotifications",
              "Sound Notifications",
              "Play a sound when a new notification arrives."
            )}
          </div>
        </section>

        {/* DISPLAY SETTINGS */}
        <section className="teacher-settings-card">
          <div className="teacher-settings-card-heading">
            <div className="teacher-settings-heading-icon orange">
              ⚙
            </div>
            <div>
              <h2>Display Preferences</h2>
              <p>Adjust how ReadRight appears on your device.</p>
            </div>
          </div>

          <div className="teacher-settings-options">
            <div className="teacher-setting-row">
              <div className="teacher-setting-description">
                <h3>Appearance</h3>
                <p>Select your preferred display theme.</p>
              </div>

              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="teacher-settings-select"
              >
                <option>Light</option>
                <option>Dark</option>
                <option>System Default</option>
              </select>
            </div>

            <div className="teacher-setting-row">
              <div className="teacher-setting-description">
                <h3>Language</h3>
                <p>Choose the language used in the interface.</p>
              </div>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="teacher-settings-select"
              >
                <option>English</option>
                <option>Filipino</option>
              </select>
            </div>

            {renderToggle(
              "compactMode",
              "Compact Layout",
              "Use a more compact layout to display more content."
            )}

            {renderToggle(
              "showProfile",
              "Show Profile Information",
              "Display your profile information in the teacher portal."
            )}
          </div>
        </section>

        {/* SECURITY SETTINGS */}
        <section className="teacher-settings-card">
          <div className="teacher-settings-card-heading">
            <div className="teacher-settings-heading-icon teal">
              🔒
            </div>
            <div>
              <h2>Security & Privacy</h2>
              <p>Manage your account security preferences.</p>
            </div>
          </div>

          <div className="teacher-settings-options">
            {renderToggle(
              "twoFactorAuth",
              "Two-Factor Authentication",
              "Add an additional verification step when signing in."
            )}

            <div className="teacher-security-info">
              <div>
                <span>Account Role</span>
                <strong>Teacher</strong>
              </div>

              <div>
                <span>Account Status</span>
                <strong className="teacher-security-active">
                  Active
                </strong>
              </div>

              <div>
                <span>Account Access</span>
                <strong>Teacher Portal</strong>
              </div>
            </div>

            <div className="teacher-password-section">
              <div>
                <h3>Password</h3>
                <p>
                  Password management will be available when authentication
                  is connected.
                </p>
              </div>

              <button
                type="button"
                className="teacher-password-btn"
                disabled
              >
                Change Password
              </button>
            </div>
          </div>
        </section>

        {/* ACCOUNT ACTIONS */}
        <section className="teacher-settings-card teacher-settings-account">
          <div className="teacher-settings-card-heading">
            <div className="teacher-settings-heading-icon purple">
              👤
            </div>
            <div>
              <h2>Account Preferences</h2>
              <p>Manage your teacher account preferences.</p>
            </div>
          </div>

          <div className="teacher-account-preference">
            <div>
              <h3>Reset Settings</h3>
              <p>
                Restore all preferences to their default values.
              </p>
            </div>

            <button
              type="button"
              className="teacher-reset-btn"
              onClick={handleReset}
            >
              Reset to Default
            </button>
          </div>
        </section>
      </div>

      {/* SAVE ACTIONS */}
      <div className="teacher-settings-actions">
        <button
          type="button"
          className="teacher-settings-reset-all"
          onClick={handleReset}
        >
          Reset Changes
        </button>

        <button
          type="button"
          className="teacher-settings-save"
          onClick={handleSave}
        >
          ✓ Save Settings
        </button>
      </div>
    </div>
  );
}

export default TeacherSettings;
