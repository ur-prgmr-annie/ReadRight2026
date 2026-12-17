
import { useState } from "react";
import {
  Settings,
  Bell,
  ShieldCheck,
  BookOpen,
  Users,
  Save,
  RotateCcw,
  Globe,
  LockKeyhole,
  Database,
  Mail,
  Palette,
  CheckCircle
} from "lucide-react";
import "./AdminSettings.css";

const initialSettings = {
  platformName: "ReadRight",
  schoolName: "ReadRight Learning Platform",
  academicYear: "2026-2027",
  defaultGrade: "Grade 7",
  language: "English",
  emailNotifications: true,
  newUserAlerts: true,
  activityAlerts: true,
  systemAlerts: true,
  maintenanceMode: false,
  studentRegistration: true,
  teacherRegistration: false,
  requireApproval: true,
  strongPasswords: true,
  sessionTimeout: "30",
  maxLoginAttempts: "5",
  allowAI: true,
  allowStudentDownloads: true,
  allowOfflineReading: true
};

export default function AdminSettings() {
  const [settings, setSettings] = useState(initialSettings);
  const [message, setMessage] = useState("");

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setSettings((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));

    setMessage("");
  };

  const handleSave = (event) => {
    event.preventDefault();
    setMessage("Settings saved in this session. Firebase integration is still pending.");
  };

  const handleReset = () => {
    setSettings(initialSettings);
    setMessage("Settings have been restored to their default values.");
  };

  const SettingToggle = ({ name, title, description }) => (
    <div className="admin-setting-toggle-row">
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>

      <label className="admin-setting-switch">
        <input
          type="checkbox"
          name={name}
          checked={settings[name]}
          onChange={handleChange}
        />
        <span className="admin-setting-slider" />
      </label>
    </div>
  );

  return (
    <div className="admin-settings-page">
      <div className="admin-settings-header">
        <div>
          <div className="admin-settings-breadcrumb">
            Administration / Settings
          </div>
          <h1>System Settings</h1>
          <p>Manage ReadRight platform preferences and configurations.</p>
        </div>

        <button
          type="button"
          className="admin-settings-reset-btn"
          onClick={handleReset}
        >
          <RotateCcw size={16} />
          Reset Defaults
        </button>
      </div>

      {message && (
        <div className="admin-settings-message">
          <CheckCircle size={18} />
          <span>{message}</span>
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="admin-settings-layout">
          <div className="admin-settings-main">

            {/* GENERAL SETTINGS */}
            <section className="admin-settings-card">
              <div className="admin-settings-card-heading">
                <div className="admin-settings-heading-icon blue">
                  <Settings size={20} />
                </div>
                <div>
                  <h2>General Settings</h2>
                  <p>Configure the basic information of the platform.</p>
                </div>
              </div>

              <div className="admin-settings-form-grid">
                <div className="admin-settings-field">
                  <label>Platform Name</label>
                  <input
                    type="text"
                    name="platformName"
                    value={settings.platformName}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="admin-settings-field">
                  <label>School / Organization Name</label>
                  <input
                    type="text"
                    name="schoolName"
                    value={settings.schoolName}
                    onChange={handleChange}
                  />
                </div>

                <div className="admin-settings-field">
                  <label>Academic Year</label>
                  <select
                    name="academicYear"
                    value={settings.academicYear}
                    onChange={handleChange}
                  >
                    <option value="2025-2026">2025-2026</option>
                    <option value="2026-2027">2026-2027</option>
                    <option value="2027-2028">2027-2028</option>
                  </select>
                </div>

                <div className="admin-settings-field">
                  <label>Default Grade Level</label>
                  <select
                    name="defaultGrade"
                    value={settings.defaultGrade}
                    onChange={handleChange}
                  >
                    <option value="Grade 7">Grade 7</option>
                    <option value="Grade 8">Grade 8</option>
                    <option value="Grade 9">Grade 9</option>
                    <option value="Grade 10">Grade 10</option>
                  </select>
                </div>

                <div className="admin-settings-field">
                  <label>Platform Language</label>
                  <select
                    name="language"
                    value={settings.language}
                    onChange={handleChange}
                  >
                    <option value="English">English</option>
                    <option value="Filipino">Filipino</option>
                  </select>
                </div>
              </div>
            </section>

            {/* NOTIFICATION SETTINGS */}
            <section className="admin-settings-card">
              <div className="admin-settings-card-heading">
                <div className="admin-settings-heading-icon orange">
                  <Bell size={20} />
                </div>
                <div>
                  <h2>Notification Preferences</h2>
                  <p>Control which system notifications are enabled.</p>
                </div>
              </div>

              <div className="admin-settings-toggle-list">
                <SettingToggle
                  name="emailNotifications"
                  title="Email Notifications"
                  description="Enable system notification emails."
                />

                <SettingToggle
                  name="newUserAlerts"
                  title="New User Alerts"
                  description="Receive alerts when new accounts are registered."
                />

                <SettingToggle
                  name="activityAlerts"
                  title="Activity Notifications"
                  description="Receive updates about newly created activities."
                />

                <SettingToggle
                  name="systemAlerts"
                  title="System Alerts"
                  description="Receive important system and maintenance alerts."
                />
              </div>
            </section>

            {/* USER MANAGEMENT SETTINGS */}
            <section className="admin-settings-card">
              <div className="admin-settings-card-heading">
                <div className="admin-settings-heading-icon green">
                  <Users size={20} />
                </div>
                <div>
                  <h2>User Management Settings</h2>
                  <p>Manage registration and account approval preferences.</p>
                </div>
              </div>

              <div className="admin-settings-toggle-list">
                <SettingToggle
                  name="studentRegistration"
                  title="Student Registration"
                  description="Allow new student accounts to be registered."
                />

                <SettingToggle
                  name="teacherRegistration"
                  title="Teacher Registration"
                  description="Allow teacher account registration."
                />

                <SettingToggle
                  name="requireApproval"
                  title="Require Account Approval"
                  description="Require administrator approval for new accounts."
                />
              </div>
            </section>

            {/* SECURITY SETTINGS */}
            <section className="admin-settings-card">
              <div className="admin-settings-card-heading">
                <div className="admin-settings-heading-icon purple">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h2>Security Settings</h2>
                  <p>Configure basic account security preferences.</p>
                </div>
              </div>

              <div className="admin-settings-toggle-list">
                <SettingToggle
                  name="strongPasswords"
                  title="Strong Password Requirement"
                  description="Require users to create stronger passwords."
                />
              </div>

              <div className="admin-settings-form-grid security-fields">
                <div className="admin-settings-field">
                  <label>Session Timeout (Minutes)</label>
                  <select
                    name="sessionTimeout"
                    value={settings.sessionTimeout}
                    onChange={handleChange}
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">60 minutes</option>
                    <option value="120">120 minutes</option>
                  </select>
                </div>

                <div className="admin-settings-field">
                  <label>Maximum Login Attempts</label>
                  <select
                    name="maxLoginAttempts"
                    value={settings.maxLoginAttempts}
                    onChange={handleChange}
                  >
                    <option value="3">3 attempts</option>
                    <option value="5">5 attempts</option>
                    <option value="10">10 attempts</option>
                  </select>
                </div>
              </div>
            </section>

            {/* LEARNING SETTINGS */}
            <section className="admin-settings-card">
              <div className="admin-settings-card-heading">
                <div className="admin-settings-heading-icon teal">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h2>Learning Platform Settings</h2>
                  <p>Manage student learning tools and content access.</p>
                </div>
              </div>

              <div className="admin-settings-toggle-list">
                <SettingToggle
                  name="allowAI"
                  title="AI Learning Assistant"
                  description="Enable the AI-powered learning assistant."
                />

                <SettingToggle
                  name="allowStudentDownloads"
                  title="Student Downloads"
                  description="Allow students to download available learning materials."
                />

                <SettingToggle
                  name="allowOfflineReading"
                  title="Offline Reading"
                  description="Allow supported reading materials to be accessed offline."
                />
              </div>
            </section>

            {/* SYSTEM MAINTENANCE */}
            <section className="admin-settings-card">
              <div className="admin-settings-card-heading">
                <div className="admin-settings-heading-icon red">
                  <Database size={20} />
                </div>
                <div>
                  <h2>System Maintenance</h2>
                  <p>Manage the platform's maintenance availability.</p>
                </div>
              </div>

              <SettingToggle
                name="maintenanceMode"
                title="Maintenance Mode"
                description="Temporarily restrict regular platform access during maintenance."
              />

              <div className="admin-settings-warning">
                <LockKeyhole size={17} />
                <p>
                  Maintenance mode is currently a demonstration setting.
                  Actual access restrictions must be enforced by the backend.
                </p>
              </div>
            </section>
          </div>

          {/* SETTINGS SIDE PANEL */}
          <aside className="admin-settings-sidebar">
            <div className="admin-settings-summary-card">
              <div className="admin-settings-summary-icon">
                <Settings size={25} />
              </div>
              <h3>Platform Configuration</h3>
              <p>
                Manage the preferences and learning environment of ReadRight.
              </p>

              <div className="admin-settings-summary-item">
                <Globe size={17} />
                <span>{settings.language}</span>
              </div>

              <div className="admin-settings-summary-item">
                <Palette size={17} />
                <span>Light Theme</span>
              </div>

              <div className="admin-settings-summary-item">
                <Mail size={17} />
                <span>
                  {settings.emailNotifications ? "Email Alerts On" : "Email Alerts Off"}
                </span>
              </div>
            </div>

            <div className="admin-settings-info-card">
              <ShieldCheck size={21} />
              <h3>Administrator Notice</h3>
              <p>
                Changes made on this page are currently temporary. Connect
                the settings to Firebase and secure backend rules before
                applying them to actual user accounts.
              </p>
            </div>
          </aside>
        </div>

        <div className="admin-settings-footer">
          <p>Review your settings before saving your changes.</p>

          <button
            type="submit"
            className="admin-settings-save-btn"
          >
            <Save size={17} />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
