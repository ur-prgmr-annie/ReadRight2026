import { useEffect, useMemo, useState } from "react";
import { BarChart3, Users, GraduationCap, BookOpen, ClipboardList, Download, CalendarDays, TrendingUp, Filter, RefreshCw, Search } from "lucide-react";
import { getAdminReportsData } from "../../firebase/adminReportsService";
import "./ReportsAnalytics.css";

const label = (value) => value === "admin" || value === "administrator" ? "Administrator" : value.charAt(0).toUpperCase() + value.slice(1);
const formatDate = (date) => date ? date.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" }) : "—";
const exportCSV = (filename, rows) => {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const quote = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const content = [headers.map(quote).join(","), ...rows.map((row) => headers.map((key) => quote(row[key])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
};

function ReportsAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState(6);
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [search, setSearch] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try { setData(await getAdminReportsData()); }
    catch (loadError) { console.error("Unable to load admin reports:", loadError); setError(loadError.message || "Unable to load reports."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const rows = useMemo(() => (data?.accounts || []).filter((user) => {
    const term = search.trim().toLowerCase();
    return (!term || [user.name, user.email, user.id].some((value) => value.toLowerCase().includes(term)))
      && (roleFilter === "All Roles" || label(user.role) === roleFilter)
      && (statusFilter === "All Statuses" || label(user.status) === statusFilter)
      && (gradeFilter === "All Grades" || user.grade === gradeFilter);
  }), [data, search, roleFilter, statusFilter, gradeFilter]);
  const trends = (data?.trends || []).slice(-period);
  const maxChart = Math.max(1, ...trends.flatMap((item) => [item.registrations, item.activities, item.completions]));
  const summary = data?.summary || { users: 0, students: 0, teachers: 0, admins: 0, materials: 0, activities: 0, completions: 0 };

  const accountExport = () => exportCSV("ReadRight_All_User_Report.csv", rows.map((user) => ({
    userId: user.id, name: user.name, email: user.email, role: label(user.role), status: label(user.status), grade: user.grade, section: user.section,
    activitiesSubmitted: user.activitiesCompleted, resourcesManaged: user.resourcesManaged, classesManaged: user.classesManaged,
    averageGradedScore: user.averageScore === null ? "No graded scores" : `${user.averageScore}%`, registered: formatDate(user.createdAt),
  })));

  return <div className="admin-reports-page">
    <div className="admin-reports-header"><div><div className="admin-reports-breadcrumb">Administration / Reports &amp; Analytics</div><h1>Reports &amp; Analytics</h1><p>Live account and learning reports for all ReadRight users.</p></div><button className="admin-reports-export-btn" type="button" onClick={accountExport} disabled={loading}><Download size={17} />Export User Report</button></div>
    {error && <div className="admin-reports-error" role="alert">{error}<button type="button" onClick={load}><RefreshCw size={14} /> Retry</button></div>}

    <div className="admin-reports-stats">
      {[["Total Accounts", summary.users, Users, "blue"], ["Students", summary.students, GraduationCap, "green"], ["Teachers", summary.teachers, Users, "orange"], ["Administrators", summary.admins, ClipboardList, "purple"]].map(([title, value, Icon, color]) => <div className="admin-reports-stat-card" key={title}><div className={`admin-reports-stat-icon ${color}`}><Icon size={21} /></div><div><span>{title}</span><strong>{loading ? "—" : value}</strong></div></div>)}
    </div>

    <section className="admin-reports-section"><div className="admin-reports-section-header"><div><h2>System Activity Overview</h2><p>Registrations, resources created, and activity submissions from Firebase.</p></div><select className="admin-reports-period-select" value={period} onChange={(event) => setPeriod(Number(event.target.value))}><option value="3">Last 3 Months</option><option value="6">Last 6 Months</option><option value="12">Last 12 Months</option></select></div>
      <div className="admin-reports-chart-legend"><span><i className="legend-blue" />User Registrations</span><span><i className="legend-orange" />Resources Created</span><span><i className="legend-teal" />Activity Submissions</span></div>
      <div className="admin-reports-chart"><div className="admin-reports-y-axis"><span>{maxChart}</span><span>{Math.round(maxChart * .75)}</span><span>{Math.round(maxChart * .5)}</span><span>{Math.round(maxChart * .25)}</span><span>0</span></div><div className="admin-reports-chart-content"><div className="admin-reports-grid-lines">{[0, 1, 2, 3, 4].map((line) => <span key={line} />)}</div><div className="admin-reports-chart-bars">{trends.map((item) => <div className="admin-reports-chart-column" key={item.monthKey}><div className="admin-reports-bars">{[[item.registrations, "blue"], [item.activities, "orange"], [item.completions, "teal"]].map(([count, color]) => <div key={color} className={`admin-reports-bar ${color}`} style={{ height: `${Math.max(count ? 2 : 0, count / maxChart * 100)}%` }} title={`${count} ${color}`} />)}</div><span className="admin-reports-month">{new Date(`${item.monthKey}-01T00:00:00`).toLocaleDateString("en", { month: "short" })}</span></div>)}</div></div></div>
      <div className="admin-reports-chart-footer"><span><TrendingUp size={15} />Values reflect available Firebase records.</span><button type="button" onClick={() => exportCSV("ReadRight_Activity_Trends.csv", trends)}><Download size={15} />Export Trends</button></div>
    </section>

    <section className="admin-reports-section"><div className="admin-reports-section-header"><div><h2>Student Performance by Grade</h2><p>Average score across graded activity submissions.</p></div><div className="admin-reports-filter"><Filter size={15} /><select value={gradeFilter} onChange={(event) => setGradeFilter(event.target.value)}><option>All Grades</option><option>Grade 7</option><option>Grade 8</option><option>Grade 9</option><option>Grade 10</option></select></div></div><div className="admin-reports-performance-list">{(data?.grades || []).filter((item) => gradeFilter === "All Grades" || item.grade === gradeFilter).map((item) => <div className="admin-reports-performance-row" key={item.grade}><div className="admin-reports-grade-info"><strong>{item.grade}</strong><span>{item.students} students</span></div><div className="admin-reports-performance-track"><div className="admin-reports-performance-fill" style={{ width: `${item.average || 0}%` }} /></div><strong className="admin-reports-performance-score">{item.average === null ? "No scores" : `${item.average}%`}</strong></div>)}</div><div className="admin-reports-chart-footer"><span><BookOpen size={15} />No scores are shown when there are no graded submissions.</span><button type="button" onClick={() => exportCSV("ReadRight_Grade_Performance.csv", (data?.grades || []).map((item) => ({ ...item, average: item.average === null ? "No scores" : `${item.average}%` })))}><Download size={15} />Export Grade Report</button></div></section>

    <section className="admin-reports-section"><div className="admin-reports-section-header"><div><h2>All User Report</h2><p>Students, teachers, and administrators with activity and registration details.</p></div><span>{rows.length} accounts</span></div><div className="admin-user-report-filters"><label><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or ID" /></label><select aria-label="Filter role" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}><option>All Roles</option><option>Student</option><option>Teacher</option><option>Administrator</option></select><select aria-label="Filter status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All Statuses</option><option>Active</option><option>Pending</option><option>Inactive</option><option>Suspended</option></select><select aria-label="Filter grade" value={gradeFilter} onChange={(event) => setGradeFilter(event.target.value)}><option>All Grades</option><option>Grade 7</option><option>Grade 8</option><option>Grade 9</option><option>Grade 10</option></select></div><div className="admin-reports-table-wrapper"><table className="admin-reports-table"><thead><tr><th>User</th><th>Role</th><th>Grade / Section</th><th>Activity Submissions</th><th>Resources / Classes Managed</th><th>Average Score</th><th>Status</th><th>Registered</th></tr></thead><tbody>{loading ? <tr><td colSpan="8"><div className="admin-reports-empty">Loading Firebase reports…</div></td></tr> : rows.length ? rows.map((user) => <tr key={user.id}><td><div className="admin-reports-name-cell"><div className="admin-reports-file-icon"><Users size={16} /></div><div><strong>{user.name}</strong><span>{user.email || user.id}</span></div></div></td><td>{label(user.role)}</td><td>{user.grade}{user.section !== "—" ? ` / ${user.section}` : ""}</td><td>{user.role === "student" ? user.activitiesCompleted : "—"}</td><td>{user.role === "teacher" ? `${user.resourcesManaged} / ${user.classesManaged}` : "—"}</td><td>{user.role === "student" ? user.averageScore === null ? "—" : `${user.averageScore}%` : "—"}</td><td>{label(user.status)}</td><td>{formatDate(user.createdAt)}</td></tr>) : <tr><td colSpan="8"><div className="admin-reports-empty">No accounts match these filters.</div></td></tr>}</tbody></table></div><div className="admin-reports-chart-footer"><span><CalendarDays size={15} />{summary.users} registered accounts • {summary.completions} submitted activities • {summary.materials} materials • {summary.activities} class activities</span><button type="button" onClick={accountExport}><Download size={15} />Export Filtered Users</button></div></section>
  </div>;
}

export default ReportsAnalytics;
