
import React, { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  GraduationCap,
  UserCog,
  ShieldCheck,
  Eye,
  Edit,
  Trash2,
  X,
  Filter,
} from "lucide-react";
import "./UserManagement.css";

const initialUsers = [
  {
    id: "RR-2026-001",
    name: "Juan Dela Cruz",
    email: "juan.delacruz@email.com",
    role: "Student",
    grade: "Grade 7",
    status: "Active",
    dateCreated: "2026-06-12",
  },
  {
    id: "RR-2026-002",
    name: "Maria Santos",
    email: "maria.santos@email.com",
    role: "Student",
    grade: "Grade 8",
    status: "Active",
    dateCreated: "2026-06-14",
  },
  {
    id: "RR-2026-003",
    name: "Pedro Reyes",
    email: "pedro.reyes@email.com",
    role: "Student",
    grade: "Grade 9",
    status: "Inactive",
    dateCreated: "2026-06-15",
  },
  {
    id: "RR-2026-004",
    name: "Ana Garcia",
    email: "ana.garcia@email.com",
    role: "Teacher",
    grade: "N/A",
    status: "Active",
    dateCreated: "2026-06-16",
  },
  {
    id: "RR-2026-005",
    name: "Carlo Mendoza",
    email: "carlo.mendoza@email.com",
    role: "Teacher",
    grade: "N/A",
    status: "Active",
    dateCreated: "2026-06-18",
  },
  {
    id: "RR-2026-006",
    name: "Sofia Ramos",
    email: "sofia.ramos@email.com",
    role: "Student",
    grade: "Grade 10",
    status: "Active",
    dateCreated: "2026-06-20",
  },
  {
    id: "RR-2026-007",
    name: "Clara Reyes",
    email: "clara.reyes@email.com",
    role: "Administrator",
    grade: "N/A",
    status: "Active",
    dateCreated: "2026-06-21",
  },
  {
    id: "RR-2026-008",
    name: "Mark Villanueva",
    email: "mark.villanueva@email.com",
    role: "Student",
    grade: "Grade 8",
    status: "Inactive",
    dateCreated: "2026-06-22",
  },
];

