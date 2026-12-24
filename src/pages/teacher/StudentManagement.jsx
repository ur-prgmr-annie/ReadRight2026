
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";

import { getTeacherStudents } from "../../firebase/classService";

import {
  Search,
  Users,
  UserCheck,
  UserX,
  Eye,
  Mail,
  Filter,
  Download,
  RefreshCw,
  X
} from "lucide-react";

import "./StudentManagement.css";

function StudentManagement() {
  const { currentUser } = useAuth();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [selectedStudent, setSelectedStudent] = useState(null);

  // =====================================
  // LOAD TEACHER STUDENTS
  // =====================================

  const loadStudents = useCallback(async (isRefresh = false) => {
    if (!currentUser?.uid) {
      setStudents([]);
      setLoading(false);
      return;
    }

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const result = await getTeacherStudents(currentUser.uid);

      setStudents(result);

    } catch (err) {
      console.error("Error loading students:", err);
      setError(err.message || "Unable to load students.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser?.uid]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  // =====================================
  // FILTER STUDENTS
  // =====================================

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const fullName = student.fullName || "";
      const email = student.email || "";
      const studentId = student.studentId || "";

      const matchesSearch =
        fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        studentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesGrade =
        gradeFilter === "All Grades" ||
        student.classes.some((classItem) => classItem.gradeLevel === gradeFilter);

      const status = student.studentStatus || "unknown";

      const matchesStatus =
        statusFilter === "All Status" ||
        status.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesGrade && matchesStatus;
    });
  }, [students, searchTerm, gradeFilter, statusFilter]);

  // =====================================
  // STATISTICS
  // =====================================

  const activeCount = students.filter(
    (student) =>
      student.studentStatus?.toLowerCase() === "active"
  ).length;

  const inactiveCount = students.filter(
    (student) =>
      student.studentStatus?.toLowerCase() !== "active"
  ).length;

  const totalStudents = students.length;

  // =====================================
  // EXPORT STUDENTS
  // =====================================

  const handleExport = () => {
    if (filteredStudents.length === 0) {
      setError("There are no student records to export.");
      return;
    }

    const headers = [
      "Student ID",
      "Full Name",
      "Email",
      "Grade Level",
      "Section",
      "Account Status",
      "Classes"
    ];

    const rows = filteredStudents.map((student) => [
      student.studentId,
      student.fullName,
      student.email,
      student.classes.map((item) => item.gradeLevel).join("; "),
      student.classes.map((item) => item.section).join("; "),
      student.studentStatus,
      student.classes.map((item) => item.className).join("; ")
    ]);

    const csvContent = [
      headers,
      ...rows
    ]
      .map((row) =>
        row.map((value) =>
          `"${String(value ?? "").replace(/"/g, '""')}"`
        ).join(",")
      )
      .join("\n");

    const blob = new Blob(
      ["\uFEFF" + csvContent],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ReadRight-Student-Management.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // =====================================
  // STUDENT INITIALS
  // =====================================

  const getInitials = (name) => {
    return (name || "Student")
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  // =====================================
  // LOADING STATE
  // =====================================

  if (loading) {
    return (
      <div className="student-management-page">
        <div className="sm-loading-state">
          <RefreshCw size={24} className="refresh-spinning" />
          <p>Loading student records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="student-management-page">

      {/* PAGE HEADER */}
      <div className="sm-page-header">
        <div>
          <span className="sm-eyebrow">TEACHER PORTAL</span>
          <h1>Student Management</h1>
          <p>
            View and monitor students enrolled in your classes.
          </p>
        </div>

        <div className="sm-header-actions">
          <button
            className="sm-secondary-button"
            onClick={handleExport}
          >
            <Download size={17} />
            Export
          </button>

          <button
            className="sm-secondary-button"
            onClick={() => loadStudents(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "refresh-spinning" : ""}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="sm-error-message">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <div className="sm-stats-grid">

        <div className="sm-stat-card">
          <div className="sm-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <span>Total Students</span>
            <h2>{totalStudents}</h2>
            <small>Unique enrolled students</small>
          </div>
        </div>

        <div className="sm-stat-card">
          <div className="sm-stat-icon teal">
            <UserCheck size={22} />
          </div>
          <div>
            <span>Active Students</span>
            <h2>{activeCount}</h2>
            <small>Active accounts</small>
          </div>
        </div>

        <div className="sm-stat-card">
          <div className="sm-stat-icon orange">
            <UserX size={22} />
          </div>
          <div>
            <span>Inactive Students</span>
            <h2>{inactiveCount}</h2>
            <small>Non-active accounts</small>
          </div>
        </div>

        <div className="sm-stat-card">
          <div className="sm-stat-icon purple">
            <Users size={22} />
          </div>
          <div>
            <span>Total Classes</span>
            <h2>
              {new Set(
                students.flatMap((student) =>
                  student.classes.map((item) => item.classId)
                )
              ).size}
            </h2>
            <small>Your classes with enrolled students</small>
          </div>
        </div>

      </div>

      {/* STUDENT TABLE */}
      <section className="sm-table-panel">

        <div className="sm-table-heading">
          <div>
            <h2>Registered Students</h2>
            <p>Manage and monitor your enrolled students.</p>
          </div>

          <span className="sm-record-count">
            {filteredStudents.length} students found
          </span>
        </div>

        {/* FILTERS */}
        <div className="sm-filter-toolbar">

          <div className="sm-search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name, ID, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="sm-filter-group">
            <Filter size={17} />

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

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option>All Status</option>
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </div>

        </div>

        {/* TABLE */}
        <div className="sm-table-wrapper">
          <table className="sm-table">
            <thead>
              <tr>
                <th>STUDENT</th>
                <th>STUDENT ID</th>
                <th>ENROLLED CLASS GRADE & SECTION</th>
                <th>ENROLLED CLASSES</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.studentId}>
                  <td>
                    <div className="sm-student-info">
                      <div className="sm-student-avatar">
                        {getInitials(student.fullName)}
                      </div>

                      <div>
                        <strong>{student.fullName}</strong>
                        <small>{student.email || "No email available"}</small>
                      </div>
                    </div>
                  </td>

                  <td>{student.studentId}</td>

                  <td>
                    <div className="sm-grade-info">
                      <strong>
                        {student.classes.length === 1
                          ? student.classes[0].gradeLevel || "Grade not specified"
                          : `${student.classes.length} enrolled classes`}
                      </strong>
                      <small>
                        {student.classes
                          .map((classItem) => `${classItem.gradeLevel || "Grade not specified"} - ${classItem.section || "No section"}`)
                          .join(", ")}
                      </small>
                    </div>
                  </td>

                  <td>
                    <div className="sm-grade-info">
                      <strong>{student.classes.length}</strong>
                      <small>
                        {student.classes.length === 1
                          ? "Class"
                          : "Classes"}
                      </small>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`sm-status ${
                        student.studentStatus?.toLowerCase() === "active"
                          ? "active"
                          : "inactive"
                      }`}
                    >
                      {student.studentStatus || "Unknown"}
                    </span>
                  </td>

                  <td>
                    <button
                      className="sm-view-button"
                      onClick={() => setSelectedStudent(student)}
                      title="View student details"
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="6" className="sm-empty-state">
                    {students.length === 0
                      ? "No students are currently enrolled in your classes."
                      : "No students found. Try changing your search or filters."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </section>

      {/* STUDENT DETAILS MODAL */}
      {selectedStudent && (
        <div
          className="sm-modal-overlay"
          onClick={() => setSelectedStudent(null)}
        >
          <div
            className="sm-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="sm-modal-close"
              onClick={() => setSelectedStudent(null)}
            >
              ×
            </button>

            <div className="sm-modal-avatar">
              {getInitials(selectedStudent.fullName)}
            </div>

            <h2>{selectedStudent.fullName}</h2>
            <p className="sm-modal-email">
              {selectedStudent.email || "No email available"}
            </p>

            <div className="sm-detail-list">
              <div>
                <span>Student ID</span>
                <strong>{selectedStudent.studentId}</strong>
              </div>

              <div>
                <span>Enrolled Class Sections</span>
                <strong>
                  {selectedStudent.classes
                    .map((classItem) => `${classItem.gradeLevel || "Grade not specified"} - ${classItem.section || "No section"}`)
                    .join(", ") || "No enrolled classes"}
                </strong>
              </div>

              <div>
                <span>Account Status</span>
                <strong>{selectedStudent.studentStatus || "Unknown"}</strong>
              </div>

              <div>
                <span>Enrollment Method</span>
                <strong>{selectedStudent.enrollmentMethod}</strong>
              </div>

              <div>
                <span>Enrolled Classes</span>
                <strong>{selectedStudent.classes.length}</strong>
              </div>
            </div>

            <div className="sm-student-classes">
              <h3>Enrolled Classes</h3>

              {selectedStudent.classes.map((classItem) => (
                <div
                  className="sm-student-class-item"
                  key={classItem.classId}
                >
                  <strong>{classItem.className}</strong>
                  <small>
                    {classItem.gradeLevel} - {classItem.section}
                  </small>
                </div>
              ))}
            </div>

            {selectedStudent.email && (
              <button
                className="sm-primary-button sm-modal-button"
                onClick={() => {
                  window.location.href = `mailto:${selectedStudent.email}`;
                }}
              >
                <Mail size={16} />
                Contact Student
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default StudentManagement;
