
import { useRef, useState } from "react";
import {
  User,
  Camera,
  Mail,
  GraduationCap,
  CalendarDays,
  MapPin,
  Phone,
  LockKeyhole,
  Bell,
  BookOpen,
  Moon,
  Sun,
  Globe,
  Save,
  Pencil,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  Settings,
  X,
} from "lucide-react";


import "./StudentDashboard.css";
import "./StudentProfile.css";

function StudentProfile() {
  const [profile, setProfile] = useState({
    firstName: "Alex",
    lastName: "Student",
    email: "alex.student@example.com",
    grade: "Grade 7",
    section: "Section A",
    school: "ReadRight Demo School",
    birthday: "",
    phone: "",
    address: "",
    bio: "I am working on improving my English reading, writing, and communication skills.",
  });

  const [avatar, setAvatar] = useState("");
  const [activeTab, setActiveTab] = useState("profile");
  const [editing, setEditing] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [learningReminders, setLearningReminders] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const fileInputRef = useRef(null);

  const updateProfile = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setSavedMessage("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setSavedMessage("Image must be smaller than 5 MB.");
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    setAvatar(imageUrl);
    setSavedMessage("Profile picture preview updated.");
  };

  const saveProfile = (event) => {
    event.preventDefault();
    setEditing(false);
    setSavedMessage("Profile changes saved in this preview.");
  };

  const savePassword = (event) => {
    event.preventDefault();

    if (passwords.new !== passwords.confirm) {
      setSavedMessage("New password and confirmation do not match.");
      return;
    }

    if (passwords.new.length < 8) {
      setSavedMessage("Password must contain at least 8 characters.");
      return;
    }

    setPasswords({ current: "", new: "", confirm: "" });
    setSavedMessage(
      "Password form validated. Actual password changes require account integration."
    );
  };

  const tabs = [
    { id: "profile", label: "Personal Information", icon: User },
    { id: "account", label: "Account & Security", icon: LockKeyhole },
    { id: "preferences", label: "Learning Preferences", icon: Settings },
  ];

  return (
    <div className="student-page">

        <div className="student-profile-page">
          <div className="student-profile-heading">
            <div>
              <span className="student-profile-eyebrow">
                <User size={14} /> STUDENT ACCOUNT
              </span>
              <h1>My Profile</h1>
              <p>
                Manage your personal information, account security,
                and learning preferences.
              </p>
            </div>
          </div>

          {savedMessage && (
            <div className="profile-message">
              <CheckCircle2 size={16} />
              <span>{savedMessage}</span>
              <button onClick={() => setSavedMessage("")} aria-label="Dismiss">
                <X size={15} />
              </button>
            </div>
          )}

          <div className="student-profile-layout">
            {/* Profile sidebar card */}
            <aside className="profile-overview-card">
              <div className="profile-cover" />

              <div className="profile-avatar-wrapper">
                <div className="profile-avatar">
                  {avatar ? (
                    <img src={avatar} alt="Student profile" />
                  ) : (
                    <span>
                      {profile.firstName.charAt(0)}
                      {profile.lastName.charAt(0)}
                    </span>
                  )}
                </div>

                <button
                  className="profile-camera-button"
                  onClick={() => fileInputRef.current?.click()}
                  title="Change profile picture"
                >
                  <Camera size={15} />
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleAvatarChange}
                />
              </div>

              <div className="profile-overview-details">
                <h2>{profile.firstName} {profile.lastName}</h2>
                <p>{profile.email}</p>

                <span className="profile-student-badge">
                  <GraduationCap size={13} />
                  Student
                </span>

                <div className="profile-overview-divider" />

                <div className="profile-overview-item">
                  <GraduationCap size={16} />
                  <span>{profile.grade} - {profile.section}</span>
                </div>

                <div className="profile-overview-item">
                  <BookOpen size={16} />
                  <span>{profile.school}</span>
                </div>

                <div className="profile-overview-item">
                  <ShieldCheck size={16} />
                  <span>Student Account</span>
                </div>
              </div>

              <div className="profile-overview-note">
                <LockKeyhole size={15} />
                <p>
                  Keep your account information private. Never share
                  your password with anyone.
                </p>
              </div>
            </aside>

            {/* Main settings area */}
            <section className="profile-settings-panel">
              <div className="profile-tabs">
                {tabs.map((tab) => {
                  const Icon = tab.icon;

                  return (
                    <button
                      key={tab.id}
                      className={activeTab === tab.id ? "active" : ""}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setSavedMessage("");
                      }}
                    >
                      <Icon size={16} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {activeTab === "profile" && (
                <form onSubmit={saveProfile}>
                  <div className="profile-section-heading">
                    <div>
                      <h3>Personal Information</h3>
                      <p>
                        Update your basic student information.
                      </p>
                    </div>

                    <button
                      type="button"
                      className="profile-edit-button"
                      onClick={() => setEditing(!editing)}
                    >
                      <Pencil size={14} />
                      {editing ? "Cancel Editing" : "Edit Profile"}
                    </button>
                  </div>

                  <div className="profile-form-grid">
                    <div className="profile-field">
                      <label>First Name</label>
                      <div className="profile-input-wrapper">
                        <User size={16} />
                        <input
                          value={profile.firstName}
                          disabled={!editing}
                          onChange={(e) =>
                            updateProfile("firstName", e.target.value)
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="profile-field">
                      <label>Last Name</label>
                      <div className="profile-input-wrapper">
                        <User size={16} />
                        <input
                          value={profile.lastName}
                          disabled={!editing}
                          onChange={(e) =>
                            updateProfile("lastName", e.target.value)
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="profile-field">
                      <label>Email Address</label>
                      <div className="profile-input-wrapper">
                        <Mail size={16} />
                        <input
                          type="email"
                          value={profile.email}
                          disabled={!editing}
                          onChange={(e) =>
                            updateProfile("email", e.target.value)
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="profile-field">
                      <label>Phone Number</label>
                      <div className="profile-input-wrapper">
                        <Phone size={16} />
                        <input
                          value={profile.phone}
                          disabled={!editing}
                          placeholder="Enter phone number"
                          onChange={(e) =>
                            updateProfile("phone", e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="profile-field">
                      <label>Grade Level</label>
                      <div className="profile-input-wrapper">
                        <GraduationCap size={16} />
                        <select
                          value={profile.grade}
                          disabled={!editing}
                          onChange={(e) =>
                            updateProfile("grade", e.target.value)
                          }
                        >
                          <option>Grade 7</option>
                          <option>Grade 8</option>
                          <option>Grade 9</option>
                          <option>Grade 10</option>
                        </select>
                      </div>
                    </div>

                    <div className="profile-field">
                      <label>Section</label>
                      <div className="profile-input-wrapper">
                        <BookOpen size={16} />
                        <input
                          value={profile.section}
                          disabled={!editing}
                          onChange={(e) =>
                            updateProfile("section", e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="profile-field">
                      <label>Birthday</label>
                      <div className="profile-input-wrapper">
                        <CalendarDays size={16} />
                        <input
                          type="date"
                          value={profile.birthday}
                          disabled={!editing}
                          onChange={(e) =>
                            updateProfile("birthday", e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="profile-field">
                      <label>School</label>
                      <div className="profile-input-wrapper">
                        <GraduationCap size={16} />
                        <input
                          value={profile.school}
                          disabled={!editing}
                          onChange={(e) =>
                            updateProfile("school", e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="profile-field full">
                      <label>Address</label>
                      <div className="profile-input-wrapper">
                        <MapPin size={16} />
                        <input
                          value={profile.address}
                          disabled={!editing}
                          placeholder="Enter your address"
                          onChange={(e) =>
                            updateProfile("address", e.target.value)
                          }
                        />
                      </div>
                    </div>

                    <div className="profile-field full">
                      <label>About Me</label>
                      <textarea
                        rows={4}
                        value={profile.bio}
                        disabled={!editing}
                        onChange={(e) =>
                          updateProfile("bio", e.target.value)
                        }
                      />
                    </div>
                  </div>

                  {editing && (
                    <div className="profile-form-actions">
                      <button type="button" onClick={() => setEditing(false)}>
                        Cancel
                      </button>
                      <button type="submit">
                        <Save size={15} /> Save Changes
                      </button>
                    </div>
                  )}
                </form>
              )}

              {activeTab === "account" && (
                <div className="profile-account-section">
                  <div className="profile-section-heading">
                    <div>
                      <h3>Account & Security</h3>
                      <p>
                        Manage your password and account security information.
                      </p>
                    </div>
                    <ShieldCheck size={22} />
                  </div>

                  <div className="profile-account-info">
                    <div>
                      <Mail size={18} />
                      <div>
                        <strong>Email Address</strong>
                        <span>{profile.email}</span>
                      </div>
                    </div>
                    <span className="profile-account-status">
                      Account Email
                    </span>
                  </div>

                  <form className="profile-password-form" onSubmit={savePassword}>
                    <h4>Change Password</h4>
                    <p>Choose a strong password with at least 8 characters.</p>

                    {[
                      { id: "current", label: "Current Password" },
                      { id: "new", label: "New Password" },
                      { id: "confirm", label: "Confirm New Password" },
                    ].map((field) => (
                      <div className="profile-field" key={field.id}>
                        <label>{field.label}</label>
                        <div className="profile-input-wrapper">
                          <LockKeyhole size={16} />
                          <input
                            type={showPassword ? "text" : "password"}
                            value={passwords[field.id]}
                            onChange={(e) =>
                              setPasswords({
                                ...passwords,
                                [field.id]: e.target.value,
                              })
                            }
                            required
                            minLength={field.id === "current" ? 1 : 8}
                          />
                          <button
                            type="button"
                            className="profile-password-toggle"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff size={16} />
                            ) : (
                              <Eye size={16} />
                            )}
                          </button>
                        </div>
                      </div>
                    ))}

                    <button className="profile-save-button" type="submit">
                      <LockKeyhole size={15} /> Update Password
                    </button>
                  </form>

                  <div className="profile-security-note">
                    <ShieldCheck size={18} />
                    <p>
                      Password changes will require Firebase Authentication
                      integration before they can take effect.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "preferences" && (
                <div className="profile-preferences-section">
                  <div className="profile-section-heading">
                    <div>
                      <h3>Learning Preferences</h3>
                      <p>
                        Customize how ReadRight supports your learning.
                      </p>
                    </div>
                    <Settings size={22} />
                  </div>

                  <div className="profile-preference-group">
                    <h4>Notifications</h4>

                    <div className="profile-preference-item">
                      <div className="profile-preference-icon blue">
                        <Bell size={19} />
                      </div>
                      <div>
                        <strong>Email Notifications</strong>
                        <p>Receive important updates about your activities.</p>
                      </div>
                      <button
                        type="button"
                        className={`profile-toggle ${
                          emailNotifications ? "on" : ""
                        }`}
                        onClick={() =>
                          setEmailNotifications(!emailNotifications)
                        }
                        aria-label="Toggle email notifications"
                        aria-pressed={emailNotifications}
                      >
                        <span />
                      </button>
                    </div>

                    <div className="profile-preference-item">
                      <div className="profile-preference-icon orange">
                        <CalendarDays size={19} />
                      </div>
                      <div>
                        <strong>Learning Reminders</strong>
                        <p>Get reminders to continue your learning activities.</p>
                      </div>
                      <button
                        type="button"
                        className={`profile-toggle ${
                          learningReminders ? "on" : ""
                        }`}
                        onClick={() =>
                          setLearningReminders(!learningReminders)
                        }
                        aria-label="Toggle learning reminders"
                        aria-pressed={learningReminders}
                      >
                        <span />
                      </button>
                    </div>
                  </div>

                  <div className="profile-preference-group">
                    <h4>Appearance</h4>

                    <div className="profile-preference-item">
                      <div className="profile-preference-icon purple">
                        {darkMode ? <Moon size={19} /> : <Sun size={19} />}
                      </div>
                      <div>
                        <strong>Dark Mode</strong>
                        <p>Choose your preferred display appearance.</p>
                      </div>
                      <button
                        type="button"
                        className={`profile-toggle ${darkMode ? "on" : ""}`}
                        onClick={() => setDarkMode(!darkMode)}
                        aria-label="Toggle dark mode"
                        aria-pressed={darkMode}
                      >
                        <span />
                      </button>
                    </div>
                  </div>

                  <div className="profile-preference-group">
                    <h4>Learning Information</h4>

                    <div className="profile-preference-item">
                      <div className="profile-preference-icon teal">
                        <Globe size={19} />
                      </div>
                      <div>
                        <strong>Learning Language</strong>
                        <p>English learning content and activities.</p>
                      </div>
                      <span className="profile-language-label">English</span>
                    </div>
                  </div>

                  <div className="profile-preferences-note">
                    <CheckCircle2 size={16} />
                    <span>
                      Your preference selections are currently stored
                      only in this page's temporary state.
                    </span>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
    </div>
  );
}

export default StudentProfile;
