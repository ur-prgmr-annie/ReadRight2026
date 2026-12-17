
import { useState } from "react";

import {
  Search,
  Users,
  UserCheck,
  UserX,
  Eye,
  Mail,
  Filter,
  ChevronDown,
  Download,
  Plus
} from "lucide-react";

import "./StudentManagement.css";

const initialStudents = [
  {
    id: "RR-001",
    name: "Maria Santos",
    email: "maria.santos@email.com",
    grade: "Grade 7",
    section: "Section A",
    status: "Active",
    progress: 85
  },
  {
    id: "RR-002",
    name: "John Reyes",
    email: "john.reyes@email.com",
    grade: "Grade 8",
    section: "Section B",
    status: "Active",
    progress: 72
  },
  {
    id: "RR-003",
    name: "Angela Cruz",
    email: "angela.cruz@email.com",
    grade: "Grade 9",
    section: "Section A",
    status: "Active",
    progress: 94
  },
  {
    id: "RR-004",
    name: "Mark Garcia",
    email: "mark.garcia@email.com",
    grade: "Grade 10",
    section: "Section C",
    status: "Inactive",
    progress: 45
  },
  {
    id: "RR-005",
    name: "Sofia Mendoza",
    email: "sofia.mendoza@email.com",
    grade: "Grade 7",
    section: "Section B",
    status: "Active",
    progress: 91
  },
  {
    id: "RR-006",
    name: "Daniel Flores",
    email: "daniel.flores@email.com",
    grade: "Grade 8",
    section: "Section A",
    status: "Active",
    progress: 68
  },
  {
    id: "RR-007",
    name: "Isabella Torres",
    email: "isabella.torres@email.com",
    grade: "Grade 9",
    section: "Section B",
    status: "Active",
    progress: 88
  },
  {
    id: "RR-008",
    name: "Gabriel Ramos",
    email: "gabriel.ramos@email.com",
    grade: "Grade 10",
    section: "Section A",
    status: "Inactive",
    progress: 39
  }
];

function StudentManagement() {
  const [students] = useState(initialStudents);
  const [searchTerm, setSearchTerm] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesGrade =
      gradeFilter === "All Grades" || student.grade === gradeFilter;

    const matchesStatus =
      statusFilter === "All Status" || student.status === statusFilter;

    return matchesSearch && matchesGrade && matchesStatus;
  });

  const activeCount = students.filter(
    (student) => student.status === "Active"
  ).length;

  const inactiveCount = students.filter(
    (student) => student.status === "Inactive"
  ).length;

  const averageProgress = Math.round(
    students.reduce((total, student) => total + student.progress, 0) /
      students.length
  );

  return (
    <div className="student-management-page">

      {/* PAGE HEADER */}
      <div className="sm-page-header">
        <div>
          <span className="sm-eyebrow">TEACHER PORTAL</span>
          <h1>Student Management</h1>
          <p>View and monitor your students' information and learning progress.</p>
        </div>

        <div className="sm-header-actions">
          <button
            className="sm-secondary-button"
            onClick={() => alert("Export feature will be connected later.")}
          >
            <Download size={17} />
            Export
          </button>

          <button
            className="sm-primary-button"
            onClick={() => alert("Student registration will be connected later.")}
          >
            <Plus size={17} />
            Add Student
          </button>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="sm-stats-grid">

        <div className="sm-stat-card">
          <div className="sm-stat-icon blue">
            <Users size={22} />
          </div>
          <div>
            <span>Total Students</span>
            <h2>{students.length}</h2>
            <small>Registered students</small>
          </div>
        </div>

        <div className="sm-stat-card">
          <div className="sm-stat-icon teal">
            <UserCheck size={22} />
          </div>
          <div>
            <span>Active Students</span>
            <h2>{activeCount}</h2>
            <small>Currently active</small>
          </div>
        </div>

        <div className="sm-stat-card">
          <div className="sm-stat-icon orange">
            <UserX size={22} />
          </div>
          <div>
            <span>Inactive Students</span>
            <h2>{inactiveCount}</h2>
            <small>Currently inactive</small>
          </div>
        </div>

        <div className="sm-stat-card">
          <div className="sm-stat-icon purple">
            <Users size={22} />
          </div>
          <div>
            <span>Average Progress</span>
            <h2>{averageProgress}%</h2>
            <small>Overall learning progress</small>
          </div>
        </div>

      </div>

      {/* STUDENT TABLE */}
      <section className="sm-table-panel">

        <div className="sm-table-heading">
          <div>
            <h2>Registered Students</h2>
            <p>Manage and monitor student records.</p>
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
                <th>GRADE & SECTION</th>
                <th>LEARNING PROGRESS</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>
                    <div className="sm-student-info">
                      <div className="sm-student-avatar">
                        {student.name
                          .split(" ")
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")}
                      </div>

                      <div>
                        <strong>{student.name}</strong>
                        <small>{student.email}</small>
                      </div>
                    </div>
                  </td>

                  <td>{student.id}</td>

                  <td>
                    <div className="sm-grade-info">
                      <strong>{student.grade}</strong>
                      <small>{student.section}</small>
                    </div>
                  </td>

                  <td>
                    <div className="sm-progress-info">
                      <div>
                        <div className="sm-progress-track">
                          <div
                            className="sm-progress-fill"
                            style={{ width: `${student.progress}%` }}
                          />
                        </div>
                        <span>{student.progress}%</span>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span
                      className={`sm-status ${
                        student.status === "Active" ? "active" : "inactive"
                      }`}
                    >
                      {student.status}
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
                    No students found. Try changing your search or filters.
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
              {selectedStudent.name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")}
            </div>

            <h2>{selectedStudent.name}</h2>
            <p className="sm-modal-email">{selectedStudent.email}</p>

            <div className="sm-detail-list">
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
                <span>Learning Progress</span>
                <strong>{selectedStudent.progress}%</strong>
              </div>
            </div>

            <button
              className="sm-primary-button sm-modal-button"
              onClick={() => {
                window.location.href = `mailto:${selectedStudent.email}`;
              }}
            >
              <Mail size={16} />
              Contact Student
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default StudentManagement;
