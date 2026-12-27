import { useEffect, useRef, useState } from "react";
import { updateEmail } from "firebase/auth";
import { Camera, Pencil, UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { updateUserProfile } from "../../firebase/userService";
import { apiFetch } from "../../apiClient";
import "./TeacherProfile.css";

const emptyProfile = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address: "",
  bio: "",
};

function profileFields(source = {}) {
  return Object.fromEntries(
    Object.keys(emptyProfile).map((field) => [field, source[field] || ""])
  );
}

function TeacherProfile() {
  const { currentUser, userProfile, loading, refreshUserProfile } = useAuth();
  const [profile, setProfile] = useState(emptyProfile);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    setProfile({ ...profileFields(userProfile), email: currentUser?.email || userProfile?.email || "" });
  }, [userProfile, currentUser]);

  const fullName = `${userProfile?.firstName || ""} ${userProfile?.lastName || ""}`.trim() || "Teacher";
  const initials = fullName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const status = userProfile?.status || "Unknown";

  const changeField = (event) => {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const email = profile.email.trim();
      if (!email) throw new Error("Email address is required.");
      if (email !== currentUser.email) await updateEmail(currentUser, email);
      await updateUserProfile(currentUser.uid, {
        firstName: profile.firstName.trim(),
        lastName: profile.lastName.trim(),
        email,
        phone: profile.phone.trim(),
        address: profile.address.trim(),
        bio: profile.bio.trim(),
      });
      const refreshed = await refreshUserProfile();
      setProfile({ ...profileFields(refreshed), email: currentUser.email || refreshed?.email || email });
      setEditing(false);
      setMessage("Your profile was saved.");
    } catch (saveError) {
      console.error("Unable to save teacher profile:", saveError);
      setError(saveError.code === "auth/requires-recent-login"
        ? "Please sign out and back in before changing your email address."
        : saveError.message || "Unable to save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const cancelEditing = () => {
    setProfile({ ...profileFields(userProfile), email: currentUser?.email || userProfile?.email || "" });
    setEditing(false);
    setError("");
    setMessage("");
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }
    try {
      setUploadingPicture(true);
      setError("");
      setMessage("");
      const token = await currentUser.getIdToken();
      const body = new FormData();
      body.append("file", file);
      const response = await apiFetch("/api/teacher/profile-picture", {
        method: "POST", headers: { Authorization: `Bearer ${token}` }, body
      });
      const result = await response.json();
      if (!response.ok || !result.profilePicture) throw new Error(result.message || "Profile picture upload failed.");
      await refreshUserProfile();
      setMessage("Your profile picture was updated.");
    } catch (uploadError) {
      setError(uploadError.message || "Unable to upload your profile picture.");
    } finally {
      setUploadingPicture(false);
      event.target.value = "";
    }
  };

  if (loading) return <main className="teacher-profile-page">Loading your profile…</main>;
  if (!currentUser) return <main className="teacher-profile-page">Sign in to view your profile.</main>;

  const field = (label, name, options = {}) => (
    <div className={`teacher-profile-field${options.full ? " full" : ""}`}>
      <label htmlFor={`teacher-${name}`}>{label}</label>
      {options.multiline ? (
        <textarea id={`teacher-${name}`} name={name} value={profile[name]} disabled={!editing || saving} onChange={changeField} />
      ) : (
        <input id={`teacher-${name}`} name={name} value={options.value ?? profile[name]} disabled={!editing || saving || options.readOnly} readOnly={options.readOnly} onChange={changeField} />
      )}
    </div>
  );

  return (
    <main className="teacher-profile-page">
      <header className="teacher-profile-header">
        <div><span className="teacher-profile-label">ACCOUNT</span><h1>My Profile</h1><p>View and update your teacher account details.</p></div>
        {!editing && <button className="teacher-edit-profile-btn" type="button" onClick={() => { setMessage(""); setEditing(true); }}><Pencil size={15} /> Edit Profile</button>}
      </header>

      {message && <div className="teacher-profile-success" role="status">{message}</div>}
      {error && <div className="teacher-profile-error" role="alert">{error}</div>}

      <section className="teacher-profile-overview">
        <div className="teacher-profile-avatar-wrap">
          <div className="teacher-profile-avatar">{userProfile?.profilePicture ? <img src={userProfile.profilePicture} alt={fullName} /> : initials}</div>
          <button type="button" className="teacher-profile-camera-btn" onClick={() => fileInputRef.current?.click()} disabled={uploadingPicture} aria-label="Change profile picture" title="Change profile picture">{uploadingPicture ? "…" : <Camera size={15} />}</button>
          <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handleAvatarChange} />
        </div>
        <div className="teacher-profile-overview-info"><h2>{fullName}</h2><p>{userProfile?.position || "Teacher"}</p><span>{userProfile?.email || currentUser.email || ""}</span></div>
        <div className="teacher-profile-status"><span className="teacher-active-dot" />{String(status).charAt(0).toUpperCase() + String(status).slice(1)}</div>
      </section>

      <form onSubmit={handleSave}>
        <div className="teacher-profile-grid">
          <section className="teacher-profile-card">
            <div className="teacher-profile-card-heading"><div><h2>Personal Information</h2><p>Details associated with your account.</p></div><span><UserRound size={18} /></span></div>
            <div className="teacher-profile-fields">
              {field("First Name", "firstName")}{field("Last Name", "lastName")}
              {field("Email Address", "email", { value: profile.email, readOnly: !editing })}
              {field("Phone Number", "phone")}{field("Address", "address", { full: true })}
            </div>
          </section>

          <section className="teacher-profile-card">
            <div className="teacher-profile-card-heading"><div><h2>Teaching Information</h2><p>Information on file for your teacher account.</p></div><span>📚</span></div>
            <div className="teacher-profile-fields">
              {field("Position", "position", { value: userProfile?.position || "", readOnly: true })}
              {field("School", "school", { value: userProfile?.schoolName || "", readOnly: true })}
              {field("About Me", "bio", { full: true, multiline: true })}
            </div>
          </section>

          <section className="teacher-profile-card teacher-account-card">
            <div className="teacher-profile-card-heading"><div><h2>Account Information</h2><p>Account details from Firebase.</p></div><span>🔒</span></div>
            <div className="teacher-account-info">
              <div><span>Role</span><strong>{userProfile?.role || "Teacher"}</strong></div>
              <div><span>Status</span><strong className={String(status).toLowerCase() === "active" ? "teacher-account-active" : ""}>{status}</strong></div>
              <div><span>Account ID</span><strong>{currentUser.uid}</strong></div>
              <div><span>Email verified</span><strong>{currentUser.emailVerified ? "Yes" : "No"}</strong></div>
            </div>
          </section>
        </div>
        {editing && <div className="teacher-profile-form-actions"><button className="teacher-cancel-profile-btn" type="button" onClick={cancelEditing} disabled={saving}>Cancel</button><button className="teacher-save-profile-btn" type="submit" disabled={saving}>{saving ? "Saving…" : "Save Changes"}</button></div>}
      </form>
    </main>
  );
}

export default TeacherProfile;
