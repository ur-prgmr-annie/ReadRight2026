import { useEffect, useMemo, useState } from "react";
import { Filter, RefreshCw, Search, Users, GraduationCap, UserCog, ShieldCheck, Eye, X } from "lucide-react";
import { getAdminUsers } from "../../firebase/userService";
import "./UserManagement.css";

const roleLabel = (role) => role === "admin" || role === "administrator" ? "Administrator" : role.charAt(0).toUpperCase() + role.slice(1);
const statusLabel = (status) => status.charAt(0).toUpperCase() + status.slice(1);

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);

  const loadUsers = async () => {
    setLoading(true);
    setError("");
    try {
      setUsers(await getAdminUsers());
    } catch (loadError) {
      console.error("Unable to load registered accounts:", loadError);
      setError(loadError.message || "Unable to load registered accounts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const filteredUsers = useMemo(() => users.filter((user) => {
    const term = searchTerm.trim().toLowerCase();
    const matchesSearch = !term || [user.name, user.email, user.id].some((value) => value.toLowerCase().includes(term));
    const normalizedRole = roleLabel(user.role);
    return matchesSearch && (roleFilter === "All" || normalizedRole === roleFilter) && (statusFilter === "All" || statusLabel(user.status) === statusFilter);
  }), [users, searchTerm, roleFilter, statusFilter]);

  const countRole = (role) => users.filter((user) => user.role === role).length;
  const activeCount = users.filter((user) => user.status === "active").length;

  return (
    <div className="admin-users-page">
      <div className="admin-users-header">
        <div><span className="admin-page-breadcrumb">Administration / User Management</span><h1>User Management</h1><p>View accounts registered in ReadRight.</p></div>
        <button className="admin-add-user-btn" type="button" onClick={loadUsers} disabled={loading}><RefreshCw size={16} /> Refresh Accounts</button>
      </div>

      <div className="admin-user-stats">
        <div className="admin-user-stat-card"><div className="admin-user-stat-icon blue"><Users size={21} /></div><div><span>Total Users</span><h2>{users.length}</h2><small>Firebase accounts</small></div></div>
        <div className="admin-user-stat-card"><div className="admin-user-stat-icon orange"><GraduationCap size={21} /></div><div><span>Students</span><h2>{countRole("student")}</h2><small>Student accounts</small></div></div>
        <div className="admin-user-stat-card"><div className="admin-user-stat-icon teal"><UserCog size={21} /></div><div><span>Teachers</span><h2>{countRole("teacher")}</h2><small>Teacher accounts</small></div></div>
        <div className="admin-user-stat-card"><div className="admin-user-stat-icon purple"><ShieldCheck size={21} /></div><div><span>Active Accounts</span><h2>{activeCount}</h2><small>{countRole("admin") + countRole("administrator")} administrator account(s)</small></div></div>
      </div>

      <div className="admin-users-card">
        <div className="admin-users-card-header"><div><h2>Registered Users</h2><p>Account details are loaded from Firebase.</p></div><span className="admin-users-count">{loading ? "Loading…" : `${filteredUsers.length} users found`}</span></div>
        <div className="admin-users-toolbar">
          <div className="admin-users-search"><Search size={18} /><input aria-label="Search registered users" placeholder="Search by name, email, or user ID..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} /></div>
          <div className="admin-users-filter"><Filter size={16} /><select aria-label="Filter by role" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option value="All">All Roles</option><option>Student</option><option>Teacher</option><option>Administrator</option></select></div>
          <div className="admin-users-filter"><select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="All">All Status</option><option>Active</option><option>Pending</option><option>Inactive</option><option>Suspended</option></select></div>
        </div>
        <div className="admin-users-table-wrapper"><table className="admin-users-table"><thead><tr><th>User</th><th>User ID</th><th>Role</th><th>Grade Level</th><th>Date Created</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan="7" className="admin-users-empty">Loading registered accounts…</td></tr> : error ? <tr><td colSpan="7" className="admin-users-empty"><div role="alert">{error}</div><button type="button" className="admin-save-btn" onClick={loadUsers}>Try again</button></td></tr> : filteredUsers.length ? filteredUsers.map((user) => {
              const label = roleLabel(user.role);
              const safeStatus = ["active", "inactive", "pending", "suspended"].includes(user.status) ? user.status : "inactive";
              return <tr key={user.id}>
                <td><div className="admin-user-name-cell"><div className="admin-user-avatar">{user.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div><div><strong>{user.name}</strong><span>{user.email || "No email recorded"}</span></div></div></td>
                <td>{user.id}</td><td><span className={`admin-role-badge ${label.toLowerCase()}`}>{label}</span></td><td>{user.grade}</td><td>{user.dateCreated}</td><td><span className={`admin-user-status ${safeStatus}`}><span />{statusLabel(user.status)}</span></td>
                <td><div className="admin-user-actions"><button type="button" title="View User" aria-label={`View ${user.name}`} onClick={() => setSelectedUser(user)}><Eye size={16} /></button></div></td>
              </tr>;
            }) : <tr><td colSpan="7" className="admin-users-empty">No registered users match these filters.</td></tr>}
          </tbody>
        </table></div>
      </div>

      {selectedUser && <div className="admin-modal-overlay" onClick={() => setSelectedUser(null)}><div className="admin-modal" onClick={(event) => event.stopPropagation()}><div className="admin-modal-header"><div><h2>User Details</h2><p>Registered account information from Firebase.</p></div><button type="button" aria-label="Close user details" onClick={() => setSelectedUser(null)}><X size={20} /></button></div><div className="admin-user-details"><div className="admin-user-details-avatar">{selectedUser.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</div><h3>{selectedUser.name}</h3><p>{selectedUser.email}</p><div className="admin-user-details-grid"><div><span>User ID</span><strong>{selectedUser.id}</strong></div><div><span>Role</span><strong>{roleLabel(selectedUser.role)}</strong></div><div><span>Status</span><strong>{statusLabel(selectedUser.status)}</strong></div><div><span>Grade Level</span><strong>{selectedUser.grade}</strong></div><div><span>School</span><strong>{selectedUser.schoolName || "—"}</strong></div><div><span>Position</span><strong>{selectedUser.position || "—"}</strong></div><div><span>Date Created</span><strong>{selectedUser.dateCreated}</strong></div></div></div></div></div>}
    </div>
  );
}

export default UserManagement;
