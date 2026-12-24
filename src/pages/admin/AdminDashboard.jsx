import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, BookOpen, BookText, CalendarDays, GraduationCap, RefreshCw, Settings, Users, UserRoundCog, Clock3 } from "lucide-react";
import { getAdminDashboardData } from "../../firebase/adminDashboardService";
import "./AdminDashboard.css";

const relativeTime = (date) => {
  if (!date) return "Date unavailable";
  const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  return date.toLocaleDateString();
};

function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setData(await getAdminDashboardData()); }
    catch (loadError) { console.error("Unable to load admin dashboard:", loadError); setError(loadError.message || "Unable to load dashboard data."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  const stats = data || { students: 0, teachers: 0, classes: 0, materials: 0, activities: 0, pendingApprovals: 0, recentActivities: [] };
  const overview = [
    { label: "Student Accounts", value: stats.students, color: "blue" },
    { label: "Teacher Accounts", value: stats.teachers, color: "orange" },
    { label: "Learning Materials", value: stats.materials, color: "teal" },
    { label: "Learning Activities", value: stats.activities, color: "purple" },
  ];
  const quickLinks = [
    { to: "/admin/users", icon: Users, title: "User Management", text: "View registered accounts." },
    { to: "/admin/classes", icon: GraduationCap, title: "Class Management", text: "Review class sections." },
    { to: "/admin/reading-materials", icon: BookOpen, title: "Learning Resources", text: "Manage reading and grammar resources." },
    { to: "/admin/settings", icon: Settings, title: "System Settings", text: "Review platform configurations." },
  ];

  return <div className="admin-dashboard-page">
    <div className="admin-dashboard-header"><div><span className="admin-dashboard-label">ADMINISTRATOR PORTAL</span><h1>Dashboard</h1><p>Monitor ReadRight users, learning resources, and system activity.</p></div><div className="admin-dashboard-date"><CalendarDays size={20} /><div><strong>{new Date().toLocaleDateString(undefined, { dateStyle: "medium" })}</strong><small>Admin Overview</small></div></div></div>
    <div className="admin-welcome-banner"><div><span>READRIGHT ADMINISTRATION</span><h2>Welcome to the Admin Dashboard</h2><p>Review current accounts, learning resources, and platform activity.</p></div><div className="admin-welcome-icon"><Activity size={42} /></div></div>

    {error && <div className="admin-dashboard-error" role="alert">{error} <button type="button" onClick={loadDashboard}>Retry</button></div>}
    <div className="admin-stats-grid">
      {[
        ["Total Students", stats.students, "Registered student accounts", "blue", Users],
        ["Total Teachers", stats.teachers, "Registered teacher accounts", "orange", UserRoundCog],
        ["Total Classes", stats.classes, "Class sections in Firebase", "teal", GraduationCap],
        ["Learning Materials", stats.materials, "Published reading resources", "purple", BookOpen],
      ].map(([label, value, caption, color, Icon]) => <div className="admin-stat-card" key={label}><div className={`admin-stat-icon ${color}`}><Icon size={21} /></div><div><span>{label}</span><h2>{loading ? "—" : value}</h2><small>{caption}</small></div></div>)}
    </div>
    <div className="admin-secondary-stats"><div className="admin-secondary-stat"><div className="admin-secondary-icon"><BookText size={19} /></div><div><span>Published Activities</span><h3>{loading ? "—" : stats.activities}</h3></div></div><div className="admin-secondary-stat"><div className="admin-secondary-icon pending"><Clock3 size={19} /></div><div><span>Pending Teacher Approvals</span><h3>{loading ? "—" : stats.pendingApprovals}</h3></div><span className="admin-pending-badge">Needs Review</span></div></div>

    <div className="admin-dashboard-content">
      <section className="admin-dashboard-card"><div className="admin-card-heading"><div><h2>System Overview</h2><p>Current counts from Firebase.</p></div><span className="admin-card-heading-icon"><Activity size={18} /></span></div><div className="admin-overview-list">{overview.map((item) => <div className="admin-overview-item" key={item.label}><div className="admin-overview-info"><span>{item.label}</span><strong>{loading ? "—" : item.value}</strong></div><div className="admin-overview-track"><div className={`admin-overview-fill ${item.color}`} style={{ width: `${Math.min(item.value ? Math.max(item.value / Math.max(stats.students, stats.teachers, stats.materials, stats.activities, 1) * 100, 8) : 0, 100)}%` }} /></div></div>)}</div><button className="admin-dashboard-refresh" type="button" onClick={loadDashboard} disabled={loading}><RefreshCw size={15} /> Refresh dashboard</button></section>
      <section className="admin-dashboard-card"><div className="admin-card-heading"><div><h2>Recent System Activities</h2><p>Latest recorded account and learning activity.</p></div><span className="admin-card-heading-icon"><Clock3 size={18} /></span></div><div className="admin-activity-list">{loading ? <p className="admin-dashboard-empty">Loading activity…</p> : stats.recentActivities.length ? stats.recentActivities.map((activity) => <div className="admin-activity-item" key={activity.id}><div className={`admin-activity-icon ${activity.type}`}><Activity size={17} /></div><div className="admin-activity-details"><h3>{activity.user} <small>{activity.role}</small></h3><p>{activity.action}</p><span>{relativeTime(activity.date)}</span></div></div>) : <p className="admin-dashboard-empty">No recorded activity yet.</p>}</div></section>
    </div>

    <section className="admin-dashboard-card admin-quick-access"><div className="admin-card-heading"><div><h2>Administration Overview</h2><p>Open a management area.</p></div></div><div className="admin-quick-access-grid">{quickLinks.map(({ to, icon: Icon, title, text }) => <Link className="admin-quick-access-item" to={to} key={to}><span><Icon size={18} /></span><div><h3>{title}</h3><p>{text}</p></div></Link>)}</div></section>
  </div>;
}

export default AdminDashboard;
