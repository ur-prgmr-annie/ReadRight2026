
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  GraduationCap,
  Users,
  UserCheck,
  UserX,
  Eye,
  Edit,
  X,
  Filter,
  RefreshCw,
} from "lucide-react";

import {
  getAdminStudents,
  updateStudentProfile,
  updateStudentStatus,
} from "../../firebase/studentService";

import "./StudentManagement.css";

const GRADES = ["Grade 7", "Grade 8", "Grade 9", "Grade 10"];

const formatDate = (date) => {
  if (!date) return "—";

  const validDate = date instanceof Date ? date : new Date(date);

  if (Number.isNaN(validDate.getTime())) return "—";

  return validDate.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    gradeLevel: "",
    section: "",
    phone: "",
    address: "",
    status: "active",
  });

  // =====================================
  // LOAD STUDENTS FROM FIRESTORE
  // =====================================

  const loadStudents = async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const result = await getAdminStudents();
      setStudents(result);
    } catch (err) {
      console.error("Unable to load students:", err);
      setError(err.message || "Unable to retrieve student records.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredStudents = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return students.filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(search) ||
        student.email.toLowerCase().includes(search) ||
        student.id.toLowerCase().includes(search);

      const matchesGrade =
        gradeFilter === "All" ||
        student.gradeLevel === gradeFilter;

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && student.status === "active") ||
        (statusFilter === "Suspended" && student.status === "suspended");

      return matchesSearch && matchesGrade && matchesStatus;
    });
  }, [students, searchTerm, gradeFilter, statusFilter]);

  // =====================================
  // SUMMARY COUNTS
  // =====================================

  const activeStudents = students.filter(
    (student) => student.status === "active"
  ).length;

  const suspendedStudents = students.filter(
    (student) => student.status === "suspended"
  ).length;

  const gradeCounts = GRADES.reduce((counts, grade) => {
    counts[grade] = students.filter(
      (student) => student.gradeLevel === grade
    ).length;

    return counts;
  }, {});

  // =====================================
  // EDIT STUDENT
  // =====================================

  const openEditModal = (student) => {
    setSelectedStudent(null);
    setEditingStudent(student);

    setFormData({
      firstName: student.firstName,
      lastName: student.lastName,
      gradeLevel: student.gradeLevel,
      section: student.section,
      phone: student.phone || "",
      address: student.address || "",
      status: student.status,
    });

    setError("");
    setSuccessMessage("");
  };

  const closeEditModal = () => {
    if (saving) return;

    setEditingStudent(null);
    setFormData({
      firstName: "",
      lastName: "",
      gradeLevel: "",
      section: "",
      phone: "",
      address: "",
      status: "active",
    });
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveStudent = async (event) => {
    event.preventDefault();

    if (!editingStudent) return;

    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      const profileUpdates = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        gradeLevel: formData.gradeLevel,
        section: formData.section.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
      };

      await updateStudentProfile(editingStudent.id, profileUpdates);

      if (formData.status !== editingStudent.status) {
        await updateStudentStatus(
          editingStudent.id,
          formData.status
        );
      }

      setSuccessMessage("Student information updated successfully.");
      setEditingStudent(null);

      await loadStudents(true);
    } catch (err) {
      console.error("Unable to update student:", err);
      setError(err.message || "Unable to update student information.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // VIEW STUDENT
  // =====================================

  const openStudentDetails = (student) => {
    setSelectedStudent(student);
  };

  const closeStudentDetails = () => {
    setSelectedStudent(null);
  };

  // =====================================
  // STATUS LABEL
  // =====================================

  const getStatusLabel = (status) => {
    if (status === "active") return "Active";
    if (status === "suspended") return "Suspended";

    return status || "Unknown";
  };

  return (
    <div className="admin-students-page">

      {/* PAGE HEADER */}
      <div className="admin-students-header">
        <div>
          <span className="admin-students-breadcrumb">
            Administration / Student Management
          </span>

          <h1>Student Management</h1>

          <p>
            Manage registered student accounts, grade levels, and
            enrollment information.
          </p>
        </div>

        <button
          className="admin-students-add-btn"
          type="button"
          onClick={() => loadStudents(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={18}
            className={refreshing ? "admin-students-refreshing" : ""}
          />
          {refreshing ? "Refreshing..." : "Refresh Records"}
        </button>
      </div>

      {/* FEEDBACK */}
      {error && (
        <div className="admin-students-notice">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="admin-students-notice">
          {successMessage}
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="admin-students-stats">

        <div className="admin-student-stat-card">
          <div className="admin-student-stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Total Students</span>
            <h2>{students.length}</h2>
            <small>Registered student accounts</small>
          </div>
        </div>

        <div className="admin-student-stat-card">
          <div className="admin-student-stat-icon teal">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Active Students</span>
            <h2>{activeStudents}</h2>
            <small>Currently active accounts</small>
          </div>
        </div>

        <div className="admin-student-stat-card">
          <div className="admin-student-stat-icon orange">
            <UserX size={21} />
          </div>
          <div>
            <span>Suspended Students</span>
            <h2>{suspendedStudents}</h2>
            <small>Accounts with restricted access</small>
          </div>
        </div>

        <div className="admin-student-stat-card">
          <div className="admin-student-stat-icon purple">
            <GraduationCap size={21} />
          </div>
          <div>
            <span>Grade Levels</span>
            <h2>4</h2>
            <small>Grades 7 to 10</small>
          </div>
        </div>

      </div>

      {/* GRADE LEVEL OVERVIEW */}
      <div className="admin-grade-overview">
        <div className="admin-grade-overview-header">
          <div>
            <h2>Students by Grade Level</h2>
            <p>Distribution of registered students.</p>
          </div>
        </div>

        <div className="admin-grade-overview-grid">
          {Object.entries(gradeCounts).map(([grade, count]) => (
            <div className="admin-grade-card" key={grade}>
              <span>{grade}</span>
              <h3>{count}</h3>
              <small>Students enrolled</small>
            </div>
          ))}
        </div>
      </div>

      {/* STUDENT RECORDS */}
      <div className="admin-students-card">

        <div className="admin-students-card-header">
          <div>
            <h2>Student Records</h2>
            <p>View and manage all registered students.</p>
          </div>

          <span className="admin-students-count">
            {filteredStudents.length} students found
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-students-toolbar">

          <div className="admin-students-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search student name, email, or ID..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="admin-students-filter">
            <Filter size={16} />

            <select
              value={gradeFilter}
              onChange={(event) => setGradeFilter(event.target.value)}
            >
              <option value="All">All Grades</option>
              {GRADES.map((grade) => (
                <option key={grade} value={grade}>
                  {grade}
                </option>
              ))}
            </select>
          </div>

          <div className="admin-students-filter">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>

        </div>

        {/* STUDENT TABLE */}
        <div className="admin-students-table-wrapper">
          <table className="admin-students-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Student ID</th>
                <th>Grade Level</th>
                <th>Section</th>
                <th>Enrollment Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="admin-students-empty">
                    Loading student records...
                  </td>
                </tr>
              ) : filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className="admin-student-name-cell">
                        <div className="admin-student-avatar">
                          {getInitials(student.name)}
                        </div>

                        <div>
                          <strong>{student.name || "Unnamed Student"}</strong>
                          <span>{student.email}</span>
                        </div>
                      </div>
                    </td>

                    <td title={student.id}>
                      {student.id.slice(0, 10)}...
                    </td>

                    <td>{student.gradeLevel || "—"}</td>
                    <td>{student.section || "—"}</td>
                    <td>{formatDate(student.enrollmentDate)}</td>

                    <td>
                      <span
                        className={`admin-student-status ${
                          student.status === "active"
                            ? "active"
                            : "inactive"
                        }`}
                      >
                        <span></span>
                        {getStatusLabel(student.status)}
                      </span>
                    </td>

                    <td>
                      <div className="admin-student-actions">
                        <button
                          type="button"
                          title="View Student"
                          onClick={() => openStudentDetails(student)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          title="Edit Student"
                          onClick={() => openEditModal(student)}
                        >
                          <Edit size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="admin-students-empty">
                    {error
                      ? "Student records could not be loaded."
                      : "No student records found. Try another search or filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* EDIT STUDENT MODAL */}
      {editingStudent && (
        <div className="admin-students-modal-overlay">
          <div className="admin-students-modal">

            <div className="admin-students-modal-header">
              <div>
                <h2>Edit Student</h2>
                <p>Update the student's profile and account status.</p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveStudent}>
              <div className="admin-students-modal-body">

                <div className="admin-students-form-row">
                  <div className="admin-students-form-group">
                    <label>First Name</label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="admin-students-form-group">
                    <label>Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="admin-students-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    value={editingStudent.email}
                    disabled
                  />
                  <small>Email is managed through Firebase Authentication.</small>
                </div>

                <div className="admin-students-form-row">
                  <div className="admin-students-form-group">
                    <label>Grade Level</label>
                    <select
                      name="gradeLevel"
                      value={formData.gradeLevel}
                      onChange={handleInputChange}
                    >
                      <option value="">Select Grade</option>
                      {GRADES.map((grade) => (
                        <option key={grade} value={grade}>
                          {grade}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="admin-students-form-group">
                    <label>Section</label>
                    <input
                      type="text"
                      name="section"
                      placeholder="Enter section"
                      value={formData.section}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="admin-students-form-group">
                  <label>Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    placeholder="Enter phone number"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="admin-students-form-group">
                  <label>Address</label>
                  <input
                    type="text"
                    name="address"
                    placeholder="Enter address"
                    value={formData.address}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="admin-students-form-group">
                  <label>Account Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>

                <div className="admin-students-notice">
                  Suspending an account prevents the student from
                  accessing protected areas of ReadRight. The account
                  record is retained.
                </div>

              </div>

              <div className="admin-students-modal-footer">
                <button
                  type="button"
                  className="admin-students-cancel-btn"
                  onClick={closeEditModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-students-save-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* VIEW STUDENT MODAL */}
      {selectedStudent && (
        <div
          className="admin-students-modal-overlay"
          onClick={closeStudentDetails}
        >
          <div
            className="admin-students-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-students-modal-header">
              <div>
                <h2>Student Details</h2>
                <p>Student enrollment and account information.</p>
              </div>

              <button type="button" onClick={closeStudentDetails}>
                <X size={20} />
              </button>
            </div>

            <div className="admin-student-details">
              <div className="admin-student-details-avatar">
                {getInitials(selectedStudent.name)}
              </div>

              <h3>{selectedStudent.name}</h3>
              <p>{selectedStudent.email}</p>

              <div className="admin-student-details-grid">
                <div>
                  <span>Student ID</span>
                  <strong>{selectedStudent.id}</strong>
                </div>

                <div>
                  <span>Grade Level</span>
                  <strong>{selectedStudent.gradeLevel || "—"}</strong>
                </div>

                <div>
                  <span>Section</span>
                  <strong>{selectedStudent.section || "—"}</strong>
                </div>

                <div>
                  <span>Account Status</span>
                  <strong>{getStatusLabel(selectedStudent.status)}</strong>
                </div>

                <div>
                  <span>Enrollment Date</span>
                  <strong>{formatDate(selectedStudent.enrollmentDate)}</strong>
                </div>

                <div>
                  <span>Phone Number</span>
                  <strong>{selectedStudent.phone || "—"}</strong>
                </div>

                <div>
                  <span>Address</span>
                  <strong>{selectedStudent.address || "—"}</strong>
                </div>
              </div>

              <div className="admin-student-details-actions">
                <button
                  className="admin-students-cancel-btn"
                  type="button"
                  onClick={closeStudentDetails}
                >
                  Close
                </button>

                <button
                  className="admin-students-save-btn"
                  type="button"
                  onClick={() => openEditModal(selectedStudent)}
                >
                  <Edit size={15} />
                  Edit Student
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default StudentManagement;
