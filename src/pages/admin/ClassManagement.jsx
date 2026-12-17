
import React, { useMemo, useState } from "react";
import {
  Search,
  Plus,
  School,
  Users,
  UserCheck,
  Layers,
  Eye,
  Edit,
  Trash2,
  X,
  Filter,
} from "lucide-react";
import "./ClassManagement.css";

const initialClasses = [
  {
    id: "CLS-2026-001",
    name: "Grade 7 - Section A",
    grade: "Grade 7",
    section: "Section A",
    teacher: "Clara Reyes",
    room: "Room 101",
    students: 30,
    capacity: 40,
    status: "Active",
  },
  {
    id: "CLS-2026-002",
    name: "Grade 7 - Section B",
    grade: "Grade 7",
    section: "Section B",
    teacher: "Ana Garcia",
    room: "Room 102",
    students: 28,
    capacity: 40,
    status: "Active",
  },
  {
    id: "CLS-2026-003",
    name: "Grade 8 - Section A",
    grade: "Grade 8",
    section: "Section A",
    teacher: "Carlo Mendoza",
    room: "Room 201",
    students: 35,
    capacity: 40,
    status: "Active",
  },
  {
    id: "CLS-2026-004",
    name: "Grade 8 - Section B",
    grade: "Grade 8",
    section: "Section B",
    teacher: "Patricia Ramos",
    room: "Room 202",
    students: 32,
    capacity: 40,
    status: "Active",
  },
  {
    id: "CLS-2026-005",
    name: "Grade 9 - Section A",
    grade: "Grade 9",
    section: "Section A",
    teacher: "Roberto Santos",
    room: "Room 301",
    students: 25,
    capacity: 40,
    status: "Active",
  },
  {
    id: "CLS-2026-006",
    name: "Grade 10 - Section A",
    grade: "Grade 10",
    section: "Section A",
    teacher: "Elena Cruz",
    room: "Room 401",
    students: 0,
    capacity: 40,
    status: "Inactive",
  },
];

const teacherOptions = [
  "Clara Reyes",
  "Ana Garcia",
  "Carlo Mendoza",
  "Patricia Ramos",
  "Roberto Santos",
  "Elena Cruz",
];

