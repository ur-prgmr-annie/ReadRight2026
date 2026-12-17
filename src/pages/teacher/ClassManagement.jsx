
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ClassManagement.css";

function ClassManagement() {
  const navigate = useNavigate();

  const [classes] = useState([
    {
      id: "CLS-001",
      name: "Grade 7 - Section A",
      grade: "Grade 7",
      section: "Section A",
      subject: "English",
      students: 35,
      teacher: "Teacher Clara",
      room: "Room 101",
      status: "Active",
    },
    {
      id: "CLS-002",
      name: "Grade 7 - Section B",
      grade: "Grade 7",
      section: "Section B",
      subject: "English",
      students: 32,
      teacher: "Teacher Clara",
      room: "Room 102",
      status: "Active",
    },
    {
      id: "CLS-003",
      name: "Grade 8 - Section A",
      grade: "Grade 8",
      section: "Section A",
      subject: "English",
      students: 38,
      teacher: "Teacher Clara",
      room: "Room 201",
      status: "Active",
    },
    {
      id: "CLS-004",
      name: "Grade 8 - Section B",
      grade: "Grade 8",
      section: "Section B",
      subject: "English",
      students: 30,
      teacher: "Teacher Clara",
      room: "Room 202",
      status: "Active",
    },
    {
      id: "CLS-005",
      name: "Grade 9 - Section A",
      grade: "Grade 9",
      section: "Section A",
      subject: "English",
      students: 36,
      teacher: "Teacher Clara",
      room: "Room 301",
      status: "Active",
    },
    {
      id: "CLS-006",
      name: "Grade 10 - Section A",
      grade: "Grade 10",
      section: "Section A",
      subject: "English",
      students: 34,
      teacher: "Teacher Clara",
      room: "Room 401",
      status: "Active",
    },
  ]);

  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [selectedClass, setSelectedClass] = useState(null);

  const filteredClasses = classes.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.id.toLowerCase().includes(search.toLowerCase()) ||
      item.teacher.toLowerCase().includes(search.toLowerCase());

    const matchesGrade =
      gradeFilter === "All Grades" || item.grade === gradeFilter;

    return matchesSearch && matchesGrade;
  });

  const totalStudents = classes.reduce(
    (total, item) => total + item.students,
    0
  );

  const gradeOptions = [
    "All Grades",
    "Grade 7",
    "Grade 8",
    "Grade 9",
    "Grade 10",
  ];

  return (
    <div className="class-management-page">
      <div className="class-page-header">
        <div>
          <span className="class-page-label">TEACHER PORTAL</span>
          <h1>Class Management</h1>
          <p>Manage your class sections and monitor student enrollment.</p>
        </div>

        <button
          className="class-primary-btn"
          onClick={() => alert("Create Class feature will be available soon.")}
        >
          <span>+</span> Create Class
        </button>
      </div>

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
            <h2>{classes.filter((item) => item.status === "Active").length}</h2>
            <span>Currently active</span>
          </div>
        </div>

        <div className="class-stat-card">
          <div className="class-stat-icon purple">▣</div>
          <div>
            <p>Grade Levels</p>
            <h2>4</h2>
            <span>Grades 7 to 10</span>
          </div>
        </div>
      </div>

      <div className="class-list-card">
        <div className="class-list-heading">
          <div>
            <h2>Class Sections</h2>
            <p>View and manage your assigned classes.</p>
          </div>
          <span className="class-count">{filteredClasses.length} classes</span>
        </div>

        <div className="class-filter-toolbar">
          <div className="class-search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search class, ID, or teacher..."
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
              {filteredClasses.length > 0 ? (
                filteredClasses.map((item) => (
                  <tr key={item.id}>
                    <td className="class-id">{item.id}</td>
                    <td>
                      <div className="class-name-cell">
                        <div className="class-avatar">
                          {item.grade.replace("Grade ", "G")}
                        </div>
                        <div>
                          <strong>{item.name}</strong>
                          <span>{item.teacher}</span>
                        </div>
                      </div>
                    </td>
                    <td>{item.subject}</td>
                    <td>
                      <span className="student-count">
                        ♙ {item.students} students
                      </span>
                    </td>
                    <td>{item.room}</td>
                    <td>
                      <span className="class-status">{item.status}</span>
                    </td>
                    <td>
                      <button
                        className="class-view-btn"
                        onClick={() => setSelectedClass(item)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="class-empty-state">
                    No classes found. Try another search or grade filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedClass && (
        <div
          className="class-modal-overlay"
          onClick={() => setSelectedClass(null)}
        >
          <div
            className="class-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="class-modal-header">
              <div>
                <span>CLASS INFORMATION</span>
                <h2>{selectedClass.name}</h2>
              </div>
              <button onClick={() => setSelectedClass(null)}>×</button>
            </div>

            <div className="class-modal-details">
              <div>
                <span>Class ID</span>
                <strong>{selectedClass.id}</strong>
              </div>
              <div>
                <span>Grade Level</span>
                <strong>{selectedClass.grade}</strong>
              </div>
              <div>
                <span>Section</span>
                <strong>{selectedClass.section}</strong>
              </div>
              <div>
                <span>Subject</span>
                <strong>{selectedClass.subject}</strong>
              </div>
              <div>
                <span>Assigned Teacher</span>
                <strong>{selectedClass.teacher}</strong>
              </div>
              <div>
                <span>Room</span>
                <strong>{selectedClass.room}</strong>
              </div>
              <div>
                <span>Enrolled Students</span>
                <strong>{selectedClass.students} students</strong>
              </div>
              <div>
                <span>Class Status</span>
                <strong className="class-status">{selectedClass.status}</strong>
              </div>
            </div>

            <div className="class-modal-footer">
              <button onClick={() => setSelectedClass(null)}>Close</button>
              <button
                className="class-primary-btn"
                onClick={() => {
                  setSelectedClass(null);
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
