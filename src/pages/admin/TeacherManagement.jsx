
import React, { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  GraduationCap,
  Eye,
  Edit,
  Trash2,
  X,
  Filter,
} from "lucide-react";
import "./TeacherManagement.css";

const initialTeachers = [
  {
    id: "TCH-2026-001",
    name: "Clara Reyes",
    email: "clara.reyes@email.com",
    subject: "English",
    classes: 4,
    status: "Active",
    dateAdded: "2026-06-10",
  },
  {
    id: "TCH-2026-002",
    name: "Ana Garcia",
    email: "ana.garcia@email.com",
    subject: "English",
    classes: 3,
    status: "Active",
    dateAdded: "2026-06-12",
  },
  {
    id: "TCH-2026-003",
    name: "Carlo Mendoza",
    email: "carlo.mendoza@email.com",
    subject: "English",
    classes: 2,
    status: "Active",
    dateAdded: "2026-06-14",
  },
  {
    id: "TCH-2026-004",
    name: "Elena Cruz",
    email: "elena.cruz@email.com",
    subject: "English",
    classes: 0,
    status: "Inactive",
    dateAdded: "2026-06-16",
  },
  {
    id: "TCH-2026-005",
    name: "Roberto Santos",
    email: "roberto.santos@email.com",
    subject: "English",
    classes: 3,
    status: "Active",
    dateAdded: "2026-06-18",
  },
  {
    id: "TCH-2026-006",
    name: "Patricia Ramos",
    email: "patricia.ramos@email.com",
    subject: "English",
    classes: 2,
    status: "Active",
    dateAdded: "2026-06-20",
  },
];