function UserManagement() {
  const [users, setUsers] = useState(initialUsers);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "Student",
    grade: "Grade 7",
    status: "Active",
  });

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.id.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesRole =
        roleFilter === "All" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "All" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchTerm, roleFilter, statusFilter]);

  const studentCount = users.filter(
    (user) => user.role === "Student"
  ).length;

  const teacherCount = users.filter(
    (user) => user.role === "Teacher"
  ).length;

  const adminCount = users.filter(
    (user) => user.role === "Administrator"
  ).length;

  const activeCount = users.filter(
    (user) => user.status === "Active"
  ).length;

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      role: "Student",
      grade: "Grade 7",
      status: "Active",
    });
    setEditingUser(null);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveUser = (event) => {
    event.preventDefault();

    if (editingUser) {
      setUsers((previous) =>
        previous.map((user) =>
          user.id === editingUser.id
            ? {
                ...user,
                ...formData,
                grade:
                  formData.role === "Student"
                    ? formData.grade
                    : "N/A",
              }
            : user
        )
      );
    } else {
      const newUser = {
        id: `RR-2026-${String(Date.now()).slice(-6)}`,
        ...formData,
        grade:
          formData.role === "Student"
            ? formData.grade
            : "N/A",
        dateCreated: new Date().toISOString().split("T")[0],
      };

      setUsers((previous) => [newUser, ...previous]);
    }

    setShowAddModal(false);
    resetForm();
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      grade: user.grade === "N/A" ? "Grade 7" : user.grade,
      status: user.status,
    });
    setSelectedUser(null);
    setShowAddModal(true);
  };

  const handleDeleteUser = () => {
    setUsers((previous) =>
      previous.filter((user) => user.id !== userToDelete.id)
    );

    setShowDeleteModal(false);
    setUserToDelete(null);
    setSelectedUser(null);
  };

  const openDeleteConfirmation = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  const closeFormModal = () => {
    setShowAddModal(false);
    resetForm();
  };

  return (
    <div className="admin-users-page">

      {/* PAGE HEADER */}
      <div className="admin-users-header">
        <div>
          <span className="admin-page-breadcrumb">
            Administration / User Management
          </span>
          <h1>User Management</h1>
          <p>
            Manage registered accounts and their access to ReadRight.
          </p>
        </div>

        <button
          className="admin-add-user-btn"
          onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}
        >
          <Plus size={18} />
          Add New User
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <div className="admin-user-stats">

        <div className="admin-user-stat-card">
          <div className="admin-user-stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Total Users</span>
            <h2>{users.length}</h2>
            <small>Registered accounts</small>
          </div>
        </div>

        <div className="admin-user-stat-card">
          <div className="admin-user-stat-icon orange">
            <GraduationCap size={21} />
          </div>
          <div>
            <span>Students</span>
            <h2>{studentCount}</h2>
            <small>Student accounts</small>
          </div>
        </div>

        <div className="admin-user-stat-card">
          <div className="admin-user-stat-icon teal">
            <UserCog size={21} />
          </div>
          <div>
            <span>Teachers</span>
            <h2>{teacherCount}</h2>
            <small>Teacher accounts</small>
          </div>
        </div>

        <div className="admin-user-stat-card">
          <div className="admin-user-stat-icon purple">
            <ShieldCheck size={21} />
          </div>
          <div>
            <span>Active Accounts</span>
            <h2>{activeCount}</h2>
            <small>{adminCount} administrator account(s)</small>
          </div>
        </div>

      </div>

      {/* USER TABLE SECTION */}
      <div className="admin-users-card">

        <div className="admin-users-card-header">
          <div>
            <h2>Registered Users</h2>
            <p>View and manage all ReadRight accounts.</p>
          </div>

          <span className="admin-users-count">
            {filteredUsers.length} users found
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-users-toolbar">

          <div className="admin-users-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name, email, or user ID..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <div className="admin-users-filter">
            <Filter size={16} />

            <select
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
            >
              <option value="All">All Roles</option>
              <option value="Student">Student</option>
              <option value="Teacher">Teacher</option>
              <option value="Administrator">Administrator</option>
            </select>
          </div>

          <div className="admin-users-filter">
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

        {/* USERS TABLE */}
        <div className="admin-users-table-wrapper">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>User ID</th>
                <th>Role</th>
                <th>Grade Level</th>
                <th>Date Created</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="admin-user-name-cell">
                        <div className="admin-user-avatar">
                          {user.name
                            .split(" ")
                            .map((part) => part[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>{user.name}</strong>
                          <span>{user.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{user.id}</td>

                    <td>
                      <span
                        className={`admin-role-badge ${user.role
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td>{user.grade}</td>
                    <td>{user.dateCreated}</td>

                    <td>
                      <span
                        className={`admin-user-status ${user.status.toLowerCase()}`}
                      >
                        <span></span>
                        {user.status}
                      </span>
                    </td>

                    <td>
                      <div className="admin-user-actions">
                        <button
                          title="View User"
                          onClick={() => setSelectedUser(user)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit User"
                          onClick={() => handleEditUser(user)}
                        >
                          <Edit size={16} />
                        </button>

                        <button
                          title="Delete User"
                          className="delete"
                          onClick={() => openDeleteConfirmation(user)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="admin-users-empty">
                    No users found. Try changing your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* ADD / EDIT USER MODAL */}
      {showAddModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">

            <div className="admin-modal-header">
              <div>
                <h2>{editingUser ? "Edit User" : "Add New User"}</h2>
                <p>
                  {editingUser
                    ? "Update the user's account information."
                    : "Enter the information for the new account."}
                </p>
              </div>

              <button onClick={closeFormModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveUser}>
              <div className="admin-modal-body">

                <div className="admin-form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label>Account Role</label>
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleFormChange}
                    >
                      <option value="Student">Student</option>
                      <option value="Teacher">Teacher</option>
                      <option value="Administrator">Administrator</option>
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label>Account Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleFormChange}
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                {formData.role === "Student" && (
                  <div className="admin-form-group">
                    <label>Grade Level</label>
                    <select
                      name="grade"
                      value={formData.grade}
                      onChange={handleFormChange}
                    >
                      <option value="Grade 7">Grade 7</option>
                      <option value="Grade 8">Grade 8</option>
                      <option value="Grade 9">Grade 9</option>
                      <option value="Grade 10">Grade 10</option>
                    </select>
                  </div>
                )}

                <div className="admin-form-notice">
                  This is a UI demonstration. Account authentication and
                  database storage will be connected later.
                </div>

              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-cancel-btn"
                  onClick={closeFormModal}
                >
                  Cancel
                </button>

                <button type="submit" className="admin-save-btn">
                  {editingUser ? "Save Changes" : "Create User"}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* VIEW USER MODAL */}
      {selectedUser && (
        <div
          className="admin-modal-overlay"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="admin-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-modal-header">
              <div>
                <h2>User Details</h2>
                <p>Account information and registration details.</p>
              </div>

              <button onClick={() => setSelectedUser(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="admin-user-details">
              <div className="admin-user-details-avatar">
                {selectedUser.name
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase()}
              </div>

              <h3>{selectedUser.name}</h3>
              <p>{selectedUser.email}</p>

              <div className="admin-user-details-grid">
                <div>
                  <span>User ID</span>
                  <strong>{selectedUser.id}</strong>
                </div>

                <div>
                  <span>Role</span>
                  <strong>{selectedUser.role}</strong>
                </div>

                <div>
                  <span>Grade Level</span>
                  <strong>{selectedUser.grade}</strong>
                </div>

                <div>
                  <span>Account Status</span>
                  <strong>{selectedUser.status}</strong>
                </div>

                <div>
                  <span>Date Created</span>
                  <strong>{selectedUser.dateCreated}</strong>
                </div>
              </div>

              <div className="admin-user-details-actions">
                <button
                  className="admin-cancel-btn"
                  onClick={() => setSelectedUser(null)}
                >
                  Close
                </button>

                <button
                  className="admin-save-btn"
                  onClick={() => handleEditUser(selectedUser)}
                >
                  <Edit size={15} />
                  Edit User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && userToDelete && (
        <div className="admin-modal-overlay">
          <div className="admin-confirm-modal">
            <div className="admin-delete-icon">
              <Trash2 size={23} />
            </div>

            <h2>Delete User?</h2>
            <p>
              Are you sure you want to delete the account of{" "}
              <strong>{userToDelete.name}</strong>? This action cannot be
              undone.
            </p>

            <div className="admin-modal-footer">
              <button
                className="admin-cancel-btn"
                onClick={() => {
                  setShowDeleteModal(false);
                  setUserToDelete(null);
                }}
              >
                Cancel
              </button>

              <button
                className="admin-delete-confirm-btn"
                onClick={handleDeleteUser}
              >
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default UserManagement;
