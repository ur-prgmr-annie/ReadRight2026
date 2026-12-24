
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Search,
  Users,
  UserCheck,
  UserX,
  GraduationCap,
  Eye,
  X,
  Filter,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertCircle,
  Building2,
  BriefcaseBusiness,
  LoaderCircle
} from "lucide-react";

import { auth } from "../../firebase/firebase";
import { apiFetch } from "../../apiClient";
import "./TeacherManagement.css";


function formatDate(timestamp) {
  if (!timestamp) return "Not available";

  let date;

  if (typeof timestamp.toDate === "function") {
    date = timestamp.toDate();
  } else if (timestamp.seconds) {
    date = new Date(timestamp.seconds * 1000);
  } else if (timestamp._seconds) {
    date = new Date(timestamp._seconds * 1000);
  } else {
    date = new Date(timestamp);
  }

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function getTeacherName(teacher) {
  return `${teacher.firstName || ""} ${teacher.lastName || ""}`.trim() || "Unnamed Teacher";
}

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function TeacherManagement() {
  const [teachers, setTeachers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [teacherToReject, setTeacherToReject] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [processingUid, setProcessingUid] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ========================================
  // GET ADMIN TOKEN
  // ========================================

  const getAdminToken = async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("Your administrator session has expired. Please sign in again.");
    }

    return currentUser.getIdToken();
  };

  // ========================================
  // LOAD TEACHER APPLICATIONS
  // ========================================

  const loadTeachers = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      setError("");

      const token = await getAdminToken();

      const statuses = ["pending", "active", "rejected"];

      const responses = await Promise.all(
        statuses.map(async (status) => {
          const response = await apiFetch(
            `/api/admin/teacher-applications?status=${status}`,
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          );

          const result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error(
              result.message || `Unable to load ${status} teachers.`
            );
          }

          return result.applications || [];
        })
      );

      const allTeachers = responses
        .flat()
        .map((teacher) => ({
          ...teacher,
          name: getTeacherName(teacher),
          dateAdded: formatDate(teacher.createdAt),
          status: teacher.status
        }));

      setTeachers(allTeachers);

    } catch (err) {
      console.error("Teacher loading error:", err);
      setError(err.message || "Unable to load teacher records.");
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);

  // ========================================
  // SEARCH AND FILTER
  // ========================================

  const filteredTeachers = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return teachers.filter((teacher) => {
      const matchesSearch =
        teacher.name.toLowerCase().includes(search) ||
        (teacher.email || "").toLowerCase().includes(search) ||
        (teacher.schoolName || "").toLowerCase().includes(search) ||
        (teacher.position || "").toLowerCase().includes(search) ||
        teacher.id.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        teacher.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [teachers, searchTerm, statusFilter]);

  // ========================================
  // STATISTICS
  // ========================================

  const pendingTeachers = teachers.filter(
    (teacher) => teacher.status === "pending"
  ).length;

  const activeTeachers = teachers.filter(
    (teacher) => teacher.status === "active"
  ).length;

  const rejectedTeachers = teachers.filter(
    (teacher) => teacher.status === "rejected"
  ).length;

  // ========================================
  // APPROVE APPLICATION
  // ========================================

  const handleApproveTeacher = async (teacher) => {
    const confirmed = window.confirm(
      `Are you sure you want to approve ${teacher.name}'s application?`
    );

    if (!confirmed) return;

    try {
      setProcessing(true);
      setProcessingUid(teacher.id);
      setError("");
      setSuccess("");

      const token = await getAdminToken();

      const response = await apiFetch(
        `/api/admin/teacher-applications/${encodeURIComponent(teacher.id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            action: "approve"
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to approve teacher application."
        );
      }

      setSuccess(`${teacher.name}'s application has been approved.`);

      setSelectedTeacher(null);

      await loadTeachers(false);

    } catch (err) {
      console.error("Teacher approval error:", err);
      setError(err.message || "Unable to approve application.");
    } finally {
      setProcessing(false);
      setProcessingUid(null);
    }
  };

  // ========================================
  // OPEN REJECTION MODAL
  // ========================================

  const openRejectModal = (teacher) => {
    setTeacherToReject(teacher);
    setRejectionReason("");
    setError("");
  };

  // ========================================
  // REJECT APPLICATION
  // ========================================

  const handleRejectTeacher = async (event) => {
    event.preventDefault();

    if (!teacherToReject) return;

    if (!rejectionReason.trim()) {
      setError("Please provide a reason for rejecting this application.");
      return;
    }

    try {
      setProcessing(true);
      setProcessingUid(teacherToReject.id);
      setError("");
      setSuccess("");

      const token = await getAdminToken();

      const response = await apiFetch(
        `/api/admin/teacher-applications/${encodeURIComponent(teacherToReject.id)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            action: "reject",
            reason: rejectionReason.trim()
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to reject teacher application."
        );
      }

      setSuccess(
        `${teacherToReject.name}'s application has been rejected.`
      );

      setTeacherToReject(null);
      setRejectionReason("");
      setSelectedTeacher(null);

      await loadTeachers(false);

    } catch (err) {
      console.error("Teacher rejection error:", err);
      setError(err.message || "Unable to reject application.");
    } finally {
      setProcessing(false);
      setProcessingUid(null);
    }
  };

  // ========================================
  // CLOSE MODALS
  // ========================================

  const closeRejectModal = () => {
    if (processing) return;

    setTeacherToReject(null);
    setRejectionReason("");
    setError("");
  };

  const closeDetailsModal = () => {
    if (!processing) setSelectedTeacher(null);
  };

  // ========================================
  // RENDER
  // ========================================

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
            Review teacher applications and manage registered teacher accounts.
          </p>
        </div>

        <button
          className="admin-teachers-refresh-btn"
          onClick={() => loadTeachers()}
          disabled={loading || processing}
        >
          <RefreshCw size={17} />
          Refresh Records
        </button>
      </div>

      {/* FEEDBACK MESSAGES */}
      {error && (
        <div className="admin-teachers-feedback error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="admin-teachers-feedback success" role="status">
          <CheckCircle size={18} />
          <span>{success}</span>
          <button onClick={() => setSuccess("")} aria-label="Dismiss message">
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}
      <div className="admin-teachers-stats">

        <div className="admin-teacher-stat-card">
          <div className="admin-teacher-stat-icon blue">
            <Users size={21} />
          </div>
          <div>
            <span>Total Applications</span>
            <h2>{teachers.length}</h2>
            <small>All teacher records</small>
          </div>
        </div>

        <div className="admin-teacher-stat-card">
          <div className="admin-teacher-stat-icon orange">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending Applications</span>
            <h2>{pendingTeachers}</h2>
            <small>Awaiting administrator review</small>
          </div>
        </div>

        <div className="admin-teacher-stat-card">
          <div className="admin-teacher-stat-icon teal">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Approved Teachers</span>
            <h2>{activeTeachers}</h2>
            <small>Active teacher accounts</small>
          </div>
        </div>

        <div className="admin-teacher-stat-card">
          <div className="admin-teacher-stat-icon purple">
            <UserX size={21} />
          </div>
          <div>
            <span>Rejected Applications</span>
            <h2>{rejectedTeachers}</h2>
            <small>Applications not approved</small>
          </div>
        </div>

      </div>

      {/* TEACHER RECORDS */}
      <div className="admin-teachers-card">

        <div className="admin-teachers-card-header">
          <div>
            <h2>Teacher Applications and Records</h2>
            <p>
              Review applications and monitor teacher account statuses.
            </p>
          </div>

          <span className="admin-teachers-count">
            {filteredTeachers.length} records found
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-teachers-toolbar">

          <div className="admin-teachers-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search name, email, school, or position..."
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
              <option value="pending">Pending</option>
              <option value="active">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

        </div>

        {/* TEACHER TABLE */}
        <div className="admin-teachers-table-wrapper">
          <table className="admin-teachers-table">

            <thead>
              <tr>
                <th>Teacher</th>
                <th>School</th>
                <th>Position</th>
                <th>Date Applied</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (
                <tr>
                  <td colSpan="6" className="admin-teachers-empty">
                    <LoaderCircle className="admin-teachers-spinner" size={22} />
                    <span>Loading teacher applications...</span>
                  </td>
                </tr>
              ) : filteredTeachers.length > 0 ? (
                filteredTeachers.map((teacher) => (
                  <tr key={teacher.id}>

                    <td>
                      <div className="admin-teacher-name-cell">
                        <div className="admin-teacher-avatar">
                          {getInitials(teacher.name)}
                        </div>

                        <div>
                          <strong>{teacher.name}</strong>
                          <span>{teacher.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{teacher.schoolName || "Not provided"}</td>

                    <td>{teacher.position || "Not provided"}</td>

                    <td>{teacher.dateAdded}</td>

                    <td>
                      <span
                        className={`admin-teacher-status ${teacher.status}`}
                      >
                        <span></span>
                        {teacher.status === "active"
                          ? "Approved"
                          : teacher.status.charAt(0).toUpperCase() +
                            teacher.status.slice(1)}
                      </span>
                    </td>

                    <td>
                      <div className="admin-teacher-actions">

                        <button
                          title="View Application"
                          onClick={() => setSelectedTeacher(teacher)}
                        >
                          <Eye size={16} />
                        </button>

                        {teacher.status === "pending" && (
                          <>
                            <button
                              title="Approve Application"
                              className="approve"
                              disabled={processing}
                              onClick={() => handleApproveTeacher(teacher)}
                            >
                              {processingUid === teacher.id ? (
                                <LoaderCircle size={16} className="admin-teachers-spinner" />
                              ) : (
                                <CheckCircle size={16} />
                              )}
                            </button>

                            <button
                              title="Reject Application"
                              className="delete"
                              disabled={processing}
                              onClick={() => openRejectModal(teacher)}
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        )}

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="admin-teachers-empty">
                    {error
                      ? "Teacher records could not be loaded."
                      : "No teacher records found. Try another search or filter."}
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

      </div>

      {/* VIEW TEACHER DETAILS MODAL */}
      {selectedTeacher && (
        <div
          className="admin-teachers-modal-overlay"
          onClick={closeDetailsModal}
        >
          <div
            className="admin-teachers-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="admin-teachers-modal-header">
              <div>
                <h2>Teacher Application Details</h2>
                <p>Review the submitted teacher information.</p>
              </div>

              <button onClick={closeDetailsModal}>
                <X size={20} />
              </button>
            </div>

            <div className="admin-teacher-details">

              <div className="admin-teacher-details-avatar">
                {getInitials(selectedTeacher.name)}
              </div>

              <h3>{selectedTeacher.name}</h3>
              <p>{selectedTeacher.email}</p>

              <div className="admin-teacher-details-grid">

                <div>
                  <span>Account ID</span>
                  <strong>{selectedTeacher.id}</strong>
                </div>

                <div>
                  <span>Account Status</span>
                  <strong className={`detail-status ${selectedTeacher.status}`}>
                    {selectedTeacher.status === "active"
                      ? "Approved"
                      : selectedTeacher.status}
                  </strong>
                </div>

                <div>
                  <span>School Name</span>
                  <strong>{selectedTeacher.schoolName || "Not provided"}</strong>
                </div>

                <div>
                  <span>Teaching Position</span>
                  <strong>{selectedTeacher.position || "Not provided"}</strong>
                </div>

                <div>
                  <span>Date Applied</span>
                  <strong>{selectedTeacher.dateAdded}</strong>
                </div>

                {selectedTeacher.reviewedAt && (
                  <div>
                    <span>Date Reviewed</span>
                    <strong>{formatDate(selectedTeacher.reviewedAt)}</strong>
                  </div>
                )}

                {selectedTeacher.rejectionReason && (
                  <div className="detail-full-width">
                    <span>Rejection Reason</span>
                    <strong>{selectedTeacher.rejectionReason}</strong>
                  </div>
                )}

              </div>

              {selectedTeacher.status === "pending" && (
                <div className="admin-teacher-details-actions">

                  <button
                    className="admin-teachers-cancel-btn"
                    onClick={() => openRejectModal(selectedTeacher)}
                    disabled={processing}
                  >
                    <XCircle size={15} />
                    Reject
                  </button>

                  <button
                    className="admin-teachers-save-btn"
                    onClick={() => handleApproveTeacher(selectedTeacher)}
                    disabled={processing}
                  >
                    <CheckCircle size={15} />
                    Approve Teacher
                  </button>

                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* REJECTION MODAL */}
      {teacherToReject && (
        <div
          className="admin-teachers-modal-overlay"
          onClick={closeRejectModal}
        >
          <div
            className="admin-teachers-modal admin-teachers-reject-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="admin-teachers-modal-header">
              <div>
                <h2>Reject Teacher Application</h2>
                <p>
                  Provide a reason for rejecting this application.
                </p>
              </div>

              <button
                onClick={closeRejectModal}
                disabled={processing}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRejectTeacher}>

              <div className="admin-teachers-modal-body">

                <div className="admin-teachers-reject-applicant">
                  <strong>{teacherToReject.name}</strong>
                  <span>{teacherToReject.email}</span>
                </div>

                <div className="admin-teachers-form-group">
                  <label htmlFor="rejectionReason">
                    Reason for Rejection
                  </label>

                  <textarea
                    id="rejectionReason"
                    rows="4"
                    maxLength="500"
                    placeholder="Explain why this application is being rejected..."
                    value={rejectionReason}
                    onChange={(event) => setRejectionReason(event.target.value)}
                    required
                  />

                  <small>{rejectionReason.length}/500 characters</small>
                </div>

              </div>

              <div className="admin-teachers-modal-footer">

                <button
                  type="button"
                  className="admin-teachers-cancel-btn"
                  onClick={closeRejectModal}
                  disabled={processing}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-teachers-delete-btn"
                  disabled={processing || !rejectionReason.trim()}
                >
                  {processing ? (
                    <>
                      <LoaderCircle size={16} className="admin-teachers-spinner" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <XCircle size={16} />
                      Confirm Rejection
                    </>
                  )}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default TeacherManagement;
