
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getTeacherClasses } from "../../firebase/classService";

import {
  createActivity,
  updateActivity,
  getTeacherActivities,
  getTeacherActivitySubmissions,
  gradeActivitySubmission,
  uploadWritingActivityFile
} from "../../firebase/activityService";

import "./ActivitiesManagement.css";

const initialForm = {
  title: "",
  description: "",
  instructions: "",
  classId: "",
  activityType: "reading",
  totalPoints: 10,
  dueDate: ""
};

const MAX_FILE_SIZE = 15 * 1024 * 1024;

function ActivitiesManagement() {
  const { currentUser, userProfile, loading: authLoading } = useAuth();

  const [activities, setActivities] = useState([]);
  const [classes, setClasses] = useState([]);

  const [activeTab, setActiveTab] = useState("activities");

  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [selectedActivity, setSelectedActivity] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const [gradeScore, setGradeScore] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingFile, setUploadingFile] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submissionsLoading, setSubmissionsLoading] = useState(false);
  const [grading, setGrading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =====================================
  // LOAD TEACHER DATA
  // =====================================

  useEffect(() => {
    if (authLoading) return;

    if (!currentUser || userProfile?.role !== "teacher") {
      setLoading(false);
      return;
    }

    let active = true;

    const loadData = async () => {
      setLoading(true);
      setError("");

      try {
        const [teacherClasses, teacherActivities] = await Promise.all([
          getTeacherClasses(currentUser.uid),
          getTeacherActivities(currentUser.uid)
        ]);

        if (!active) return;

        const activeClasses = teacherClasses.filter(
          (item) => item.status === "active"
        );

        setClasses(activeClasses);
        setActivities(teacherActivities);

        setForm((previous) => ({
          ...previous,
          classId: previous.classId || activeClasses[0]?.id || ""
        }));
      } catch (err) {
        console.error("Error loading activities:", err);

        if (active) {
          setError(err.message || "Unable to load activities.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [currentUser, userProfile, authLoading]);

  // =====================================
  // FILTER ACTIVITIES
  // =====================================

  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      const classInfo = classes.find(
        (item) => item.id === activity.classId
      );

      const grade = classInfo?.gradeLevel || "Unassigned";
      const activityType = activity.activityType || "";

      const searchValue = search.toLowerCase();

      const matchesSearch =
        activity.title?.toLowerCase().includes(searchValue) ||
        activity.id?.toLowerCase().includes(searchValue) ||
        activity.description?.toLowerCase().includes(searchValue);

      const matchesGrade =
        gradeFilter === "All Grades" || grade === gradeFilter;

      const matchesType =
        typeFilter === "All Types" || activityType === typeFilter;

      const matchesStatus =
        statusFilter === "All Status" ||
        activity.status === statusFilter.toLowerCase();

      const matchesTab =
        activeTab === "writing"
          ? activityType === "writing" || activityType === "summarization"
          : activityType !== "writing" && activityType !== "summarization";

      return (
        matchesSearch &&
        matchesGrade &&
        matchesType &&
        matchesStatus &&
        matchesTab
      );
    });
  }, [
    activities,
    classes,
    search,
    gradeFilter,
    typeFilter,
    statusFilter,
    activeTab
  ]);

  // =====================================
  // STATISTICS
  // =====================================

  const publishedCount = activities.filter(
    (activity) => activity.status === "published"
  ).length;

  const draftCount = activities.filter(
    (activity) => activity.status === "draft"
  ).length;

  const writingCount = activities.filter(
    (activity) => activity.activityType === "writing" || activity.activityType === "summarization"
  ).length;

  const totalSubmissions = activities.reduce(
    (total, activity) => total + (Number(activity.submissions) || 0),
    0
  );

  const gradedCount = submissions.filter(
    (submission) => submission.status === "graded"
  ).length;

  const pendingCount = submissions.filter(
    (submission) => submission.status === "submitted"
  ).length;

  // =====================================
  // FORMAT DATE
  // =====================================

  const formatDate = (dateValue) => {
    if (!dateValue) return "No due date";

    let date;

    if (typeof dateValue === "string") {
      date = new Date(`${dateValue.slice(0, 10)}T00:00:00`);
    } else if (dateValue?.toDate) {
      date = dateValue.toDate();
    } else {
      return "No due date";
    }

    if (Number.isNaN(date.getTime())) {
      return "No due date";
    }

    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  };

  const formatSubmissionDate = (dateValue) => {
    if (!dateValue) return "Not available";

    let date;

    if (dateValue?.toDate) {
      date = dateValue.toDate();
    } else if (typeof dateValue === "string") {
      date = new Date(dateValue);
    } else {
      return "Not available";
    }

    if (Number.isNaN(date.getTime())) {
      return "Not available";
    }

    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 KB";

    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  };

  const getClassInfo = (classId) => {
    return classes.find((item) => item.id === classId);
  };

  const getActivityTypeLabel = (type) => {
    const labels = {
      reading: "Reading",
      grammar: "Grammar",
      writing: "Writing",
      summarization: "Summarization"
    };

    return labels[type] || type || "Activity";
  };

  const getGradeLabel = (classId) => {
    const classInfo = getClassInfo(classId);

    if (!classInfo) return "Unknown";

    return `${classInfo.gradeLevel} - ${classInfo.section}`;
  };

  const getStudentName = (submission) => {
    return (
      submission.studentName ||
      submission.studentFullName ||
      submission.fullName ||
      submission.studentId ||
      "Unknown Student"
    );
  };

  // =====================================
  // HANDLE FORM INPUT
  // =====================================

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "totalPoints" ? Number(value) : value
    }));
  };

  // =====================================
  // HANDLE WRITING FILE SELECTION
  // =====================================

  const handleFileSelection = (e) => {
    const file = e.target.files?.[0];

    setError("");
    setSuccess("");

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    if (!allowedTypes.includes(file.type)) {
      setSelectedFile(null);
      e.target.value = "";
      setError("Only PDF, DOC, and DOCX files are allowed.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setSelectedFile(null);
      e.target.value = "";
      setError("The selected file must not exceed 15 MB.");
      return;
    }

    setSelectedFile(file);
  };

  const clearSelectedFile = () => {
    setSelectedFile(null);

    const fileInput = document.getElementById(
      "writing-activity-file"
    );

    if (fileInput) {
      fileInput.value = "";
    }
  };

  // =====================================
  // LOAD ACTIVITY SUBMISSIONS
  // =====================================

  const loadActivitySubmissions = async (activity) => {
    if (!currentUser || !activity) return;

    setSubmissionsLoading(true);
    setSubmissions([]);
    setSelectedSubmission(null);
    setError("");

    try {
      const result = await getTeacherActivitySubmissions(
        currentUser.uid,
        activity
      );

      setSubmissions(result);
    } catch (err) {
      console.error("Error loading activity submissions:", err);
      setError(err.message || "Unable to load student submissions.");
    } finally {
      setSubmissionsLoading(false);
    }
  };

  // =====================================
  // OPEN ACTIVITY DETAILS
  // =====================================

  const handleViewActivity = async (activity) => {
    setSelectedActivity(activity);
    setSelectedSubmission(null);
    setGradeScore("");
    setGradeFeedback("");
    setSubmissions([]);

    await loadActivitySubmissions(activity);
  };

  // =====================================
  // OPEN SUBMISSION FOR GRADING
  // =====================================

  const handleSelectSubmission = (submission) => {
    setSelectedSubmission(submission);

    setGradeScore(
      submission.score !== undefined && submission.score !== null
        ? String(submission.score)
        : ""
    );

    setGradeFeedback(submission.feedback || "");
    setError("");
    setSuccess("");
  };

  // =====================================
  // CREATE ACTIVITY
  // =====================================

  const handleCreateActivity = async (e, status) => {
    e.preventDefault();

    if (!currentUser) {
      setError("You must be logged in.");
      return;
    }

    if (!form.classId) {
      setError("Please select a class.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      let uploadedFile = {
        fileUrl: "",
        filePublicId: "",
        fileName: "",
        fileType: "",
        fileSize: 0,
        resourceType: ""
      };

      if (selectedFile) {
        setUploadingFile(true);

        uploadedFile = await uploadWritingActivityFile(selectedFile);

        setUploadingFile(false);
      }

      await createActivity(
        currentUser.uid,
        form.classId,
        {
          title: form.title,
          description: form.description,
          instructions: form.instructions,
          activityType: form.activityType,
          totalPoints: form.totalPoints,
          dueDate: form.dueDate || null,
          status,
          ...uploadedFile
        }
      );

      const updatedActivities = await getTeacherActivities(
        currentUser.uid
      );

      setActivities(updatedActivities);

      setForm({
        ...initialForm,
        classId: classes[0]?.id || ""
      });

      setSelectedFile(null);
      setShowCreateModal(false);

      setSuccess(
        status === "published"
          ? "Activity published successfully."
          : "Activity saved as draft successfully."
      );
    } catch (err) {
      console.error("Error creating activity:", err);
      setError(err.message || "Unable to create activity.");
    } finally {
      setSaving(false);
      setUploadingFile(false);
    }
  };

  const handleSaveActivity = async (e, status = "published") => {
    e.preventDefault();
    if (!currentUser || !editingActivity) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      let uploadedFile = {};
      if (selectedFile) {
        setUploadingFile(true);
        uploadedFile = await uploadWritingActivityFile(selectedFile);
      }
      await updateActivity(currentUser.uid, editingActivity.id, {
        title: form.title,
        description: form.description,
        instructions: form.instructions,
        activityType: form.activityType,
        totalPoints: form.totalPoints,
        dueDate: form.dueDate || null,
        status,
        ...uploadedFile
      });
      const updatedActivities = await getTeacherActivities(currentUser.uid);
      setActivities(updatedActivities);
      setShowCreateModal(false);
      setEditingActivity(null);
      setSelectedFile(null);
      setSuccess("Activity updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update activity.");
    } finally {
      setSaving(false);
      setUploadingFile(false);
    }
  };

  const openEditModal = (activity) => {
    const dueDate = activity.dueDate?.toDate
      ? activity.dueDate.toDate()
      : activity.dueDate ? new Date(activity.dueDate) : null;
    setEditingActivity(activity);
    setForm({
      title: activity.title || "",
      description: activity.description || "",
      instructions: activity.instructions || "",
      classId: activity.classId || "",
      activityType: activity.activityType || "reading",
      totalPoints: Number(activity.totalPoints) || 10,
      dueDate: dueDate && !Number.isNaN(dueDate.getTime())
        ? `${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, "0")}-${String(dueDate.getDate()).padStart(2, "0")}`
        : ""
    });
    setSelectedFile(null);
    setError("");
    setSuccess("");
    setShowCreateModal(true);
  };

  // =====================================
  // OPEN CREATE MODAL
  // =====================================

  const openCreateModal = () => {
    setError("");
    setSuccess("");
    setSelectedFile(null);

    setForm({
      ...initialForm,
      classId: classes[0]?.id || "",
      activityType: activeTab === "writing" ? "writing" : "reading"
    });

    setShowCreateModal(true);
  };

  // =====================================
  // GRADE STUDENT SUBMISSION
  // =====================================

  const handleGradeSubmission = async (e) => {
    e.preventDefault();

    if (!currentUser || !selectedSubmission || !selectedActivity) {
      setError("Missing submission information.");
      return;
    }

    if (gradeScore === "" || !Number.isFinite(Number(gradeScore))) {
      setError("Please enter a valid score.");
      return;
    }

    const score = Number(gradeScore);

    if (score < 0 || score > selectedActivity.totalPoints) {
      setError(
        `Score must be between 0 and ${selectedActivity.totalPoints}.`
      );
      return;
    }

    setGrading(true);
    setError("");
    setSuccess("");

    try {
      await gradeActivitySubmission(
        currentUser.uid,
        selectedSubmission.id,
        score,
        gradeFeedback
      );

      const updatedSubmissions = await getTeacherActivitySubmissions(
        currentUser.uid,
        selectedActivity
      );

      setSubmissions(updatedSubmissions);

      const updatedSubmission = updatedSubmissions.find(
        (item) => item.id === selectedSubmission.id
      );

      setSelectedSubmission(updatedSubmission || null);

      setSuccess("Student submission graded successfully.");
    } catch (err) {
      console.error("Error grading submission:", err);
      setError(err.message || "Unable to grade submission.");
    } finally {
      setGrading(false);
    }
  };

  // =====================================
  // LOADING AND ACCESS STATES
  // =====================================

  if (authLoading || loading) {
    return (
      <div className="activities-management-page">
        <p>Loading activities...</p>
      </div>
    );
  }

  if (!currentUser || userProfile?.role !== "teacher") {
    return (
      <div className="activities-management-page">
        <p>You are not authorized to access this page.</p>
      </div>
    );
  }

  return (
    <div className="activities-management-page">

      {/* PAGE HEADER */}

      <div className="activities-management-header">
        <div>
          <span className="activities-page-label">TEACHER PORTAL</span>

          <h1>Activities & Assessments</h1>

          <p>
            Create and manage learning activities, assessments, writing, and
            summarization assignments.
          </p>
        </div>

        <button
          className="activities-primary-btn"
          onClick={openCreateModal}
        >
          <span>+</span>
          {activeTab === "writing"
            ? "Create Writing Assignment"
            : "Create Activity"}
        </button>
      </div>

      {/* NOTIFICATIONS */}

      {error && (
        <div style={notificationStyle.error}>
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      {success && (
        <div style={notificationStyle.success}>
          {success}
          <button onClick={() => setSuccess("")}>×</button>
        </div>
      )}

      {/* STATISTICS */}

      <div className="activities-stats-grid">

        <div className="activities-stat-card">
          <div className="activities-stat-icon blue">▤</div>

          <div>
            <p>Total Activities</p>
            <h2>{activities.length}</h2>
            <span>All created activities</span>
          </div>
        </div>

        <div className="activities-stat-card">
          <div className="activities-stat-icon teal">✓</div>

          <div>
            <p>Published</p>
            <h2>{publishedCount}</h2>
            <span>Available to students</span>
          </div>
        </div>

        <div className="activities-stat-card">
          <div className="activities-stat-icon orange">◷</div>

          <div>
            <p>Drafts</p>
            <h2>{draftCount}</h2>
            <span>Not yet published</span>
          </div>
        </div>

        <div className="activities-stat-card">
          <div className="activities-stat-icon purple">Aa</div>

          <div>
            <p>Workshop Assignments</p>
            <h2>{writingCount}</h2>
            <span>Writing and summarization activities</span>
          </div>
        </div>

      </div>

      {/* ACTIVITY TABS */}

      <div className="activities-tabs">
        <button
          type="button"
          className={activeTab === "activities" ? "active" : ""}
          onClick={() => {
            setActiveTab("activities");
            setTypeFilter("All Types");
          }}
        >
          All Activities
        </button>

        <button
          type="button"
          className={activeTab === "writing" ? "active" : ""}
          onClick={() => {
            setActiveTab("writing");
            setTypeFilter("All Types");
          }}
        >
          Writing Workshop
          <span>{writingCount}</span>
        </button>
      </div>

      {/* ACTIVITY LIST */}

      <div className="activities-list-card">

        <div className="activities-list-heading">
          <div>
            <h2>
              {activeTab === "writing"
                ? "Writing Workshop Assignments"
                : "Activity Library"}
            </h2>

            <p>
              {activeTab === "writing"
                ? "Create and manage writing and summarization assignments for your students."
                : "View and manage your learning activities and assessments."}
            </p>
          </div>

          <span className="activities-result-count">
            {filteredActivities.length} activities
          </span>
        </div>

        {/* SEARCH AND FILTERS */}

        <div className="activities-filter-toolbar">

          <div className="activities-search-box">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search by activity title, ID, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
          >
            <option>All Grades</option>
            <option>Grade 7</option>
            <option>Grade 8</option>
            <option>Grade 9</option>
            <option>Grade 10</option>
          </select>

          {activeTab === "activities" && (
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All Types">All Types</option>
              <option value="reading">Reading</option>
              <option value="grammar">Grammar</option>
              <option value="writing">Writing</option>
              <option value="summarization">Summarization</option>
            </select>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Status</option>
            <option value="published">published</option>
            <option value="draft">draft</option>
          </select>

        </div>

        {/* ACTIVITY TABLE */}

        <div className="activities-table-wrapper">

          <table className="activities-table">

            <thead>
              <tr>
                <th>ACTIVITY</th>
                <th>TYPE</th>
                <th>GRADE / CLASS</th>
                <th>DUE DATE</th>
                <th>SUBMISSIONS</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {filteredActivities.length > 0 ? (
                filteredActivities.map((activity) => (
                  <tr key={activity.id}>

                    <td>
                      <div className="activity-name-cell">
                        <div className="activity-icon">
                          {activity.activityType === "writing"
                            ? "W"
                            : activity.activityType === "summarization"
                              ? "S"
                              : "Aa"}
                        </div>

                        <div>
                          <strong>{activity.title}</strong>
                          <span>{activity.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="activity-type">
                        {getActivityTypeLabel(activity.activityType)}
                      </span>

                      {activity.fileUrl && (
                        <span style={attachmentBadgeStyle}>
                          Attachment
                        </span>
                      )}
                    </td>

                    <td>{getGradeLabel(activity.classId)}</td>

                    <td>{formatDate(activity.dueDate)}</td>

                    <td>
                      <span className="activity-submission-count">
                        {activity.submissions || 0}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`activity-status ${
                          activity.status === "published"
                            ? "published"
                            : "draft"
                        }`}
                      >
                        {activity.status}
                      </span>
                    </td>

                    <td>
                      <div className="activity-row-actions">
                        <button
                          className="activity-view-btn"
                          onClick={() => openEditModal(activity)}
                        >
                          Edit
                        </button>
                        <button
                          className="activity-view-btn"
                          onClick={() => handleViewActivity(activity)}
                        >
                          View Details
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="activities-empty-state">
                    {activeTab === "writing"
                      ? "No writing or summarization assignments found. Create your first Workshop assignment."
                      : "No activities found. Try changing your search or filters."}
                  </td>
                </tr>
              )}

            </tbody>
          </table>

        </div>
      </div>

      {/* CREATE OR EDIT ACTIVITY MODAL */}

      {showCreateModal && (
        <div
          className="activity-modal-overlay"
          onClick={() => !saving && setShowCreateModal(false)}
        >
          <div
            className="activity-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="activity-modal-header">
              <div>
                <span>
                  {form.activityType === "writing"
                    ? "WRITING WORKSHOP"
                    : "NEW LEARNING ACTIVITY"}
                </span>

                <h2>
                  {form.activityType === "writing"
                    ? (editingActivity ? "Edit Writing Assignment" : "Create Writing Assignment")
                    : (editingActivity ? "Edit Activity" : "Create Activity")}
                </h2>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => setShowCreateModal(false)}
              >
                ×
              </button>
            </div>

            <form
              onSubmit={(e) => editingActivity
                ? handleSaveActivity(e, "published")
                : handleCreateActivity(e, "published")}
            >

              <div className="activity-modal-content">

                <label style={labelStyle}>Activity Title *</label>

                <input
                  style={inputStyle}
                  name="title"
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder="Enter activity title"
                  required
                />

                {!editingActivity && <><label style={labelStyle}>Class *</label>

                <select
                  style={inputStyle}
                  name="classId"
                  value={form.classId}
                  onChange={handleFormChange}
                  required
                >
                  <option value="">Select class</option>

                  {classes.map((classItem) => (
                    <option key={classItem.id} value={classItem.id}>
                      {classItem.className} - {classItem.gradeLevel}{" "}
                      {classItem.section}
                    </option>
                  ))}
                </select></>}

                <label style={labelStyle}>Activity Type *</label>

                <select
                  style={inputStyle}
                  name="activityType"
                  value={form.activityType}
                  onChange={(e) => {
                    handleFormChange(e);
                    setSelectedFile(null);
                  }}
                  required
                >
                  <option value="reading">Reading</option>
                  <option value="grammar">Grammar</option>
                  <option value="writing">Writing</option>
                  <option value="summarization">Summarization</option>
                </select>

                <label style={labelStyle}>Description *</label>

                <textarea
                  style={textareaStyle}
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Describe the learning activity"
                  rows="3"
                  required
                />

                <label style={labelStyle}>Student Instructions *</label>

                <textarea
                  style={textareaStyle}
                  name="instructions"
                  value={form.instructions}
                  onChange={handleFormChange}
                  placeholder="Write instructions for students"
                  rows="4"
                  required
                />

                <div style={fileUploadSectionStyle}>

                    <label style={labelStyle}>
                      Activity Attachment
                    </label>

                    <p style={fileHelpStyle}>
                      Upload a PDF, DOC, or DOCX file for students to use with
                      this activity. Maximum file size:
                      15 MB.
                    </p>

                    {editingActivity?.fileUrl && !selectedFile && (
                      <p style={fileHelpStyle}>
                        Current file: <a href={editingActivity.fileUrl} target="_blank" rel="noreferrer">{editingActivity.fileName || "View uploaded file"}</a>. Choose a file below to replace it.
                      </p>
                    )}

                    <input
                      id="activity-attachment-file"
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleFileSelection}
                      disabled={saving}
                      style={fileInputStyle}
                    />

                    {selectedFile && (
                      <div style={selectedFileStyle}>
                        <div>
                          <strong>{selectedFile.name}</strong>
                          <span>
                            {formatFileSize(selectedFile.size)}
                          </span>
                        </div>

                        <button
                          className="activity-attachment-remove-btn"
                          type="button"
                          onClick={clearSelectedFile}
                          disabled={saving}
                        >
                          Remove
                        </button>
                      </div>
                    )}

                    {!selectedFile && !editingActivity?.fileUrl && (
                      <span style={noFileStyle}>
                        No attachment selected. Uploading a file is optional.
                      </span>
                    )}

                </div>

                <label style={labelStyle}>Total Points *</label>

                <input
                  style={inputStyle}
                  type="number"
                  name="totalPoints"
                  value={form.totalPoints}
                  onChange={handleFormChange}
                  min="1"
                  max="1000"
                  required
                />

                <label style={labelStyle}>Due Date</label>

                <input
                  style={inputStyle}
                  type="date"
                  name="dueDate"
                  value={form.dueDate}
                  onChange={handleFormChange}
                />

              </div>

              <div style={modalActionsStyle}>

                <button
                  type="button"
                  style={secondaryButtonStyle}
                  disabled={saving}
                  onClick={() =>
                    (editingActivity ? handleSaveActivity : handleCreateActivity)(
                      { preventDefault: () => {} },
                      "draft"
                    )
                  }
                >
                  Save as Draft
                </button>

                <button
                  type="submit"
                  style={primaryButtonStyle}
                  disabled={saving || classes.length === 0}
                >
                  {saving
                    ? uploadingFile
                      ? "Uploading File..."
                      : "Saving..."
                    : editingActivity
                      ? "Save Changes"
                      : form.activityType === "writing"
                      ? "Publish Assignment"
                      : "Publish Activity"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* ACTIVITY DETAILS AND SUBMISSIONS MODAL */}

      {selectedActivity && (
        <div
          className="activity-modal-overlay"
          onClick={() => {
            if (!grading) {
              setSelectedActivity(null);
              setSelectedSubmission(null);
            }
          }}
        >
          <div
            className="activity-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="activity-modal-header">
              <div>
                <span>ACTIVITY DETAILS & SUBMISSIONS</span>
                <h2>{selectedActivity.title}</h2>
              </div>

              <button
                disabled={grading}
                onClick={() => {
                  setSelectedActivity(null);
                  setSelectedSubmission(null);
                }}
              >
                ×
              </button>
            </div>

            <div className="activity-modal-meta">

              <span>{selectedActivity.id}</span>

              <span>{getGradeLabel(selectedActivity.classId)}</span>

              <span>
                {getActivityTypeLabel(selectedActivity.activityType)}
              </span>

              <span
                className={`activity-status ${
                  selectedActivity.status === "published"
                    ? "published"
                    : "draft"
                }`}
              >
                {selectedActivity.status}
              </span>

            </div>

            <div className="activity-modal-content">

              {/* ACTIVITY INFORMATION */}

              <h3>Activity Information</h3>

              <p>{selectedActivity.description}</p>

              <h3>Student Instructions</h3>

              <p>{selectedActivity.instructions}</p>

              {/* TEACHER ATTACHMENT */}

              {selectedActivity.fileUrl && (
                <div style={activityAttachmentStyle}>
                  <h3>Assignment Attachment</h3>

                  <div>
                    <strong>
                      {selectedActivity.fileName || "Attached assignment"}
                    </strong>

                    <span>
                      {selectedActivity.fileType || "Document"}{" "}
                      {selectedActivity.fileSize
                        ? `• ${formatFileSize(selectedActivity.fileSize)}`
                        : ""}
                    </span>
                  </div>

                  <a
                    href={selectedActivity.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View / Download Attachment
                  </a>
                </div>
              )}

              <div className="activity-information-grid">

                <div>
                  <span>Due Date</span>
                  <strong>{formatDate(selectedActivity.dueDate)}</strong>
                </div>

                <div>
                  <span>Total Points</span>
                  <strong>{selectedActivity.totalPoints}</strong>
                </div>

                <div>
                  <span>Submissions</span>
                  <strong>{submissions.length}</strong>
                </div>

                <div>
                  <span>Class</span>
                  <strong>{getGradeLabel(selectedActivity.classId)}</strong>
                </div>

              </div>

              {/* SUBMISSION SUMMARY */}

              <div className="teacher-submission-summary">

                <div>
                  <span>Total Submitted</span>
                  <strong>{submissions.length}</strong>
                </div>

                <div>
                  <span>Needs Grading</span>
                  <strong>{pendingCount}</strong>
                </div>

                <div>
                  <span>Graded</span>
                  <strong>{gradedCount}</strong>
                </div>

              </div>

              {/* STUDENT SUBMISSIONS */}

              <div className="teacher-submissions-section">

                <div className="teacher-submissions-heading">
                  <div>
                    <h3>Student Submissions</h3>
                    <p>Review student answers and provide grades.</p>
                  </div>

                  <button
                    type="button"
                    className="teacher-refresh-submissions"
                    disabled={submissionsLoading}
                    onClick={() => loadActivitySubmissions(selectedActivity)}
                  >
                    {submissionsLoading ? "Refreshing..." : "Refresh"}
                  </button>
                </div>

                {submissionsLoading ? (
                  <div className="teacher-submissions-empty">
                    Loading student submissions...
                  </div>
                ) : submissions.length === 0 ? (
                  <div className="teacher-submissions-empty">
                    <strong>No submissions yet.</strong>
                    <span>
                      Student submissions for this activity will appear here.
                    </span>
                  </div>
                ) : (
                  <div className="teacher-submissions-list">

                    {submissions.map((submission) => (
                      <div
                        key={submission.id}
                        className={`teacher-submission-item ${
                          selectedSubmission?.id === submission.id
                            ? "selected"
                            : ""
                        }`}
                      >

                        <div className="teacher-submission-student">
                          <div className="teacher-student-avatar">
                            {getStudentName(submission)
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>{getStudentName(submission)}</strong>

                            <span>
                              Submitted:{" "}
                              {formatSubmissionDate(submission.submittedAt)}
                            </span>
                          </div>
                        </div>

                        <div className="teacher-submission-item-right">

                          <span
                            className={`teacher-submission-status ${
                              submission.status === "graded"
                                ? "graded"
                                : "pending"
                            }`}
                          >
                            {submission.status === "graded"
                              ? "Graded"
                              : "Submitted"}
                          </span>

                          {submission.status === "graded" && (
                            <strong className="teacher-submission-score">
                              {submission.score}/{selectedActivity.totalPoints}
                            </strong>
                          )}

                          <button
                            type="button"
                            className="teacher-review-submission-btn"
                            onClick={() => handleSelectSubmission(submission)}
                          >
                            {submission.status === "graded"
                              ? "View Grade"
                              : "Review"}
                          </button>

                        </div>

                      </div>
                    ))}

                  </div>
                )}

              </div>

              {/* SELECTED STUDENT ANSWER */}

              {selectedSubmission && (
                <div className="teacher-submission-review">

                  <div className="teacher-submission-review-heading">
                    <div>
                      <span>STUDENT RESPONSE</span>
                      <h3>{getStudentName(selectedSubmission)}</h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedSubmission(null)}
                    >
                      ×
                    </button>
                  </div>

                  <div className="teacher-submission-answer">

                    <div>
                      <span>Submission Date</span>
                      <strong>
                        {formatSubmissionDate(selectedSubmission.submittedAt)}
                      </strong>
                    </div>

                    <div>
                      <span>Submission Status</span>
                      <strong>
                        {selectedSubmission.status === "graded"
                          ? "Graded"
                          : "Awaiting Grade"}
                      </strong>
                    </div>

                  </div>

                  <h4>Student Answer</h4>

                  <div className="teacher-student-answer-content">
                    {selectedSubmission.answerText ||
                      "No written answer provided."}
                  </div>

                  {selectedSubmission.fileUrl && (
                    <div className="teacher-submission-file">
                      <span>Attached File</span>

                      <a
                        href={selectedSubmission.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {selectedSubmission.fileName || "View submitted file"}
                      </a>
                    </div>
                  )}

                  <form onSubmit={handleGradeSubmission}>

                    <div className="teacher-grading-heading">
                      <div>
                        <h4>
                          {selectedSubmission.status === "graded"
                            ? "Grade & Feedback"
                            : "Evaluate Submission"}
                        </h4>

                        <p>
                          Maximum score: {selectedActivity.totalPoints} points
                        </p>
                      </div>

                      {selectedSubmission.status === "graded" && (
                        <span className="teacher-already-graded">
                          Already Graded
                        </span>
                      )}
                    </div>

                    <label style={labelStyle}>
                      Student Score *
                    </label>

                    <div className="teacher-score-input-wrapper">
                      <input
                        style={inputStyle}
                        type="number"
                        min="0"
                        max={selectedActivity.totalPoints}
                        step="any"
                        value={gradeScore}
                        disabled={
                          selectedSubmission.status === "graded" || grading
                        }
                        onChange={(e) => setGradeScore(e.target.value)}
                        placeholder="Enter score"
                        required
                      />

                      <span>
                        / {selectedActivity.totalPoints} points
                      </span>
                    </div>

                    <label style={labelStyle}>
                      Teacher Feedback
                    </label>

                    <textarea
                      style={textareaStyle}
                      rows="4"
                      value={gradeFeedback}
                      disabled={
                        selectedSubmission.status === "graded" || grading
                      }
                      onChange={(e) => setGradeFeedback(e.target.value)}
                      placeholder="Write comments, corrections, or suggestions for the student..."
                    />

                    {selectedSubmission.status === "graded" && (
                      <div className="teacher-graded-information">
                        <span>Graded on</span>
                        <strong>
                          {formatSubmissionDate(selectedSubmission.gradedAt)}
                        </strong>
                      </div>
                    )}

                    {selectedSubmission.status !== "graded" && (
                      <div className="teacher-grade-actions">

                        <button
                          type="button"
                          className="teacher-cancel-grade-btn"
                          onClick={() => setSelectedSubmission(null)}
                          disabled={grading}
                        >
                          Cancel
                        </button>

                        <button
                          type="submit"
                          className="teacher-submit-grade-btn"
                          disabled={grading || gradeScore === ""}
                        >
                          {grading ? "Saving Grade..." : "Save Grade"}
                        </button>

                      </div>
                    )}

                  </form>
                </div>
              )}

            </div>

            <div className="activity-modal-footer">
              <button
                onClick={() => {
                  setSelectedActivity(null);
                  setSelectedSubmission(null);
                }}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// =====================================
// INLINE STYLES
// =====================================

const notificationStyle = {
  error: {
    display: "flex",
    justifyContent: "space-between",
    padding: "12px 15px",
    marginBottom: "18px",
    borderRadius: "8px",
    background: "#fff0f0",
    color: "#b42318",
    fontSize: "12px"
  },
  success: {
    display: "flex",
    justifyContent: "space-between",
    padding: "12px 15px",
    marginBottom: "18px",
    borderRadius: "8px",
    background: "#eaf4f2",
    color: "#2a817d",
    fontSize: "12px"
  }
};

const labelStyle = {
  display: "block",
  margin: "15px 0 7px",
  color: "#34465a",
  fontSize: "12px",
  fontWeight: 600
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "11px 12px",
  border: "1px solid #dce3ea",
  borderRadius: "7px",
  outline: "none",
  fontFamily: "Inter, sans-serif",
  fontSize: "12px",
  color: "#34465a"
};

const textareaStyle = {
  ...inputStyle,
  resize: "vertical",
  lineHeight: 1.6
};

const modalActionsStyle = {
  display: "flex",
  justifyContent: "flex-end",
  flexWrap: "wrap",
  gap: "10px",
  paddingTop: "17px",
  borderTop: "1px solid #edf0f3"
};

const primaryButtonStyle = {
  padding: "10px 16px",
  border: "none",
  borderRadius: "7px",
  background: "#17365d",
  color: "#fff",
  fontSize: "11px",
  fontWeight: 600,
  cursor: "pointer"
};

const secondaryButtonStyle = {
  padding: "10px 16px",
  border: "1px solid #dce5ed",
  borderRadius: "7px",
  background: "#fff",
  color: "#245a81",
  fontSize: "11px",
  fontWeight: 600,
  cursor: "pointer"
};

const fileUploadSectionStyle = {
  marginTop: "18px",
  padding: "14px",
  border: "1px dashed #b8c8d8",
  borderRadius: "9px",
  background: "#f8fafc"
};

const fileHelpStyle = {
  margin: "0 0 12px",
  color: "#64748b",
  fontSize: "11px",
  lineHeight: 1.6
};

const fileInputStyle = {
  display: "block",
  width: "100%",
  fontSize: "11px",
  color: "#34465a"
};

const selectedFileStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  marginTop: "12px",
  padding: "10px",
  borderRadius: "7px",
  background: "#ffffff",
  border: "1px solid #dce5ed"
};

const noFileStyle = {
  display: "block",
  marginTop: "10px",
  color: "#8290a0",
  fontSize: "11px"
};

const attachmentBadgeStyle = {
  display: "inline-block",
  marginLeft: "6px",
  padding: "3px 6px",
  borderRadius: "4px",
  background: "#edf4ff",
  color: "#245a81",
  fontSize: "9px",
  fontWeight: 600
};

const activityAttachmentStyle = {
  margin: "18px 0",
  padding: "15px",
  border: "1px solid #dce5ed",
  borderRadius: "8px",
  background: "#f8fafc"
};

export default ActivitiesManagement;
