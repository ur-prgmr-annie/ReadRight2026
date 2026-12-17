
import { useState } from "react";
import "./TeacherProfile.css";

function TeacherProfile() {
  const [isEditing, setIsEditing] = useState(false);

  const [profile, setProfile] = useState({
    firstName: "Clara",
    lastName: "Reyes",
    email: "clara.reyes@readright.edu",
    phone: "0917 123 4567",
    employeeId: "TCH-2026-001",
    position: "English Teacher",
    department: "English Department",
    school: "ReadRight Learning Center",
    specialization: "English Language and Literature",
    education: "Bachelor of Secondary Education Major in English",
    experience: "5 Years",
    address: "Victoria, Oriental Mindoro",
    bio: "An English teacher dedicated to helping students improve their reading comprehension, grammar, writing, and communication skills.",
  });

  const [savedMessage, setSavedMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setIsEditing(false);
    setSavedMessage("Profile changes saved successfully.");

    setTimeout(() => {
      setSavedMessage("");
    }, 3000);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setSavedMessage("");
  };

  const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`;

  return (
    <div className="teacher-profile-page">
      {/* PAGE HEADER */}
      <div className="teacher-profile-header">
        <div>
          <span className="teacher-profile-label">TEACHER PORTAL</span>
          <h1>My Profile</h1>
          <p>
            Manage your personal information and professional details.
          </p>
        </div>

        {!isEditing && (
          <button
            className="teacher-edit-profile-btn"
            onClick={() => setIsEditing(true)}
          >
            ✎ Edit Profile
          </button>
        )}
      </div>

      {savedMessage && (
        <div className="teacher-profile-success">
          ✓ {savedMessage}
        </div>
      )}

      <form onSubmit={handleSave}>
        {/* PROFILE OVERVIEW */}
        <div className="teacher-profile-overview">
          <div className="teacher-profile-avatar">
            {initials}
          </div>

          <div className="teacher-profile-overview-info">
            <h2>
              {profile.firstName} {profile.lastName}
            </h2>
            <p>{profile.position}</p>
            <span>{profile.department}</span>
          </div>

          <div className="teacher-profile-status">
            <span className="teacher-active-dot" />
            Active Account
          </div>
        </div>

        <div className="teacher-profile-grid">
          {/* PERSONAL INFORMATION */}
          <section className="teacher-profile-card">
            <div className="teacher-profile-card-heading">
              <div>
                <h2>Personal Information</h2>
                <p>Your basic personal and contact details.</p>
              </div>
              <span>👤</span>
            </div>

            <div className="teacher-profile-fields">
              <div className="teacher-profile-field">
                <label>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={profile.firstName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="teacher-profile-field">
                <label>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={profile.lastName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="teacher-profile-field full">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>

              <div className="teacher-profile-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>

              <div className="teacher-profile-field">
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  value={profile.address}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </section>

          {/* PROFESSIONAL INFORMATION */}
          <section className="teacher-profile-card">
            <div className="teacher-profile-card-heading">
              <div>
                <h2>Professional Information</h2>
                <p>Your teaching position and qualifications.</p>
              </div>
              <span>🎓</span>
            </div>

            <div className="teacher-profile-fields">
              <div className="teacher-profile-field full">
                <label>Employee ID</label>
                <input
                  type="text"
                  name="employeeId"
                  value={profile.employeeId}
                  disabled
                />
              </div>

              <div className="teacher-profile-field full">
                <label>Position</label>
                <input
                  type="text"
                  name="position"
                  value={profile.position}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>

              <div className="teacher-profile-field full">
                <label>Department</label>
                <input
                  type="text"
                  name="department"
                  value={profile.department}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>

              <div className="teacher-profile-field full">
                <label>School / Institution</label>
                <input
                  type="text"
                  name="school"
                  value={profile.school}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>

              <div className="teacher-profile-field full">
                <label>Area of Specialization</label>
                <input
                  type="text"
                  name="specialization"
                  value={profile.specialization}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>

              <div className="teacher-profile-field full">
                <label>Educational Attainment</label>
                <input
                  type="text"
                  name="education"
                  value={profile.education}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>

              <div className="teacher-profile-field full">
                <label>Teaching Experience</label>
                <input
                  type="text"
                  name="experience"
                  value={profile.experience}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </section>

          {/* ABOUT ME */}
          <section className="teacher-profile-card teacher-profile-about">
            <div className="teacher-profile-card-heading">
              <div>
                <h2>About Me</h2>
                <p>A short introduction about your teaching background.</p>
              </div>
              <span>✎</span>
            </div>

            <div className="teacher-profile-field">
              <label>Professional Biography</label>
              <textarea
                name="bio"
                value={profile.bio}
                onChange={handleChange}
                disabled={!isEditing}
                rows="5"
              />
            </div>
          </section>

          {/* ACCOUNT INFORMATION */}
          <section className="teacher-profile-card teacher-account-card">
            <div className="teacher-profile-card-heading">
              <div>
                <h2>Account Information</h2>
                <p>Your ReadRight account details.</p>
              </div>
              <span>🔒</span>
            </div>

            <div className="teacher-account-info">
              <div>
                <span>Account Role</span>
                <strong>Teacher</strong>
              </div>

              <div>
                <span>Account Status</span>
                <strong className="teacher-account-active">
                  Active
                </strong>
              </div>

              <div>
                <span>Account ID</span>
                <strong>{profile.employeeId}</strong>
              </div>

              <div>
                <span>Platform</span>
                <strong>ReadRight</strong>
              </div>
            </div>
          </section>
        </div>

        {/* FORM ACTIONS */}
        {isEditing && (
          <div className="teacher-profile-form-actions">
            <button
              type="button"
              className="teacher-cancel-profile-btn"
              onClick={handleCancel}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="teacher-save-profile-btn"
            >
              ✓ Save Changes
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

export default TeacherProfile;
