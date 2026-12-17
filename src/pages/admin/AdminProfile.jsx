
import { useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  Briefcase,
  ShieldCheck,
  CalendarDays,
  MapPin,
  Camera,
  Pencil,
  Save,
  X,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle
} from "lucide-react";
import "./AdminProfile.css";

const initialProfile = {
  firstName: "System",
  lastName: "Administrator",
  email: "admin@readright.com",
  phone: "+63 912 345 6789",
  position: "System Administrator",
  department: "Information Technology",
  address: "Mindoro, Philippines",
  employeeId: "ADM-2026-001"
};

export default function AdminProfile() {
  const [profile, setProfile] = useState(initialProfile);
  const [formData, setFormData] = useState(initialProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [message, setMessage] = useState("");

  const fullName = `${profile.firstName} ${profile.lastName}`;

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSaveProfile = (event) => {
    event.preventDefault();

    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setMessage("First name and last name are required.");
      return;
    }

    setProfile(formData);
    setIsEditing(false);
    setMessage("Profile updated successfully.");
  };

  const handleCancelEdit = () => {
    setFormData(profile);
    setIsEditing(false);
    setMessage("");
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handlePasswordSubmit = (event) => {
    event.preventDefault();

    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      setMessage("Please complete all password fields.");
      return;
    }

    if (passwordData.newPassword.length < 8) {
      setMessage("New password must contain at least 8 characters.");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage("New password and confirmation do not match.");
      return;
    }

    setMessage(
      "Password form validated. Connect Firebase Authentication to update your password."
    );

    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: ""
    });

    setShowPasswordForm(false);
  };

  return (
    <div className="admin-profile-page">
      <div className="admin-profile-header">
        <div>
          <div className="admin-profile-breadcrumb">
            Administration / My Profile
          </div>
          <h1>My Profile</h1>
          <p>View and manage your administrator account information.</p>
        </div>

        {!isEditing && (
          <button
            className="admin-profile-edit-btn"
            onClick={() => {
              setFormData(profile);
              setIsEditing(true);
              setMessage("");
            }}
          >
            <Pencil size={17} />
            Edit Profile
          </button>
        )}
      </div>

      {message && (
        <div className="admin-profile-message">
          <CheckCircle size={17} />
          {message}
          <button onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="admin-profile-grid">
        <div className="admin-profile-main-card">
          <div className="admin-profile-cover" />

          <div className="admin-profile-identity">
            <div className="admin-profile-avatar">
              <UserRound size={42} />
              <span className="admin-profile-online-indicator" />
            </div>

            <div className="admin-profile-identity-info">
              <h2>{fullName}</h2>
              <p>{profile.position}</p>
              <span className="admin-profile-role">
                <ShieldCheck size={14} />
                Administrator
              </span>
            </div>
          </div>

          <div className="admin-profile-divider" />

          <div className="admin-profile-section-heading">
            <div>
              <h3>Personal Information</h3>
              <p>Manage your personal and contact details.</p>
            </div>
          </div>

          {isEditing ? (
            <form
              className="admin-profile-form"
              onSubmit={handleSaveProfile}
            >
              <div className="admin-profile-form-grid">
                <div className="admin-profile-field">
                  <label>First Name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleProfileChange}
                    required
                  />
                </div>

                <div className="admin-profile-field">
                  <label>Last Name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleProfileChange}
                    required
                  />
                </div>

                <div className="admin-profile-field">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleProfileChange}
                    required
                  />
                </div>

                <div className="admin-profile-field">
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleProfileChange}
                  />
                </div>

                <div className="admin-profile-field">
                  <label>Position</label>
                  <input
                    type="text"
                    name="position"
                    value={formData.position}
                    onChange={handleProfileChange}
                  />
                </div>

                <div className="admin-profile-field">
                  <label>Department</label>
                  <input
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleProfileChange}
                  />
                </div>

                <div className="admin-profile-field full">
                  <label>Address</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleProfileChange}
                  />
                </div>
              </div>

              <div className="admin-profile-form-actions">
                <button
                  type="button"
                  className="admin-profile-cancel-btn"
                  onClick={handleCancelEdit}
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-profile-save-btn"
                >
                  <Save size={16} />
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="admin-profile-details-grid">
              <div className="admin-profile-detail">
                <div className="admin-profile-detail-icon">
                  <UserRound size={18} />
                </div>
                <div>
                  <span>Full Name</span>
                  <strong>{fullName}</strong>
                </div>
              </div>

              <div className="admin-profile-detail">
                <div className="admin-profile-detail-icon">
                  <Mail size={18} />
                </div>
                <div>
                  <span>Email Address</span>
                  <strong>{profile.email}</strong>
                </div>
              </div>

              <div className="admin-profile-detail">
                <div className="admin-profile-detail-icon">
                  <Phone size={18} />
                </div>
                <div>
                  <span>Phone Number</span>
                  <strong>{profile.phone}</strong>
                </div>
              </div>

              <div className="admin-profile-detail">
                <div className="admin-profile-detail-icon">
                  <Briefcase size={18} />
                </div>
                <div>
                  <span>Department</span>
                  <strong>{profile.department}</strong>
                </div>
              </div>

              <div className="admin-profile-detail">
                <div className="admin-profile-detail-icon">
                  <MapPin size={18} />
                </div>
                <div>
                  <span>Address</span>
                  <strong>{profile.address}</strong>
                </div>
              </div>

              <div className="admin-profile-detail">
                <div className="admin-profile-detail-icon">
                  <ShieldCheck size={18} />
                </div>
                <div>
                  <span>Employee ID</span>
                  <strong>{profile.employeeId}</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="admin-profile-side-column">
          <div className="admin-profile-account-card">
            <div className="admin-profile-side-heading">
              <ShieldCheck size={19} />
              <h3>Account Information</h3>
            </div>

            <div className="admin-profile-account-item">
              <span>Account Role</span>
              <strong>Administrator</strong>
            </div>

            <div className="admin-profile-account-item">
              <span>Account Status</span>
              <strong className="admin-profile-active-status">
                Active
              </strong>
            </div>

            <div className="admin-profile-account-item">
              <span>Employee ID</span>
              <strong>{profile.employeeId}</strong>
            </div>

            <div className="admin-profile-account-item">
              <span>Department</span>
              <strong>{profile.department}</strong>
            </div>
          </div>

          <div className="admin-profile-security-card">
            <div className="admin-profile-side-heading">
              <LockKeyhole size={19} />
              <h3>Account Security</h3>
            </div>

            <p>
              Keep your administrator account secure by using a strong,
              unique password.
            </p>

            <button
              className="admin-profile-password-btn"
              onClick={() => {
                setShowPasswordForm(!showPasswordForm);
                setMessage("");
              }}
            >
              <LockKeyhole size={16} />
              Change Password
            </button>

            {showPasswordForm && (
              <form
                className="admin-profile-password-form"
                onSubmit={handlePasswordSubmit}
              >
                <div className="admin-profile-field">
                  <label>Current Password</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    required
                  />
                </div>

                <div className="admin-profile-field">
                  <label>New Password</label>
                  <div className="admin-profile-password-input">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      minLength={8}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="admin-profile-field">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    minLength={8}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="admin-profile-save-btn full-width"
                >
                  Update Password
                </button>
              </form>
            )}
          </div>

          <div className="admin-profile-note-card">
            <CalendarDays size={20} />
            <div>
              <strong>ReadRight Administrator</strong>
              <p>
                You have access to the administrative features of the
                ReadRight platform.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