function ClassManagement() {
  const [classes, setClasses] = useState(initialClasses);
  const [searchTerm, setSearchTerm] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedClass, setSelectedClass] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [classToDelete, setClassToDelete] = useState(null);

  const [formData, setFormData] = useState({
    grade: "Grade 7",
    section: "Section A",
    teacher: teacherOptions[0],
    room: "",
    students: 0,
    capacity: 40,
    status: "Active",
  });

  const filteredClasses = useMemo(() => {
    return classes.filter((classItem) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        classItem.name.toLowerCase().includes(search) ||
        classItem.id.toLowerCase().includes(search) ||
        classItem.teacher.toLowerCase().includes(search) ||
        classItem.room.toLowerCase().includes(search);

      const matchesGrade =
        gradeFilter === "All" || classItem.grade === gradeFilter;

      const matchesStatus =
        statusFilter === "All" || classItem.status === statusFilter;

      return matchesSearch && matchesGrade && matchesStatus;
    });
  }, [classes, searchTerm, gradeFilter, statusFilter]);

  const activeClasses = classes.filter(
    (item) => item.status === "Active"
  ).length;

  const totalStudents = classes.reduce(
    (total, item) => total + Number(item.students),
    0
  );

  const totalCapacity = classes.reduce(
    (total, item) => total + Number(item.capacity),
    0
  );

  const resetForm = () => {
    setFormData({
      grade: "Grade 7",
      section: "Section A",
      teacher: teacherOptions[0],
      room: "",
      students: 0,
      capacity: 40,
      status: "Active",
    });
    setEditingClass(null);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: ["students", "capacity"].includes(name)
        ? Number(value)
        : value,
    }));
  };

  const handleSaveClass = (event) => {
    event.preventDefault();

    if (formData.students > formData.capacity) {
      alert("Student count cannot exceed class capacity.");
      return;
    }

    const className = `${formData.grade} - ${formData.section}`;

    if (editingClass) {
      setClasses((previous) =>
        previous.map((item) =>
          item.id === editingClass.id
            ? { ...item, ...formData, name: className }
            : item
        )
      );
    } else {
      const newClass = {
        id: `CLS-2026-${String(Date.now()).slice(-6)}`,
        ...formData,
        name: className,
      };

      setClasses((previous) => [newClass, ...previous]);
    }

    setShowFormModal(false);
    resetForm();
  };

  const handleEditClass = (classItem) => {
    setEditingClass(classItem);

    setFormData({
      grade: classItem.grade,
      section: classItem.section,
      teacher: classItem.teacher,
      room: classItem.room,
      students: classItem.students,
      capacity: classItem.capacity,
      status: classItem.status,
    });

    setSelectedClass(null);
    setShowFormModal(true);
  };

  const handleDeleteClass = () => {
    setClasses((previous) =>
      previous.filter((item) => item.id !== classToDelete.id)
    );

    setClassToDelete(null);
    setSelectedClass(null);
  };

  const closeFormModal = () => {
    setShowFormModal(false);
    resetForm();
  };

  return (
    <div className="admin-classes-page">

      {/* PAGE HEADER */}
      <div className="admin-classes-header">
        <div>
          <span className="admin-classes-breadcrumb">
            Administration / Class Management
          </span>

          <h1>Class Management</h1>

          <p>
            Manage class sections, assigned teachers, and student capacity.
          </p>
        </div>

        <button
          className="admin-classes-add-btn"
          onClick={() => {
            resetForm();
            setShowFormModal(true);
          }}
        >
          <Plus size={18} />
          Create Class
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="admin-classes-stats">

        <div className="admin-class-stat-card">
          <div className="admin-class-stat-icon blue">
            <School size={21} />
          </div>
          <div>
            <span>Total Classes</span>
            <h2>{classes.length}</h2>
            <small>Registered class sections</small>
          </div>
        </div>

        <div className="admin-class-stat-card">
          <div className="admin-class-stat-icon teal">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Active Classes</span>
            <h2>{activeClasses}</h2>
            <small>Currently active sections</small>
          </div>
        </div>

        <div className="admin-class-stat-card">
          <div className="admin-class-stat-icon orange">
            <Users size={21} />
          </div>
          <div>
            <span>Total Students</span>
            <h2>{totalStudents}</h2>
            <small>Students across all classes</small>
          </div>
        </div>

        <div className="admin-class-stat-card">
          <div className="admin-class-stat-icon purple">
            <Layers size={21} />
          </div>
          <div>
            <span>Available Slots</span>
            <h2>{Math.max(totalCapacity - totalStudents, 0)}</h2>
            <small>Based on current class capacity</small>
          </div>
        </div>

      </div>

      {/* CLASS RECORDS */}
      <div className="admin-classes-card">

        <div className="admin-classes-card-header">
          <div>
            <h2>Registered Classes</h2>
            <p>View and manage all class sections.</p>
          </div>

          <span className="admin-classes-count">
            {filteredClasses.length} classes found
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-classes-toolbar">

          <div className="admin-classes-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search class, teacher, room, or ID..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="admin-classes-filter">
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

          <div className="admin-classes-filter">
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

        {/* CLASS TABLE */}
        <div className="admin-classes-table-wrapper">
          <table className="admin-classes-table">
            <thead>
              <tr>
                <th>Class</th>
                <th>Class ID</th>
                <th>Assigned Teacher</th>
                <th>Room</th>
                <th>Students</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredClasses.length > 0 ? (
                filteredClasses.map((classItem) => (
                  <tr key={classItem.id}>
                    <td>
                      <div className="admin-class-name-cell">
                        <div className="admin-class-avatar">
                          <School size={17} />
                        </div>

                        <div>
                          <strong>{classItem.name}</strong>
                          <span>{classItem.grade}</span>
                        </div>
                      </div>
                    </td>

                    <td>{classItem.id}</td>
                    <td>{classItem.teacher}</td>
                    <td>{classItem.room}</td>
                    <td>{classItem.students}</td>
                    <td>{classItem.capacity}</td>

                    <td>
                      <span
                        className={`admin-class-status ${classItem.status.toLowerCase()}`}
                      >
                        <span></span>
                        {classItem.status}
                      </span>
                    </td>

                    <td>
                      <div className="admin-class-actions">
                        <button
                          title="View Class"
                          onClick={() => setSelectedClass(classItem)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit Class"
                          onClick={() => handleEditClass(classItem)}
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          title="Delete Class"
                          className="delete"
                          onClick={() => setClassToDelete(classItem)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="admin-classes-empty">
                    No class records found. Try another search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* ADD / EDIT CLASS MODAL */}
      {showFormModal && (
        <div className="admin-classes-modal-overlay">
          <div className="admin-classes-modal">

            <div className="admin-classes-modal-header">
              <div>
                <h2>
                  {editingClass ? "Edit Class" : "Create New Class"}
                </h2>
                <p>
                  Enter the class section and assignment information.
                </p>
              </div>

              <button onClick={closeFormModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveClass}>
              <div className="admin-classes-modal-body">

                <div className="admin-classes-form-row">

                  <div className="admin-classes-form-group">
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

                  <div className="admin-classes-form-group">
                    <label>Section</label>
                    <select
                      name="section"
                      value={formData.section}
                      onChange={handleInputChange}
                    >
                      <option value="Section A">Section A</option>
                      <option value="Section B">Section B</option>
                      <option value="Section C">Section C</option>
                      <option value="Section D">Section D</option>
                    </select>
                  </div>

                </div>

                <div className="admin-classes-form-group">
                  <label>Assigned Teacher</label>
                  <select
                    name="teacher"
                    value={formData.teacher}
                    onChange={handleInputChange}
                  >
                    {teacherOptions.map((teacher) => (
                      <option key={teacher} value={teacher}>
                        {teacher}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="admin-classes-form-group">
                  <label>Room Assignment</label>
                  <input
                    type="text"
                    name="room"
                    placeholder="e.g. Room 101"
                    value={formData.room}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="admin-classes-form-row">

                  <div className="admin-classes-form-group">
                    <label>Number of Students</label>
                    <input
                      type="number"
                      name="students"
                      min="0"
                      value={formData.students}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="admin-classes-form-group">
                    <label>Class Capacity</label>
                    <input
                      type="number"
                      name="capacity"
                      min="1"
                      value={formData.capacity}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                </div>

                <div className="admin-classes-form-group">
                  <label>Class Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="admin-classes-notice">
                  Class records and teacher assignments will be saved
                  permanently after backend integration.
                </div>

              </div>

              <div className="admin-classes-modal-footer">
                <button
                  type="button"
                  className="admin-classes-cancel-btn"
                  onClick={closeFormModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-classes-save-btn"
                >
                  {editingClass ? "Save Changes" : "Create Class"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* VIEW CLASS MODAL */}
      {selectedClass && (
        <div
          className="admin-classes-modal-overlay"
          onClick={() => setSelectedClass(null)}
        >
          <div
            className="admin-classes-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-classes-modal-header">
              <div>
                <h2>Class Details</h2>
                <p>Class section and assignment information.</p>
              </div>

              <button onClick={() => setSelectedClass(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="admin-class-details">
              <div className="admin-class-details-icon">
                <School size={25} />
              </div>

              <h3>{selectedClass.name}</h3>
              <p>{selectedClass.id}</p>

              <div className="admin-class-details-grid">
                <div>
                  <span>Grade Level</span>
                  <strong>{selectedClass.grade}</strong>
                </div>

                <div>
                  <span>Section</span>
                  <strong>{selectedClass.section}</strong>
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
                  <span>Students</span>
                  <strong>{selectedClass.students}</strong>
                </div>

                <div>
                  <span>Class Capacity</span>
                  <strong>{selectedClass.capacity}</strong>
                </div>

                <div>
                  <span>Class Status</span>
                  <strong>{selectedClass.status}</strong>
                </div>
              </div>

              <div className="admin-class-details-actions">
                <button
                  className="admin-classes-cancel-btn"
                  onClick={() => setSelectedClass(null)}
                >
                  Close
                </button>

                <button
                  className="admin-classes-save-btn"
                  onClick={() => handleEditClass(selectedClass)}
                >
                  <Edit size={15} />
                  Edit Class
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {classToDelete && (
        <div
          className="admin-classes-modal-overlay"
          onClick={() => setClassToDelete(null)}
        >
          <div
            className="admin-classes-confirm-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-classes-delete-icon">
              <Trash2 size={23} />
            </div>

            <h2>Delete Class?</h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>{classToDelete.name}</strong>? This action cannot
              be undone.
            </p>

            <div className="admin-classes-modal-footer">
              <button
                className="admin-classes-cancel-btn"
                onClick={() => setClassToDelete(null)}
              >
                Cancel
              </button>

              <button
                className="admin-classes-delete-btn"
                onClick={handleDeleteClass}
              >
                Delete Class
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default ClassManagement;
