
import { useEffect, useRef, useState } from "react";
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

import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from "firebase/auth";

import { useAuth } from "../../context/AuthContext";
import { updateUserProfile } from "../../firebase/userService";
import { getStudentClasses } from "../../firebase/classService";
import { auth } from "../../firebase/firebase";
import { apiFetch } from "../../apiClient";

import "./StudentDashboard.css";
import "./StudentProfile.css";

function StudentProfile() {
  const { currentUser, userProfile } = useAuth();

  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    gradeLevel: "",
    section: "",
    schoolName: "",
    birthday: "",
    phone: "",
    address: "",
    bio: "",
  });

  const [avatar, setAvatar] = useState("");
  const [enrolledClasses, setEnrolledClasses] = useState([]);
  const [activeTab, setActiveTab] = useState("profile");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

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

  // ========================================
  // LOAD AUTHENTICATED STUDENT PROFILE
  // ========================================
  useEffect(() => {
    if (!userProfile || !currentUser) return;

    setProfile({
      firstName: userProfile.firstName || "",
      lastName: userProfile.lastName || "",
      email: currentUser.email || userProfile.email || "",
      gradeLevel: userProfile.gradeLevel || "",
      section: userProfile.section || "",
      schoolName: userProfile.schoolName || "",
      birthday: userProfile.birthday || "",
      phone: userProfile.phone || "",
      address: userProfile.address || "",
      bio: userProfile.bio || "",
    });

    setAvatar(userProfile.profilePicture || "");
  }, [userProfile, currentUser]);

  useEffect(() => {
    let active = true;

    if (!currentUser?.uid) {
      setEnrolledClasses([]);
      return () => {
        active = false;
      };
    }

    getStudentClasses(currentUser.uid)
      .then((classes) => {
        if (active) {
          setEnrolledClasses(classes);
        }
      })
      .catch((error) => {
        console.error("Unable to load enrolled class details:", error);
        if (active) {
          setEnrolledClasses([]);
        }
      });

    return () => {
      active = false;
    };
  }, [currentUser?.uid]);

  const primaryClass = enrolledClasses[0];
  const classPlacement = enrolledClasses.length
    ? enrolledClasses
        .map((classItem) =>
          [classItem.gradeLevel, classItem.section]
            .filter(Boolean)
            .join(" - ")
        )
        .filter(Boolean)
        .join(", ")
    : "No active class assigned";

  // ========================================
  // MESSAGE HANDLER
  // ========================================
  const showMessage = (message, type = "success") => {
    setSavedMessage(message);
    setMessageType(type);
  };

  // ========================================
  // UPDATE FORM VALUES
  // ========================================
  const updateProfile = (field, value) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ========================================
  // SAVE PROFILE TO FIRESTORE
  // ========================================
  const saveProfile = async (event) => {
    event.preventDefault();

    if (!currentUser?.uid) {
      showMessage("Please log in again to update your profile.", "error");
      return;
    }

    try {
      setSaving(true);
      setSavedMessage("");

      const profileData = {
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        phone: profile.phone.trim(),
        birthday: profile.birthday,
        address: profile.address.trim(),
        bio: profile.bio.trim(),
      };

      if (!profileData.firstName || !profileData.lastName) {
        showMessage("First name and last name are required.", "error");
        return;
      }

      await updateUserProfile(currentUser.uid, profileData);

      setEditing(false);
      showMessage("Your profile has been successfully updated.");
    } catch (error) {
      console.error("Error saving student profile:", error);
      showMessage(
        error.message || "Unable to save your profile. Please try again.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // CANCEL PROFILE EDITING
  // ========================================
  const cancelEditing = () => {
    if (userProfile && currentUser) {
      setProfile({
        firstName: userProfile.firstName || "",
        lastName: userProfile.lastName || "",
        email: currentUser.email || userProfile.email || "",
        gradeLevel: userProfile.gradeLevel || "",
        section: userProfile.section || "",
        schoolName: userProfile.schoolName || "",
        birthday: userProfile.birthday || "",
        phone: userProfile.phone || "",
        address: userProfile.address || "",
        bio: userProfile.bio || "",
      });
    }

    setEditing(false);
    setSavedMessage("");
  };

  // ========================================
  // PROFILE PICTURE UPLOAD
  // Requires the Express endpoint that we
  // will add in the next implementation step.
  // ========================================
  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      showMessage("Please select a JPG, PNG, or WEBP image.", "error");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showMessage("Image must be smaller than 5 MB.", "error");
      event.target.value = "";
      return;
    }

    if (!currentUser) {
      showMessage("Please log in again to upload a picture.", "error");
      return;
    }

    try {
      setUploadingPicture(true);
      setSavedMessage("");

      const idToken = await currentUser.getIdToken();
      const formData = new FormData();

      formData.append("file", file);

      const response = await apiFetch(
        "/api/student/profile-picture",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${idToken}`,
          },
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Profile picture upload failed.");
      }

      if (!result.profilePicture) {
        throw new Error("The server did not return a profile picture URL.");
      }

      setAvatar(result.profilePicture);
      showMessage("Your profile picture has been updated.");
    } catch (error) {
      console.error("Profile picture upload error:", error);
      showMessage(
        error.message || "Unable to upload your profile picture.",
        "error"
      );
    } finally {
      setUploadingPicture(false);
      event.target.value = "";
    }
  };

  // ========================================
  // CHANGE FIREBASE AUTH PASSWORD
  // ========================================
  const savePassword = async (event) => {
    event.preventDefault();

    if (!currentUser || !currentUser.email) {
      showMessage("Unable to identify your account. Please log in again.", "error");
      return;
    }

    if (passwords.new !== passwords.confirm) {
      showMessage("New password and confirmation do not match.", "error");
      return;
    }

    if (passwords.new.length < 8) {
      showMessage("Password must contain at least 8 characters.", "error");
      return;
    }

    try {
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        passwords.current
      );

      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, passwords.new);

      setPasswords({
        current: "",
        new: "",
        confirm: "",
      });

      showMessage("Your password has been successfully updated.");
    } catch (error) {
      console.error("Password update error:", error);

      if (
        error.code === "auth/wrong-password" ||
        error.code === "auth/invalid-credential"
      ) {
        showMessage("Your current password is incorrect.", "error");
      } else if (error.code === "auth/weak-password") {
        showMessage("Your new password is too weak.", "error");
      } else if (error.code === "auth/requires-recent-login") {
        showMessage(
          "Please log out and log in again before changing your password.",
          "error"
        );
      } else {
        showMessage(
          error.message || "Unable to update your password.",
          "error"
        );
      }
    }
  };

  const tabs = [
    { id: "profile", label: "Personal Information", icon: User },
    { id: "account", label: "Account & Security", icon: LockKeyhole },
    { id: "preferences", label: "Learning Preferences", icon: Settings },
  ];

  if (!currentUser || !userProfile) {
    return (
      <div className="student-page">
        <div className="student-profile-page">
          <p>Loading your student profile...</p>
        </div>
      </div>
    );
  }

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
          <div
            className="profile-message"
            role="alert"
            style={{
              borderColor: messageType === "error" ? "#dc2626" : undefined,
            }}
          >
            <CheckCircle2 size={16} />
            <span>{savedMessage}</span>
            <button
              type="button"
              onClick={() => setSavedMessage("")}
              aria-label="Dismiss"
            >
              <X size={15} />
            </button>
          </div>
        )}

        <div className="student-profile-layout">
          {/* PROFILE OVERVIEW */}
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
                type="button"
                className="profile-camera-button"
                onClick={() => fileInputRef.current?.click()}
                title="Change profile picture"
                disabled={uploadingPicture}
              >
                {uploadingPicture ? (
                  <span className="profile-upload-indicator">...</span>
                ) : (
                  <Camera size={15} />
                )}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={handleAvatarChange}
              />
            </div>

            <div className="profile-overview-details">
              <h2>
                {profile.firstName} {profile.lastName}
              </h2>

              <p>{profile.email}</p>

              <span className="profile-student-badge">
                <GraduationCap size={13} />
                Student
              </span>

              <div className="profile-overview-divider" />

              <div className="profile-overview-item">
                <GraduationCap size={16} />
                <span>{classPlacement || "Grade not assigned"}</span>
              </div>

              <div className="profile-overview-item">
                <BookOpen size={16} />
                <span>{profile.schoolName || "School not provided"}</span>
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

          {/* PROFILE SETTINGS */}
          <section className="profile-settings-panel">
            <div className="profile-tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon;

                return (
                  <button
                    type="button"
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

            {/* PERSONAL INFORMATION */}
            {activeTab === "profile" && (
              <form onSubmit={saveProfile}>
                <div className="profile-section-heading">
                  <div>
                    <h3>Personal Information</h3>
                    <p>Update your basic student information.</p>
                  </div>

                  <button
                    type="button"
                    className="profile-edit-button"
                    onClick={() => {
                      if (editing) {
                        cancelEditing();
                      } else {
                        setEditing(true);
                        setSavedMessage("");
                      }
                    }}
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
                        disabled
                        readOnly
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
                    <label>Class Grade Level</label>
                    <div className="profile-input-wrapper">
                      <GraduationCap size={16} />
                      <input
                        value={primaryClass?.gradeLevel || ""}
                        disabled
                        readOnly
                      />
                    </div>
                  </div>

                  <div className="profile-field">
                    <label>Class Section</label>
                    <div className="profile-input-wrapper">
                      <BookOpen size={16} />
                      <input
                        value={primaryClass?.section || ""}
                        disabled
                        readOnly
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
                        value={profile.schoolName}
                        disabled
                        readOnly
                        placeholder="Not provided"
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
                      placeholder="Tell us something about yourself..."
                      onChange={(e) =>
                        updateProfile("bio", e.target.value)
                      }
                    />
                  </div>
                </div>

                {editing && (
                  <div className="profile-form-actions">
                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={saving}
                    >
                      Cancel
                    </button>

                    <button type="submit" disabled={saving}>
                      <Save size={15} />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                )}
              </form>
            )}

            {/* ACCOUNT AND SECURITY */}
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

                <form
                  className="profile-password-form"
                  onSubmit={savePassword}
                >
                  <h4>Change Password</h4>
                  <p>
                    Enter your current password and choose a new
                    password with at least 8 characters.
                  </p>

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
                            setPasswords((previous) => ({
                              ...previous,
                              [field.id]: e.target.value,
                            }))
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

                  <button
                    className="profile-save-button"
                    type="submit"
                  >
                    <LockKeyhole size={15} />
                    Update Password
                  </button>
                </form>

                <div className="profile-security-note">
                  <ShieldCheck size={18} />
                  <p>
                    Your password is securely managed by Firebase
                    Authentication.
                  </p>
                </div>
              </div>
            )}

            {/* LEARNING PREFERENCES */}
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
                      <p>
                        Receive important updates about your activities.
                      </p>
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
                      <p>
                        Get reminders to continue your learning activities.
                      </p>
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
                      <p>
                        Choose your preferred display appearance.
                      </p>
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
                    Preference selections are currently temporary
                    and will reset when you leave this page.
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
