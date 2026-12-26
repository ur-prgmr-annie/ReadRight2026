
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../../firebase/firebase";

import {
  createClass,
  getTeacherClasses,
  getClassEnrollments,
  assignStudentToClass,
  getClassRoster,
  updateClassDetails,
  removeStudentFromClass,
} from "../../firebase/classService";

import { searchStudents } from "../../firebase/studentDirectoryService";

import "./ClassManagement.css";

function ClassManagement() {
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");

  // CREATE CLASS
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  const [classForm, setClassForm] = useState({
    className: "",
    gradeLevel: "",
    section: "",
    schoolYear: "",
  });
  const [editingDetails, setEditingDetails] = useState(false);
  const [savingDetails, setSavingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // ENROLLMENT CODE
  const [copiedCode, setCopiedCode] = useState(false);
  const [sharingCode, setSharingCode] = useState(false);

  // MANUAL ENROLLMENT
  const [studentSearch, setStudentSearch] = useState("");
  const [studentResults, setStudentResults] = useState([]);
  const [searchingStudents, setSearchingStudents] = useState(false);
  const [studentSearchError, setStudentSearchError] = useState("");
  const [enrollingStudentId, setEnrollingStudentId] = useState("");
  const [enrollmentMessage, setEnrollmentMessage] = useState("");

  // CLASS ROSTER
  const [roster, setRoster] = useState([]);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [rosterError, setRosterError] = useState("");
  const [removingStudentId, setRemovingStudentId] = useState("");
  const [rosterActionMessage, setRosterActionMessage] = useState("");

  // =====================================
  // LOAD TEACHER CLASSES
  // =====================================

  const loadClasses = async (isRefresh = false) => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setError("Please log in using your teacher account.");
      setLoading(false);
      setRefreshing(false);
      return null;
    }

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const teacherId = currentUser.uid;
      const teacherClasses = await getTeacherClasses(teacherId);

      const classesWithEnrollments = await Promise.all(
        teacherClasses.map(async (classItem) => {
          const enrollments = await getClassEnrollments(
            classItem.id,
            teacherId
          );

          return {
            ...classItem,
            students: enrollments.length,
            status:
              classItem.status === "active" ? "Active" : "Inactive",
          };
        })
      );

      setClasses(classesWithEnrollments);

      return classesWithEnrollments;
    } catch (err) {
      console.error("Class loading error:", err);
      setError(err.message || "Unable to load your classes.");
      return null;
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadClasses();
  }, []);

  // =====================================
  // LOAD CLASS ROSTER
  // =====================================

  const loadClassRoster = async (classId) => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setRosterError("Please log in again.");
      return;
    }

    try {
      setLoadingRoster(true);
      setRosterError("");

      const students = await getClassRoster(
        currentUser.uid,
        classId
      );

      setRoster(students);
    } catch (err) {
      console.error("Class roster loading error:", err);

      setRoster([]);
      setRosterError(
        err.message || "Unable to load enrolled students."
      );
    } finally {
      setLoadingRoster(false);
    }
  };

  // =====================================
  // HANDLE CLASS FORM INPUTS
  // =====================================

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setClassForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setCreateError("");
    setDetailsError("");
  };

  // =====================================
  // OPEN CREATE CLASS MODAL
  // =====================================

  const openCreateModal = () => {
    setClassForm({
      className: "",
      gradeLevel: "",
      section: "",
      schoolYear: "",
    });

    setCreateError("");
    setShowCreateModal(true);
  };

  // =====================================
  // CREATE CLASS
  // =====================================

  const handleCreateClass = async (e) => {
    e.preventDefault();

    const currentUser = auth.currentUser;

    if (!currentUser) {
      setCreateError("Your session has expired. Please log in again.");
      return;
    }

    if (
      !classForm.className.trim() ||
      !classForm.gradeLevel ||
      !classForm.section.trim() ||
      !classForm.schoolYear.trim()
    ) {
      setCreateError("Please complete all required fields.");
      return;
    }

    try {
      setCreating(true);
      setCreateError("");

      const newClass = await createClass(currentUser.uid, {
        ...classForm,
        className: classForm.className.trim(),
        section: classForm.section.trim(),
        schoolYear: classForm.schoolYear.trim(),
      });

      await loadClasses();

      setShowCreateModal(false);

      window.alert(
        `Class successfully created!\n\n` +
        `Class: ${newClass.className}\n` +
        `Grade: ${newClass.gradeLevel}\n` +
        `Section: ${newClass.section}\n` +
        `Enrollment Code: ${newClass.enrollmentCode}\n\n` +
        `Share this code with your students so they can join your class.`
      );
    } catch (err) {
      console.error("Create class error:", err);
      setCreateError(
        err.message || "Unable to create class. Please try again."
      );
    } finally {
      setCreating(false);
    }
  };

  const openClassEditor = (classItem = selectedClass) => {
    if (!classItem) return;

    setSelectedClass(classItem);
    setClassForm({
      className: classItem.className || "",
      gradeLevel: classItem.gradeLevel || "",
      section: classItem.section || "",
      schoolYear: classItem.schoolYear || "",
    });
    setDetailsError("");
    setEditingDetails(true);
  };

  const handleUpdateClassDetails = async (e) => {
    e.preventDefault();
    const currentUser = auth.currentUser;
    if (!currentUser || !selectedClass) {
      setDetailsError("Your session has expired. Please log in again.");
      return;
    }

    try {
      setSavingDetails(true);
      setDetailsError("");
      const updatedClass = await updateClassDetails(
        currentUser.uid,
        selectedClass.id,
        classForm
      );
      const loadedClasses = await loadClasses(true);
      const refreshedClass = loadedClasses?.find((item) => item.id === selectedClass.id);
      setSelectedClass({ ...updatedClass, ...(refreshedClass || {}) });
      setEditingDetails(false);
    } catch (err) {
      setDetailsError(err.message || "Unable to update class details.");
    } finally {
      setSavingDetails(false);
    }
  };

  // =====================================
  // COPY ENROLLMENT CODE
  // =====================================

  const handleCopyEnrollmentCode = async () => {
    const code = selectedClass?.enrollmentCode;

    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);

      window.setTimeout(() => {
        setCopiedCode(false);
      }, 2500);
    } catch (err) {
      console.error("Copy enrollment code error:", err);
      window.alert(
        "Unable to copy the enrollment code. Please copy it manually."
      );
    }
  };

  // =====================================
  // SHARE ENROLLMENT CODE
  // =====================================

  const handleShareEnrollmentCode = async () => {
    if (!selectedClass?.enrollmentCode) return;

    const shareText =
      `Join my ReadRight English class!\n\n` +
      `Class: ${selectedClass.className}\n` +
      `Grade: ${selectedClass.gradeLevel}\n` +
      `Section: ${selectedClass.section}\n` +
      `School Year: ${selectedClass.schoolYear || "—"}\n` +
      `Enrollment Code: ${selectedClass.enrollmentCode}\n\n` +
      `Log in to ReadRight and enter this code to join the class.`;

    try {
      setSharingCode(true);

      if (navigator.share) {
        await navigator.share({
          title: "ReadRight Class Invitation",
          text: shareText,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        window.alert(
          "Class invitation copied. You can now share it with your students."
        );
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Share enrollment code error:", err);
        window.alert(
          "Unable to share the invitation. Please try again."
        );
      }
    } finally {
      setSharingCode(false);
    }
  };

  // =====================================
  // RESET MANUAL ENROLLMENT
  // =====================================

  const resetStudentSearch = () => {
    setStudentSearch("");
    setStudentResults([]);
    setStudentSearchError("");
    setEnrollmentMessage("");
  };

  // =====================================
  // SEARCH REGISTERED STUDENTS
  // =====================================

  useEffect(() => {
    let cancelled = false;

    const term = studentSearch.trim();

    if (!selectedClass || term.length < 2) {
      setStudentResults([]);
      setSearchingStudents(false);
      setStudentSearchError("");
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        setSearchingStudents(true);
        setStudentSearchError("");

        const results = await searchStudents(term);

        if (!cancelled) {
          setStudentResults(results);
        }
      } catch (err) {
        console.error("Student search error:", err);

        if (!cancelled) {
          setStudentResults([]);
          setStudentSearchError(
            err.message || "Unable to search students."
          );
        }
      } finally {
        if (!cancelled) {
          setSearchingStudents(false);
        }
      }
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [studentSearch, selectedClass?.id]);

  // =====================================
  // LOAD ROSTER WHEN CLASS IS SELECTED
  // =====================================

  useEffect(() => {
    if (selectedClass?.id) {
      setRoster([]);
      loadClassRoster(selectedClass.id);
    } else {
      setRoster([]);
      setRosterError("");
    }
  }, [selectedClass?.id]);

  // =====================================
  // MANUALLY ENROLL STUDENT
  // =====================================

  const handleManualEnrollment = async (student) => {
    const currentUser = auth.currentUser;

    if (!currentUser || !selectedClass) {
      setEnrollmentMessage("Your session has expired. Please log in again.");
      return;
    }

    try {
      setEnrollingStudentId(student.studentId);
      setEnrollmentMessage("");

      await assignStudentToClass(
        currentUser.uid,
        selectedClass.id,
        student.studentId
      );

      setEnrollmentMessage(
        `${student.fullName} has been successfully enrolled.`
      );

      // Refresh class enrollment counts.
      const updatedClasses = await loadClasses(true);

      if (updatedClasses) {
        const updatedSelectedClass = updatedClasses.find(
          (item) => item.id === selectedClass.id
        );

        if (updatedSelectedClass) {
          setSelectedClass(updatedSelectedClass);
        }
      }

      // Refresh roster.
      await loadClassRoster(selectedClass.id);

      // Remove successfully enrolled student from results.
      setStudentResults((previous) =>
        previous.filter(
          (item) => item.studentId !== student.studentId
        )
      );

    } catch (err) {
      console.error("Manual enrollment error:", err);

      setEnrollmentMessage(
        err.message || "Unable to enroll this student. Please try again."
      );
    } finally {
      setEnrollingStudentId("");
    }
  };

  const handleRemoveStudent = async (student) => {
    if (!selectedClass || removingStudentId) return;
    if (!window.confirm(`Remove ${student.fullName} from ${selectedClass.className}?`)) return;

    const currentUser = auth.currentUser;
    if (!currentUser) {
      setRosterActionMessage("Your session has expired. Please log in again.");
      return;
    }

    try {
      setRemovingStudentId(student.studentId);
      setRosterActionMessage("");
      await removeStudentFromClass(currentUser.uid, selectedClass.id, student.enrollmentId);
      setRoster((previous) => previous.filter(
        (item) => item.enrollmentId !== student.enrollmentId
      ));
      setRosterActionMessage(`${student.fullName} was removed from this class.`);
      const updatedClasses = await loadClasses(true);
      const updatedSelectedClass = updatedClasses?.find(
        (item) => item.id === selectedClass.id
      );
      if (updatedSelectedClass) setSelectedClass(updatedSelectedClass);
    } catch (err) {
      setRosterActionMessage(err.message || "Unable to remove this student.");
    } finally {
      setRemovingStudentId("");
    }
  };

  // =====================================
  // SEARCH AND FILTER CLASSES
  // =====================================

  const filteredClasses = classes.filter((item) => {
    const className = item.className || "";
    const itemId = item.id || "";

    const matchesSearch =
      className.toLowerCase().includes(search.toLowerCase()) ||
      itemId.toLowerCase().includes(search.toLowerCase()) ||
      (item.section || "").toLowerCase().includes(search.toLowerCase());

    const matchesGrade =
      gradeFilter === "All Grades" ||
      item.gradeLevel === gradeFilter;

    return matchesSearch && matchesGrade;
  });

  // =====================================
  // SUMMARY STATISTICS
  // =====================================

  const totalStudents = classes.reduce(
    (total, item) => total + (item.students || 0),
    0
  );

  const activeClasses = classes.filter(
    (item) => item.status === "Active"
  ).length;

  const gradeLevels = new Set(
    classes.map((item) => item.gradeLevel).filter(Boolean)
  ).size;

  const gradeOptions = [
    "All Grades",
    "Grade 7",
    "Grade 8",
    "Grade 9",
    "Grade 10",
  ];

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="class-management-page">

      {/* PAGE HEADER */}
      <div className="class-page-header">
        <div>
          <span className="class-page-label">TEACHER PORTAL</span>
          <h1>Class Management</h1>
          <p>
            Manage your class sections and monitor student enrollment.
          </p>
        </div>

        <button
          className="class-primary-btn"
          type="button"
          onClick={openCreateModal}
        >
          <span>+</span> Create Class
        </button>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="class-empty-state">
          {error}
          <button
            type="button"
            onClick={() => loadClasses(true)}
            style={{ marginLeft: "12px" }}
          >
            Try Again
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="class-stats-grid">

        <div className="class-stat-card">
          <div className="class-stat-icon blue">▤</div>
          <div>
            <p>Total Classes</p>
            <h2>{classes.length}</h2>
            <span>Registered sections</span>
          </div>
        </div>

        <div className="class-stat-card">
          <div className="class-stat-icon orange">♙</div>
          <div>
            <p>Total Students</p>
            <h2>{totalStudents}</h2>
            <span>Across all classes</span>
          </div>
        </div>

        <div className="class-stat-card">
          <div className="class-stat-icon teal">✓</div>
          <div>
            <p>Active Classes</p>
            <h2>{activeClasses}</h2>
            <span>Currently active</span>
          </div>
        </div>

        <div className="class-stat-card">
          <div className="class-stat-icon purple">▣</div>
          <div>
            <p>Grade Levels</p>
            <h2>{gradeLevels}</h2>
            <span>Grades 7 to 10</span>
          </div>
        </div>

      </div>

      {/* CLASS LIST */}
      <div className="class-list-card">

        <div className="class-list-heading">
          <div>
            <h2>Class Sections</h2>
            <p>View and manage your assigned classes.</p>
          </div>

          <button
            type="button"
            className="class-view-btn"
            onClick={() => loadClasses(true)}
            disabled={refreshing}
          >
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <span className="class-count">
            {filteredClasses.length} classes
          </span>
        </div>

        {/* FILTER TOOLBAR */}
        <div className="class-filter-toolbar">

          <div className="class-search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search class, ID, or section..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
          >
            {gradeOptions.map((grade) => (
              <option key={grade} value={grade}>
                {grade}
              </option>
            ))}
          </select>

        </div>

        {/* CLASS TABLE */}
        <div className="class-table-wrapper">
          <table className="class-table">

            <thead>
              <tr>
                <th>CLASS ID</th>
                <th>CLASS SECTION</th>
                <th>SUBJECT</th>
                <th>STUDENTS</th>
                <th>ROOM</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="class-empty-state">
                    Loading your classes...
                  </td>
                </tr>
              ) : filteredClasses.length > 0 ? (
                filteredClasses.map((item) => (
                  <tr key={item.id}>

                    <td className="class-id">
                      {item.id.slice(0, 10)}...
                    </td>

                    <td>
                      <div className="class-name-cell">
                        <div className="class-avatar">
                          {(item.gradeLevel || "").replace(
                            "Grade ",
                            "G"
                          )}
                        </div>

                        <div>
                          <strong>{item.className}</strong>
                          <span>
                            {item.section || "No section specified"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>English</td>

                    <td>
                      <span className="student-count">
                        ♙ {item.students} students
                      </span>
                    </td>

                    <td>—</td>

                    <td>
                      <span className="class-status">
                        {item.status}
                      </span>
                    </td>

                    <td>
                      <div className="class-row-actions">
                        <button
                          type="button"
                          className="class-view-btn"
                          onClick={() => {
                            setCopiedCode(false);
                            setEditingDetails(false);
                            resetStudentSearch();
                            setSelectedClass(item);
                          }}
                        >
                          View Details
                        </button>
                        <button
                          type="button"
                          className="class-view-btn"
                          onClick={() => {
                            setCopiedCode(false);
                            resetStudentSearch();
                            openClassEditor(item);
                          }}
                        >
                          Edit
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="class-empty-state">
                    {classes.length === 0
                      ? "You haven't created any classes yet."
                      : "No classes found. Try another search or grade filter."}
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* =====================================
          CREATE CLASS MODAL
      ===================================== */}

      {showCreateModal && (
        <div
          className="class-modal-overlay"
          onClick={() => {
            if (!creating) setShowCreateModal(false);
          }}
        >
          <div
            className="class-details-modal create-class-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="class-modal-header">
              <div>
                <span>CLASS MANAGEMENT</span>
                <h2>Create New Class</h2>
              </div>

              <button
                type="button"
                disabled={creating}
                onClick={() => setShowCreateModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateClass}>

              <div className="create-class-description">
                Enter the details below to create a new class section.
                An enrollment code will automatically be generated.
              </div>

              {createError && (
                <div className="create-class-error">
                  {createError}
                </div>
              )}

              <div className="create-class-form">

                <div className="create-class-field full-width">
                  <label htmlFor="className">
                    Class Name <span>*</span>
                  </label>

                  <input
                    id="className"
                    type="text"
                    name="className"
                    placeholder="e.g. English Reading Class"
                    value={classForm.className}
                    onChange={handleFormChange}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="create-class-field">
                  <label htmlFor="gradeLevel">
                    Grade Level <span>*</span>
                  </label>

                  <select
                    id="gradeLevel"
                    name="gradeLevel"
                    value={classForm.gradeLevel}
                    onChange={handleFormChange}
                    required
                  >
                    <option value="">Select Grade</option>
                    <option value="Grade 7">Grade 7</option>
                    <option value="Grade 8">Grade 8</option>
                    <option value="Grade 9">Grade 9</option>
                    <option value="Grade 10">Grade 10</option>
                  </select>
                </div>

                <div className="create-class-field">
                  <label htmlFor="section">
                    Section <span>*</span>
                  </label>

                  <input
                    id="section"
                    type="text"
                    name="section"
                    placeholder="e.g. Section A"
                    value={classForm.section}
                    onChange={handleFormChange}
                    maxLength={50}
                    required
                  />
                </div>

                <div className="create-class-field full-width">
                  <label htmlFor="schoolYear">
                    School Year <span>*</span>
                  </label>

                  <input
                    id="schoolYear"
                    type="text"
                    name="schoolYear"
                    placeholder="e.g. 2026-2027"
                    value={classForm.schoolYear}
                    onChange={handleFormChange}
                    maxLength={20}
                    required
                  />
                </div>

              </div>

              <div className="create-class-note">
                <strong>Enrollment Code</strong>
                <p>
                  A unique six-character code will be generated
                  automatically after the class is created.
                </p>
              </div>

              <div className="class-modal-footer">

                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={creating}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="class-primary-btn"
                  disabled={creating}
                >
                  {creating ? "Creating Class..." : "Create Class"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* =====================================
          CLASS DETAILS MODAL
      ===================================== */}

      {selectedClass && (
        <div
          className="class-modal-overlay"
          onClick={() => {
            setSelectedClass(null);
            resetStudentSearch();
          }}
        >
          <div
            className="class-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="class-modal-header">
              <div>
                <span>CLASS INFORMATION</span>
                <h2>{selectedClass.className}</h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedClass(null);
                  resetStudentSearch();
                }}
              >
                ×
              </button>
            </div>

            {/* CLASS INFORMATION */}
            {editingDetails ? (
              <form className="create-class-form" onSubmit={handleUpdateClassDetails}>
                {detailsError && <div className="create-class-error">{detailsError}</div>}
                <div className="create-class-field full-width">
                  <label htmlFor="editClassName">Class Name <span>*</span></label>
                  <input id="editClassName" name="className" value={classForm.className} onChange={handleFormChange} required />
                </div>
                <div className="create-class-field">
                  <label htmlFor="editGradeLevel">Grade Level <span>*</span></label>
                  <select id="editGradeLevel" name="gradeLevel" value={classForm.gradeLevel} onChange={handleFormChange} required>
                    <option value="">Select grade level</option>
                    {["Grade 7", "Grade 8", "Grade 9", "Grade 10"].map((grade) => <option key={grade} value={grade}>{grade}</option>)}
                  </select>
                </div>
                <div className="create-class-field">
                  <label htmlFor="editSection">Section <span>*</span></label>
                  <input id="editSection" name="section" value={classForm.section} onChange={handleFormChange} required />
                </div>
                <div className="create-class-field full-width">
                  <label htmlFor="editSchoolYear">School Year <span>*</span></label>
                  <input id="editSchoolYear" name="schoolYear" value={classForm.schoolYear} onChange={handleFormChange} required />
                </div>
                <div className="class-modal-footer">
                  <button type="button" onClick={() => { setEditingDetails(false); setDetailsError(""); }}>Cancel</button>
                  <button type="submit" className="class-primary-btn" disabled={savingDetails}>{savingDetails ? "Saving..." : "Save Changes"}</button>
                </div>
              </form>
            ) : <div className="class-modal-details">

              <div>
                <span>Class ID</span>
                <strong>{selectedClass.id}</strong>
              </div>

              <div>
                <span>Grade Level</span>
                <strong>{selectedClass.gradeLevel}</strong>
              </div>

              <div>
                <span>Section</span>
                <strong>{selectedClass.section}</strong>
              </div>

              <div>
                <span>Subject</span>
                <strong>English</strong>
              </div>

              <div>
                <span>School Year</span>
                <strong>{selectedClass.schoolYear || "—"}</strong>
              </div>

              <div>
                <span>Enrolled Students</span>
                <strong>{selectedClass.students} students</strong>
              </div>

              <div className="class-enrollment-code-info">
                <span>Enrollment Code</span>

                <strong className="enrollment-code-value">
                  {selectedClass.enrollmentCode || "—"}
                </strong>

                <div className="enrollment-code-actions">
                  <button
                    type="button"
                    onClick={handleCopyEnrollmentCode}
                    disabled={!selectedClass.enrollmentCode}
                    className="enrollment-copy-btn"
                  >
                    {copiedCode ? "✓ Copied!" : "Copy Code"}
                  </button>

                  <button
                    type="button"
                    onClick={handleShareEnrollmentCode}
                    disabled={
                      !selectedClass.enrollmentCode || sharingCode
                    }
                    className="enrollment-share-btn"
                  >
                    {sharingCode ? "Sharing..." : "Share Code"}
                  </button>
                </div>
              </div>

              <div>
                <span>Class Status</span>
                <strong className="class-status">
                  {selectedClass.status}
                </strong>
              </div>

            </div>}

            {!editingDetails && (
              <div className="class-modal-footer">
                <button type="button" className="class-primary-btn" onClick={openClassEditor}>Edit Class Details</button>
              </div>
            )}

            {/* STUDENT INSTRUCTIONS */}
            <div className="enrollment-instructions">
              <div className="enrollment-instructions-heading">
                <span className="enrollment-info-icon">i</span>
                <strong>How Students Can Join</strong>
              </div>

              <ol>
                <li>Log in to their ReadRight student account.</li>
                <li>Open the class enrollment or Join Class feature.</li>
                <li>
                  Enter the six-character enrollment code provided by
                  their teacher.
                </li>
                <li>Submit the code to join the class.</li>
              </ol>

              <p>
                Only share this enrollment code with students who are
                supposed to join this class.
              </p>
            </div>

            {/* =====================================
                ENROLLED STUDENTS / CLASS ROSTER
            ===================================== */}

              <div className="class-roster-section">

              <div className="class-roster-heading">
                <div>
                  <h3>Enrolled Students</h3>
                  <p>
                    Students currently registered in this class.
                  </p>
                </div>

                <button
                  type="button"
                  className="class-view-btn"
                  onClick={() => loadClassRoster(selectedClass.id)}
                  disabled={loadingRoster}
                >
                  {loadingRoster ? "Loading..." : "Refresh Roster"}
                </button>
              </div>

              <div className="class-roster-count">
                <strong>{roster.length}</strong>
                <span>
                  {roster.length === 1
                    ? "Enrolled Student"
                    : "Enrolled Students"}
                </span>
              </div>

              {rosterActionMessage && (
                <p className="roster-action-message" role="status">
                  {rosterActionMessage}
                </p>
              )}

              {loadingRoster ? (
                <div className="class-roster-empty">
                  Loading enrolled students...
                </div>
              ) : rosterError ? (
                <div className="class-roster-error">
                  {rosterError}

                  <button
                    type="button"
                    onClick={() => loadClassRoster(selectedClass.id)}
                  >
                    Try Again
                  </button>
                </div>
              ) : roster.length === 0 ? (
                <div className="class-roster-empty">
                  <strong>No students enrolled yet.</strong>
                  <p>
                    Students who join using the class code or manual
                    enrollment will appear here.
                  </p>
                </div>
              ) : (
                <div className="class-roster-table-wrapper">

                  <table className="class-roster-table">

                    <thead>
                      <tr>
                        <th>STUDENT</th>
                        <th>CLASS GRADE & SECTION</th>
                        <th>ENROLLMENT METHOD</th>
                        <th>DATE ENROLLED</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>

                    <tbody>
                      {roster.map((student) => (
                        <tr key={student.enrollmentId}>

                          <td>
                            <div className="roster-student-cell">

                              <div className="roster-student-avatar">
                                {(student.firstName || "S")
                                  .charAt(0)
                                  .toUpperCase()}
                              </div>

                              <div>
                                <strong>{student.fullName}</strong>
                                <span>
                                  {student.email || "No email available"}
                                </span>
                              </div>

                            </div>
                          </td>

                          <td>
                            <div className="roster-grade-section">
                              <strong>
                                {student.classGradeLevel || selectedClass.gradeLevel || "Not specified"}
                              </strong>
                              <span>
                                {student.classSection || selectedClass.section || "No section"}
                              </span>
                            </div>
                          </td>

                          <td>
                            <span
                              className={`roster-method ${
                                student.enrollmentMethod === "manual"
                                  ? "manual"
                                  : "code"
                              }`}
                            >
                              {student.enrollmentMethod === "manual"
                                ? "Manual"
                                : student.enrollmentMethod === "class_code"
                                ? "Class Code"
                                : "Unknown"}
                            </span>
                          </td>

                          <td>
                            {student.enrolledAt
                              ? new Date(
                                  student.enrolledAt
                                ).toLocaleDateString("en-PH", {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                })
                              : "—"}
                          </td>

                          <td>
                            <button
                              type="button"
                              className="roster-remove-btn"
                              onClick={() => handleRemoveStudent(student)}
                              disabled={Boolean(removingStudentId)}
                              title={`Remove ${student.fullName} from this class`}
                            >
                              {removingStudentId === student.studentId ? "Removing..." : "Remove"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>

                  </table>

                </div>
              )}

            </div>

            {/* =====================================
                MANUAL STUDENT ENROLLMENT
            ===================================== */}

            <div className="manual-enrollment-section">

              <div className="manual-enrollment-heading">
                <div>
                  <h3>Manually Enroll Students</h3>
                  <p>
                    Search for registered student accounts and add
                    them directly to this class.
                  </p>
                </div>
              </div>

              <div className="manual-student-search">
                <span>⌕</span>

                <input
                  type="text"
                  placeholder="Search student by name or email..."
                  value={studentSearch}
                  onChange={(e) => {
                    setStudentSearch(e.target.value);
                    setEnrollmentMessage("");
                  }}
                />

                {studentSearch && (
                  <button
                    type="button"
                    onClick={resetStudentSearch}
                    aria-label="Clear student search"
                  >
                    ×
                  </button>
                )}
              </div>

              <p className="manual-search-hint">
                Enter at least two characters to search.
              </p>

              {searchingStudents && (
                <div className="manual-enrollment-feedback">
                  Searching registered students...
                </div>
              )}

              {studentSearchError && (
                <div className="manual-enrollment-error">
                  {studentSearchError}
                </div>
              )}

              {enrollmentMessage && (
                <div className="manual-enrollment-feedback">
                  {enrollmentMessage}
                </div>
              )}

              {!searchingStudents &&
                !studentSearchError &&
                studentSearch.trim().length >= 2 &&
                studentResults.length === 0 && (
                  <div className="manual-enrollment-empty">
                    No matching students found.
                  </div>
                )}

              {studentResults.length > 0 && (
                <div className="manual-student-results">

                  {studentResults.map((student) => (
                    <div
                      className="manual-student-result"
                      key={student.studentId}
                    >

                      <div className="manual-student-avatar">
                        {(student.firstName || "S")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="manual-student-info">
                        <strong>
                          {student.fullName ||
                            `${student.firstName || ""} ${student.lastName || ""}`.trim()}
                        </strong>

                        <span>{student.email}</span>

                        <small>
                          Profile: {student.gradeLevel || "Grade not specified"}
                          {student.section
                            ? ` • ${student.section}`
                            : ""}
                        </small>
                      </div>

                      <button
                        type="button"
                        className="manual-enroll-btn"
                        onClick={() =>
                          handleManualEnrollment(student)
                        }
                        disabled={
                          enrollingStudentId !== "" ||
                          selectedClass.status !== "Active"
                        }
                      >
                        {enrollingStudentId === student.studentId
                          ? "Enrolling..."
                          : "Enroll Student"}
                      </button>

                    </div>
                  ))}

                </div>
              )}

            </div>

            {/* MODAL FOOTER */}
            <div className="class-modal-footer">

              <button
                type="button"
                onClick={() => {
                  setSelectedClass(null);
                  resetStudentSearch();
                }}
              >
                Close
              </button>

              <button
                type="button"
                className="class-primary-btn"
                onClick={() => {
                  setSelectedClass(null);
                  resetStudentSearch();
                  navigate("/teacher/students");
                }}
              >
                View Student Management
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default ClassManagement;