function TeacherManagement() {
  const [teachers, setTeachers] = useState(initialTeachers);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [teacherToDelete, setTeacherToDelete] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "English",
    classes: 0,
    status: "Active",
  });

  const filteredTeachers = useMemo(() => {
    return teachers.filter((teacher) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        teacher.name.toLowerCase().includes(search) ||
        teacher.email.toLowerCase().includes(search) ||
        teacher.id.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" || teacher.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [teachers, searchTerm, statusFilter]);

  const activeTeachers = teachers.filter(
    (teacher) => teacher.status === "Active"
  ).length;

  const inactiveTeachers = teachers.filter(
    (teacher) => teacher.status === "Inactive"
  ).length;

  const totalClasses = teachers.reduce(
    (total, teacher) => total + Number(teacher.classes),
    0
  );

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      subject: "English",
      classes: 0,
      status: "Active",
    });
    setEditingTeacher(null);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "classes" ? Number(value) : value,
    }));
  };

  const handleSaveTeacher = (event) => {
    event.preventDefault();

    if (editingTeacher) {
      setTeachers((previous) =>
        previous.map((teacher) =>
          teacher.id === editingTeacher.id
            ? { ...teacher, ...formData }
            : teacher
        )
      );
    } else {
      const newTeacher = {
        id: `TCH-2026-${String(Date.now()).slice(-6)}`,
        ...formData,
        dateAdded: new Date().toISOString().split("T")[0],
      };

      setTeachers((previous) => [newTeacher, ...previous]);
    }

    setShowFormModal(false);
    resetForm();
  };

  const handleEditTeacher = (teacher) => {
    setEditingTeacher(teacher);

    setFormData({
      name: teacher.name,
      email: teacher.email,
      subject: teacher.subject,
      classes: teacher.classes,
      status: teacher.status,
    });

    setSelectedTeacher(null);
    setShowFormModal(true);
  };

  const handleDeleteTeacher = () => {
    setTeachers((previous) =>
      previous.filter((teacher) => teacher.id !== teacherToDelete.id)
    );

    setTeacherToDelete(null);
    setSelectedTeacher(null);
  };

  const closeFormModal = () => {
    setShowFormModal(false);
    resetForm();
  };

  return (
    <div className="admin-teachers-page">

      {/* PAGE HEADER */}
      <div className="admin-teachers-header">
        <div>
          <span className="admin-teachers-breadcrumb">
            Administration / Teacher Management
          </span>

          <h1>Teacher Management</h1>

          <p>
            Manage teacher accounts, assigned subjects, and teaching records.
          </p>
        </div>

        <button
          className="admin-teachers-add-btn"
          onClick={() => {
            resetForm();
            setShowFormModal(true);
          }}
        >
          <Plus size={18} />
          Add Teacher
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="admin-teachers-stats">

        <div className="admin-teacher-stat-card">
          <div className="admin-teacher-stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Total Teachers</span>
            <h2>{teachers.length}</h2>
            <small>Registered teacher accounts</small>
          </div>
        </div>

        <div className="admin-teacher-stat-card">
          <div className="admin-teacher-stat-icon teal">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Active Teachers</span>
            <h2>{activeTeachers}</h2>
            <small>Currently active accounts</small>
          </div>
        </div>

        <div className="admin-teacher-stat-card">
          <div className="admin-teacher-stat-icon orange">
            <UserX size={21} />
          </div>
          <div>
            <span>Inactive Teachers</span>
            <h2>{inactiveTeachers}</h2>
            <small>Inactive accounts</small>
          </div>
        </div>

        <div className="admin-teacher-stat-card">
          <div className="admin-teacher-stat-icon purple">
            <GraduationCap size={21} />
          </div>
          <div>
            <span>Assigned Classes</span>
            <h2>{totalClasses}</h2>
            <small>Total teacher class assignments</small>
          </div>
        </div>

      </div>

      {/* TEACHER RECORDS */}
      <div className="admin-teachers-card">

        <div className="admin-teachers-card-header">
          <div>
            <h2>Registered Teachers</h2>
            <p>View and manage all teacher accounts.</p>
          </div>

          <span className="admin-teachers-count">
            {filteredTeachers.length} teachers found
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-teachers-toolbar">

          <div className="admin-teachers-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search teacher name, email, or ID..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="admin-teachers-filter">
            <Filter size={16} />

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

        {/* TEACHER TABLE */}
        <div className="admin-teachers-table-wrapper">
          <table className="admin-teachers-table">
            <thead>
              <tr>
                <th>Teacher</th>
                <th>Teacher ID</th>
                <th>Subject</th>
                <th>Assigned Classes</th>
                <th>Date Added</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredTeachers.length > 0 ? (
                filteredTeachers.map((teacher) => (
                  <tr key={teacher.id}>
                    <td>
                      <div className="admin-teacher-name-cell">
                        <div className="admin-teacher-avatar">
                          {teacher.name
                            .split(" ")
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>{teacher.name}</strong>
                          <span>{teacher.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{teacher.id}</td>
                    <td>{teacher.subject}</td>
                    <td>{teacher.classes}</td>
                    <td>{teacher.dateAdded}</td>

                    <td>
                      <span
                        className={`admin-teacher-status ${teacher.status.toLowerCase()}`}
                      >
                        <span></span>
                        {teacher.status}
                      </span>
                    </td>

                    <td>
                      <div className="admin-teacher-actions">
                        <button
                          title="View Teacher"
                          onClick={() => setSelectedTeacher(teacher)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit Teacher"
                          onClick={() => handleEditTeacher(teacher)}
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          title="Delete Teacher"
                          className="delete"
                          onClick={() => setTeacherToDelete(teacher)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="admin-teachers-empty">
                    No teacher records found. Try another search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* ADD / EDIT TEACHER MODAL */}
      {showFormModal && (
        <div className="admin-teachers-modal-overlay">
          <div className="admin-teachers-modal">

            <div className="admin-teachers-modal-header">
              <div>
                <h2>
                  {editingTeacher ? "Edit Teacher" : "Add New Teacher"}
                </h2>
                <p>
                  Enter the teacher's account and professional information.
                </p>
              </div>

              <button onClick={closeFormModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveTeacher}>
              <div className="admin-teachers-modal-body">

                <div className="admin-teachers-form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter teacher's full name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="admin-teachers-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter teacher's email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="admin-teachers-form-group">
                  <label>Assigned Subject</label>
                  <select
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                  >
                    <option value="English">English</option>
                    <option value="Reading">Reading</option>
                    <option value="Grammar">Grammar</option>
                    <option value="Writing">Writing</option>
                  </select>
                </div>

                <div className="admin-teachers-form-row">

                  <div className="admin-teachers-form-group">
                    <label>Assigned Classes</label>
                    <input
                      type="number"
                      name="classes"
                      min="0"
                      value={formData.classes}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="admin-teachers-form-group">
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

                </div>

                <div className="admin-teachers-notice">
                  Teacher account authentication and permanent database
                  storage will be connected during backend integration.
                </div>

              </div>

              <div className="admin-teachers-modal-footer">
                <button
                  type="button"
                  className="admin-teachers-cancel-btn"
                  onClick={closeFormModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-teachers-save-btn"
                >
                  {editingTeacher ? "Save Changes" : "Add Teacher"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* VIEW TEACHER MODAL */}
      {selectedTeacher && (
        <div
          className="admin-teachers-modal-overlay"
          onClick={() => setSelectedTeacher(null)}
        >
          <div
            className="admin-teachers-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-teachers-modal-header">
              <div>
                <h2>Teacher Details</h2>
                <p>Teacher account and assignment information.</p>
              </div>

              <button onClick={() => setSelectedTeacher(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="admin-teacher-details">
              <div className="admin-teacher-details-avatar">
                {selectedTeacher.name
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </div>

              <h3>{selectedTeacher.name}</h3>
              <p>{selectedTeacher.email}</p>

              <div className="admin-teacher-details-grid">
                <div>
                  <span>Teacher ID</span>
                  <strong>{selectedTeacher.id}</strong>
                </div>

                <div>
                  <span>Assigned Subject</span>
                  <strong>{selectedTeacher.subject}</strong>
                </div>

                <div>
                  <span>Assigned Classes</span>
                  <strong>{selectedTeacher.classes}</strong>
                </div>

                <div>
                  <span>Account Status</span>
                  <strong>{selectedTeacher.status}</strong>
                </div>

                <div>
                  <span>Date Added</span>
                  <strong>{selectedTeacher.dateAdded}</strong>
                </div>
              </div>

              <div className="admin-teacher-details-actions">
                <button
                  className="admin-teachers-cancel-btn"
                  onClick={() => setSelectedTeacher(null)}
                >
                  Close
                </button>

                <button
                  className="admin-teachers-save-btn"
                  onClick={() => handleEditTeacher(selectedTeacher)}
                >
                  <Edit size={15} />
                  Edit Teacher
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {teacherToDelete && (
        <div
          className="admin-teachers-modal-overlay"
          onClick={() => setTeacherToDelete(null)}
        >
          <div
            className="admin-teachers-confirm-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-teachers-delete-icon">
              <Trash2 size={23} />
            </div>

            <h2>Delete Teacher Record?</h2>

            <p>
              Are you sure you want to delete the record of{" "}
              <strong>{teacherToDelete.name}</strong>? This action cannot
              be undone.
            </p>

            <div className="admin-teachers-modal-footer">
              <button
                className="admin-teachers-cancel-btn"
                onClick={() => setTeacherToDelete(null)}
              >
                Cancel
              </button>

              <button
                className="admin-teachers-delete-btn"
                onClick={handleDeleteTeacher}
              >
                Delete Teacher
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default TeacherManagement;
