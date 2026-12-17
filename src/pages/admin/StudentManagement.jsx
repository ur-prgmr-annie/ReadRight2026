
import React, { useMemo, useState } from "react";
import {
  Search,
  Plus,
  GraduationCap,
  Users,
  UserCheck,
  UserX,
  Eye,
  Edit,
  Trash2,
  X,
  Filter,
} from "lucide-react";
import "./StudentManagement.css";

const initialStudents = [
  {
    id: "STU-2026-001",
    name: "Juan Dela Cruz",
    email: "juan.delacruz@email.com",
    grade: "Grade 7",
    section: "Section A",
    status: "Active",
    enrollmentDate: "2026-06-12",
  },
  {
    id: "STU-2026-002",
    name: "Maria Santos",
    email: "maria.santos@email.com",
    grade: "Grade 8",
    section: "Section B",
    status: "Active",
    enrollmentDate: "2026-06-14",
  },
  {
    id: "STU-2026-003",
    name: "Pedro Reyes",
    email: "pedro.reyes@email.com",
    grade: "Grade 9",
    section: "Section A",
    status: "Inactive",
    enrollmentDate: "2026-06-15",
  },
  {
    id: "STU-2026-004",
    name: "Sofia Ramos",
    email: "sofia.ramos@email.com",
    grade: "Grade 10",
    section: "Section C",
    status: "Active",
    enrollmentDate: "2026-06-16",
  },
  {
    id: "STU-2026-005",
    name: "Mark Villanueva",
    email: "mark.villanueva@email.com",
    grade: "Grade 8",
    section: "Section A",
    status: "Active",
    enrollmentDate: "2026-06-18",
  },
  {
    id: "STU-2026-006",
    name: "Angela Cruz",
    email: "angela.cruz@email.com",
    grade: "Grade 7",
    section: "Section B",
    status: "Active",
    enrollmentDate: "2026-06-20",
  },
  {
    id: "STU-2026-007",
    name: "Daniel Garcia",
    email: "daniel.garcia@email.com",
    grade: "Grade 9",
    section: "Section C",
    status: "Inactive",
    enrollmentDate: "2026-06-21",
  },
  {
    id: "STU-2026-008",
    name: "Isabella Mendoza",
    email: "isabella.mendoza@email.com",
    grade: "Grade 10",
    section: "Section A",
    status: "Active",
    enrollmentDate: "2026-06-22",
  },
];

function StudentManagement() {
  const [students, setStudents] = useState(initialStudents);
  const [searchTerm, setSearchTerm] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentToDelete, setStudentToDelete] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    grade: "Grade 7",
    section: "Section A",
    status: "Active",
  });

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        student.name.toLowerCase().includes(search) ||
        student.email.toLowerCase().includes(search) ||
        student.id.toLowerCase().includes(search);

      const matchesGrade =
        gradeFilter === "All" || student.grade === gradeFilter;

      const matchesStatus =
        statusFilter === "All" || student.status === statusFilter;

      return matchesSearch && matchesGrade && matchesStatus;
    });
  }, [students, searchTerm, gradeFilter, statusFilter]);

  const activeStudents = students.filter(
    (student) => student.status === "Active"
  ).length;

  const inactiveStudents = students.filter(
    (student) => student.status === "Inactive"
  ).length;

  const gradeCounts = {
    "Grade 7": students.filter((s) => s.grade === "Grade 7").length,
    "Grade 8": students.filter((s) => s.grade === "Grade 8").length,
    "Grade 9": students.filter((s) => s.grade === "Grade 9").length,
    "Grade 10": students.filter((s) => s.grade === "Grade 10").length,
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      grade: "Grade 7",
      section: "Section A",
      status: "Active",
    });
    setEditingStudent(null);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveStudent = (event) => {
    event.preventDefault();

    if (editingStudent) {
      setStudents((previous) =>
        previous.map((student) =>
          student.id === editingStudent.id
            ? { ...student, ...formData }
            : student
        )
      );
    } else {
      const newStudent = {
        id: `STU-2026-${String(Date.now()).slice(-6)}`,
        ...formData,
        enrollmentDate: new Date().toISOString().split("T")[0],
      };

      setStudents((previous) => [newStudent, ...previous]);
    }

    setShowFormModal(false);
    resetForm();
  };

  const handleEditStudent = (student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      email: student.email,
      grade: student.grade,
      section: student.section,
      status: student.status,
    });

    setSelectedStudent(null);
    setShowFormModal(true);
  };

  const handleDeleteStudent = () => {
    setStudents((previous) =>
      previous.filter((student) => student.id !== studentToDelete.id)
    );

    setStudentToDelete(null);
    setSelectedStudent(null);
  };

  const closeFormModal = () => {
    setShowFormModal(false);
    resetForm();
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
            Manage student records, grade levels, and enrollment status.
          </p>
        </div>

        <button
          className="admin-students-add-btn"
          onClick={() => {
            resetForm();
            setShowFormModal(true);
          }}
        >
          <Plus size={18} />
          Add Student
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="admin-students-stats">

        <div className="admin-student-stat-card">
          <div className="admin-student-stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Total Students</span>
            <h2>{students.length}</h2>
            <small>Registered student records</small>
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
            <span>Inactive Students</span>
            <h2>{inactiveStudents}</h2>
            <small>Inactive accounts</small>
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
              <option value="Grade 7">Grade 7</option>
              <option value="Grade 8">Grade 8</option>
              <option value="Grade 9">Grade 9</option>
              <option value="Grade 10">Grade 10</option>
            </select>
          </div>

          <div className="admin-students-filter">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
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
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <div className="admin-student-name-cell">
                        <div className="admin-student-avatar">
                          {student.name
                            .split(" ")
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>{student.name}</strong>
                          <span>{student.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{student.id}</td>
                    <td>{student.grade}</td>
                    <td>{student.section}</td>
                    <td>{student.enrollmentDate}</td>

                    <td>
                      <span
                        className={`admin-student-status ${student.status.toLowerCase()}`}
                      >
                        <span></span>
                        {student.status}
                      </span>
                    </td>

                    <td>
                      <div className="admin-student-actions">
                        <button
                          title="View Student"
                          onClick={() => setSelectedStudent(student)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit Student"
                          onClick={() => handleEditStudent(student)}
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          title="Delete Student"
                          className="delete"
                          onClick={() => setStudentToDelete(student)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="admin-students-empty">
                    No student records found. Try another search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* ADD / EDIT STUDENT MODAL */}
      {showFormModal && (
        <div className="admin-students-modal-overlay">
          <div className="admin-students-modal">

            <div className="admin-students-modal-header">
              <div>
                <h2>
                  {editingStudent ? "Edit Student" : "Add New Student"}
                </h2>
                <p>
                  Enter the student's enrollment and account information.
                </p>
              </div>

              <button onClick={closeFormModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveStudent}>
              <div className="admin-students-modal-body">

                <div className="admin-students-form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter student's full name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="admin-students-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter student's email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="admin-students-form-row">

                  <div className="admin-students-form-group">
                    <label>Grade Level</label>
                    <select
                      name="grade"
                      value={formData.grade}
                      onChange={handleInputChange}
                    >
                      <option value="Grade 7">Grade 7</option>
                      <option value="Grade 8">Grade 8</option>
                      <option value="Grade 9">Grade 9</option>
                      <option value="Grade 10">Grade 10</option>
                    </select>
                  </div>

                  <div className="admin-students-form-group">
                    <label>Section</label>
                    <select
                      name="section"
                      value={formData.section}
                      onChange={handleInputChange}
                    >
                      <option value="Section A">Section A</option>
                      <option value="Section B">Section B</option>
                      <option value="Section C">Section C</option>
                    </select>
                  </div>

                </div>

                <div className="admin-students-form-group">
                  <label>Account Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="admin-students-notice">
                  Student account creation and permanent database storage
                  will be connected during backend integration.
                </div>

              </div>

              <div className="admin-students-modal-footer">
                <button
                  type="button"
                  className="admin-students-cancel-btn"
                  onClick={closeFormModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-students-save-btn"
                >
                  {editingStudent ? "Save Changes" : "Add Student"}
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
          onClick={() => setSelectedStudent(null)}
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

              <button onClick={() => setSelectedStudent(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="admin-student-details">
              <div className="admin-student-details-avatar">
                {selectedStudent.name
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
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
                  <strong>{selectedStudent.grade}</strong>
                </div>

                <div>
                  <span>Section</span>
                  <strong>{selectedStudent.section}</strong>
                </div>

                <div>
                  <span>Account Status</span>
                  <strong>{selectedStudent.status}</strong>
                </div>

                <div>
                  <span>Enrollment Date</span>
                  <strong>{selectedStudent.enrollmentDate}</strong>
                </div>
              </div>

              <div className="admin-student-details-actions">
                <button
                  className="admin-students-cancel-btn"
                  onClick={() => setSelectedStudent(null)}
                >
                  Close
                </button>

                <button
                  className="admin-students-save-btn"
                  onClick={() => handleEditStudent(selectedStudent)}
                >
                  <Edit size={15} />
                  Edit Student
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {studentToDelete && (
        <div
          className="admin-students-modal-overlay"
          onClick={() => setStudentToDelete(null)}
        >
          <div
            className="admin-students-confirm-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-students-delete-icon">
              <Trash2 size={23} />
            </div>

            <h2>Delete Student Record?</h2>

            <p>
              Are you sure you want to delete the record of{" "}
              <strong>{studentToDelete.name}</strong>? This action cannot
              be undone.
            </p>

            <div className="admin-students-modal-footer">
              <button
                className="admin-students-cancel-btn"
                onClick={() => setStudentToDelete(null)}
              >
                Cancel
              </button>

              <button
                className="admin-students-delete-btn"
                onClick={handleDeleteStudent}
              >
                Delete Student
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default StudentManagement;
