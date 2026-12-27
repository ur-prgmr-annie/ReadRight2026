import { useCallback, useEffect, useMemo, useState } from "react";
import { BarChart3, BookOpen, CalendarDays, ClipboardCheck, Download, Filter, GraduationCap, RefreshCw, TrendingUp, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getTeacherClasses, getTeacherStudents } from "../../firebase/classService";
import { getTeacherActivities, getTeacherSubmissions } from "../../firebase/activityService";
import "./ReportsAnalytics.css";

const toDate = (value) => value?.toDate ? value.toDate() : value ? new Date(value) : null;
const exportCSV = (filename, rows) => {
  if (!rows.length) return;
  const keys = Object.keys(rows[0]);
  const quote = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = [keys.map(quote).join(","), ...rows.map((row) => keys.map((key) => quote(row[key])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
};
const inPeriod = (date, period) => {
  if (!date || Number.isNaN(date.getTime())) return false;
  const now = new Date();
  if (period === "This Month") return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  if (period === "Last Month") { const previous = new Date(now.getFullYear(), now.getMonth() - 1, 1); return date.getMonth() === previous.getMonth() && date.getFullYear() === previous.getFullYear(); }
  if (period === "This Quarter") return date >= new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1) && date <= now;
  const schoolYearStart = new Date(now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1, 6, 1);
  return date >= schoolYearStart && date <= now;
};
const typeLabel = (type) => ({ reading: "Reading", comprehension: "Reading", grammar: "Grammar", writing: "Writing", summarization: "Summarization" }[String(type || "").toLowerCase()] || "Other");
const formatDate = (value) => toDate(value)?.toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" }) || "—";

function ReportsAnalytics() {
  const { currentUser } = useAuth();
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [activities, setActivities] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [reportPeriod, setReportPeriod] = useState("This Month");
  const [rankingMetric, setRankingMetric] = useState("averageScore");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    if (!currentUser?.uid) { setLoading(false); return; }
    setLoading(true);
    setError("");
    try {
      const [classData, studentData, activityData, submissionData] = await Promise.all([
        getTeacherClasses(currentUser.uid), getTeacherStudents(currentUser.uid),
        getTeacherActivities(currentUser.uid), getTeacherSubmissions(currentUser.uid),
      ]);
      setClasses(classData);
      setStudents(studentData);
      setActivities(activityData);
      setSubmissions(submissionData);
    } catch (loadError) {
      console.error("Unable to load teacher reports:", loadError);
      setError(loadError.message || "Unable to load your class reports.");
    } finally { setLoading(false); }
  }, [currentUser?.uid]);

  useEffect(() => { loadReports(); }, [loadReports]);

  const activityMap = useMemo(() => new Map(activities.map((activity) => [activity.id, activity])), [activities]);
  const classMap = useMemo(() => new Map(classes.map((classItem) => [classItem.id, classItem])), [classes]);
  const filteredSubmissions = useMemo(() => submissions.filter((submission) => {
    const classItem = classMap.get(submission.classId);
    return inPeriod(toDate(submission.gradedAt || submission.submittedAt), reportPeriod)
      && (gradeFilter === "All Grades" || classItem?.gradeLevel === gradeFilter);
  }), [submissions, classMap, reportPeriod, gradeFilter]);
  const graded = filteredSubmissions.filter((submission) => submission.status === "graded" && Number(submission.totalPoints) > 0 && Number.isFinite(Number(submission.score)));
  const averageScore = (items) => {
    if (!items.length) return null;
    return Math.round(items.reduce((total, item) => total + Number(item.score) / Number(item.totalPoints) * 100, 0) / items.length);
  };
  const areaAverages = useMemo(() => ["reading", "grammar", "writing", "summarization"].map((type, index) => {
    const scores = graded.filter((submission) => String(activityMap.get(submission.activityId)?.activityType || "").toLowerCase() === type);
    return { type, label: typeLabel(type), score: averageScore(scores), color: ["blue", "orange", "teal", "purple"][index] };
  }), [graded, activityMap]);
  const gradeRows = useMemo(() => ["Grade 7", "Grade 8", "Grade 9", "Grade 10"].map((grade) => {
    const gradeClasses = classes.filter((classItem) => classItem.gradeLevel === grade);
    const gradeClassIds = new Set(gradeClasses.map((classItem) => classItem.id));
    const scores = graded.filter((submission) => gradeClassIds.has(submission.classId));
    const gradeStudents = students.filter((student) => student.classes?.some((item) => item.gradeLevel === grade));
    return { grade, students: gradeStudents.length, score: averageScore(scores), submissions: filteredSubmissions.filter((submission) => gradeClassIds.has(submission.classId)).length };
  }).filter((item) => gradeFilter === "All Grades" || item.grade === gradeFilter), [classes, students, graded, filteredSubmissions, gradeFilter]);
  const monthly = useMemo(() => Array.from({ length: 6 }, (_, index) => {
    const current = new Date();
    const monthDate = new Date(current.getFullYear(), current.getMonth() - 5 + index, 1);
    const matches = submissions.filter((submission) => {
      const date = toDate(submission.submittedAt);
      const classItem = classMap.get(submission.classId);
      return date && date.getMonth() === monthDate.getMonth() && date.getFullYear() === monthDate.getFullYear() && (gradeFilter === "All Grades" || classItem?.gradeLevel === gradeFilter);
    });
    return { month: monthDate.toLocaleDateString("en", { month: "short" }), submissions: matches.length, evaluated: matches.filter((item) => item.status === "graded").length };
  }), [submissions, classMap, gradeFilter]);
  const maxMonthly = Math.max(1, ...monthly.map((item) => Math.max(item.submissions, item.evaluated)));
  const recentRows = [...filteredSubmissions].sort((a, b) => (toDate(b.submittedAt)?.getTime() || 0) - (toDate(a.submittedAt)?.getTime() || 0)).slice(0, 30);
  const classAverage = averageScore(graded);
  const studentRankings = useMemo(() => {
    const roster = students.flatMap((student) => {
      const gradeLevels = [...new Set((student.classes || [])
        .map((item) => item.gradeLevel)
        .filter((grade) => grade && (gradeFilter === "All Grades" || grade === gradeFilter)))];
      return gradeLevels.flatMap((grade) => {
        const gradeClassIds = new Set(classes.filter((item) => item.gradeLevel === grade).map((item) => item.id));
        const studentSubmissions = filteredSubmissions.filter((submission) =>
          submission.studentId === student.studentId && gradeClassIds.has(submission.classId)
        );
        const studentGraded = studentSubmissions.filter((submission) => submission.status === "graded" && Number(submission.totalPoints) > 0 && Number.isFinite(Number(submission.score)));
        const activityScores = studentGraded.map((submission) => Number(submission.score) / Number(submission.totalPoints) * 100);
        const scores = activityScores;
        return [{
          studentId: student.studentId,
          grade,
          name: student.fullName || student.name || "Student",
          activities: studentGraded.length,
          averageScore: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null
        }];
      });
    });
    const eligible = roster
      .filter((student) => rankingMetric !== "averageScore" || student.averageScore !== null)
      .sort((a, b) => a.grade.localeCompare(b.grade) || (b[rankingMetric] ?? -1) - (a[rankingMetric] ?? -1) || a.name.localeCompare(b.name));
    let previousGrade = null;
    let previousValue = null;
    let currentRank = 0;
    let gradePosition = 0;
    return eligible.map((student) => {
      if (student.grade !== previousGrade) {
        previousGrade = student.grade;
        previousValue = null;
        currentRank = 0;
        gradePosition = 0;
      }
      gradePosition += 1;
      const value = student[rankingMetric];
      if (value !== previousValue) currentRank = gradePosition;
      previousValue = value;
      return { ...student, rank: currentRank };
    });
  }, [students, classes, filteredSubmissions, gradeFilter, reportPeriod, rankingMetric]);

  const rankingsByGrade = useMemo(() => {
    const groups = new Map();
    studentRankings.forEach((student) => {
      const rows = groups.get(student.grade) || [];
      rows.push(student);
      groups.set(student.grade, rows);
    });
    return [...groups.entries()].map(([grade, groupStudents]) => ({ grade, students: groupStudents }));
  }, [studentRankings]);
  const exportReport = () => exportCSV("ReadRight_Teacher_Class_Report.csv", recentRows.map((submission) => {
    const activity = activityMap.get(submission.activityId);
    const classItem = classMap.get(submission.classId);
    const student = students.find((item) => item.studentId === submission.studentId);
    return { student: submission.studentName || submission.fullName || student?.fullName || "Student", class: classItem?.className || "Class", grade: classItem?.gradeLevel || "—", section: classItem?.section || "—", activity: submission.activityTitle || activity?.title || "Activity", type: typeLabel(activity?.activityType), status: submission.status, score: submission.status === "graded" && Number(submission.totalPoints) > 0 ? `${Math.round(Number(submission.score) / Number(submission.totalPoints) * 100)}%` : "—", submittedAt: formatDate(submission.submittedAt) };
  }));

  return <div className="reports-analytics-page">
    <div className="reports-page-header"><div><span className="reports-page-label">TEACHER PORTAL</span><h1>Reports &amp; Analytics</h1><p>Live performance and submission reports for your classes.</p></div><button className="reports-export-btn" type="button" onClick={exportReport} disabled={loading}><Download size={16} /> Export Report</button></div>
    {error && <div className="teacher-reports-error" role="alert">{error}<button type="button" onClick={loadReports}><RefreshCw size={14} /> Retry</button></div>}
    <div className="reports-filter-card"><div className="reports-filter-group"><label>Grade Level</label><select value={gradeFilter} onChange={(event) => setGradeFilter(event.target.value)}><option>All Grades</option><option>Grade 7</option><option>Grade 8</option><option>Grade 9</option><option>Grade 10</option></select></div><div className="reports-filter-group"><label>Report Period</label><select value={reportPeriod} onChange={(event) => setReportPeriod(event.target.value)}><option>This Month</option><option>Last Month</option><option>This Quarter</option><option>This School Year</option></select></div><div className="reports-filter-note"><span><Filter size={15} /></span><p>{loading ? "Loading class records…" : `${classes.length} classes • ${students.length} students • ${filteredSubmissions.length} submissions in this view`}</p><button type="button" onClick={loadReports} disabled={loading}><RefreshCw size={14} /> Refresh</button></div></div>

    <div className="reports-summary-grid">{[["Class Average", classAverage, "Across graded submissions", BarChart3, "blue"], ["Reading Performance", areaAverages[0].score, "Average graded reading score", BookOpen, "teal"], ["Grammar Performance", areaAverages[1].score, "Average graded grammar score", GraduationCap, "orange"], ["Writing Performance", areaAverages[2].score, "Average graded writing score", ClipboardCheck, "purple"]].map(([title, value, caption, Icon, color]) => <div className="reports-summary-card" key={title}><div className={`reports-summary-icon ${color}`}><Icon size={21} /></div><div><p>{title}</p><h2>{loading ? "—" : value === null ? "—" : `${value}%`}</h2><span>{caption}</span></div></div>)}</div>

    <section className="reports-panel student-rankings-panel">
      <div className="reports-panel-heading">
        <div><h2>Student Rankings</h2><p>Separate rankings for each year level, using the selected report period.</p></div>
        <label className="student-rankings-filter">Rank by
          <select value={rankingMetric} onChange={(event) => setRankingMetric(event.target.value)}>
            <option value="averageScore">Average score</option>
            <option value="activities">Completed activities</option>
          </select>
        </label>
      </div>
      {loading ? (
        <div className="reports-empty-state">Loading student rankings…</div>
      ) : rankingsByGrade.length ? (
        <div className="student-rankings-grade-grid">
          {rankingsByGrade.map((group) => (
            <section className="student-rankings-grade-card" key={group.grade}>
              <h3>{group.grade}</h3>
              <div className="reports-table-wrapper">
                <table className="reports-table">
                  <thead><tr><th>Rank</th><th>Student</th><th>{rankingMetric === "averageScore" ? "Average score" : "Completed activities"}</th></tr></thead>
                  <tbody>
                    {group.students.map((student) => (
                      <tr key={student.studentId}>
                        <td>#{student.rank}</td>
                        <td>{student.name}</td>
                        <td>{rankingMetric === "averageScore" ? String(student.averageScore) + "%" : student.activities}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="reports-empty-state">
          {rankingMetric === "averageScore" ? "No graded scores in this report period." : "No student activity in this report period."}
        </div>
      )}
    </section>
    <div className="reports-content-grid"><section className="reports-panel performance-panel"><div className="reports-panel-heading"><div><h2>Performance by Learning Area</h2><p>Average of graded submissions in the selected period.</p></div></div><div className="performance-bars">{areaAverages.map((item) => <div className="performance-bar-item" key={item.type}><div className="performance-bar-label"><span>{item.label}</span><strong>{item.score === null ? "No scores" : `${item.score}%`}</strong></div><div className="performance-bar-track"><div className={`performance-bar-fill ${item.color}`} style={{ width: `${item.score || 0}%` }} /></div></div>)}</div></section>
      <section className="reports-panel grade-performance-panel"><div className="reports-panel-heading"><div><h2>Grade Performance</h2><p>Classes and graded activity results by grade.</p></div></div><div className="grade-performance-list">{gradeRows.map((item) => <div className="grade-performance-item" key={item.grade}><div className="grade-performance-info"><strong>{item.grade}</strong><span>{item.score === null ? "No scores" : `${item.score}%`} · {item.students} students</span></div><div className="grade-performance-track"><div className="grade-performance-fill" style={{ width: `${item.score || 0}%` }} /></div></div>)}{!gradeRows.length && <p className="reports-empty-state">No classes found for this grade.</p>}</div></section></div>

    <section className="reports-panel monthly-reports-panel"><div className="reports-panel-heading"><div><h2>Monthly Submission Trends</h2><p>Submitted and graded class activities for your classes.</p></div><div className="monthly-chart-legend"><span><i className="legend-submissions" /> Submissions</span><span><i className="legend-evaluated" /> Graded</span></div></div><div className="monthly-chart">{monthly.map((item) => <div className="monthly-chart-column" key={item.month}><div className="monthly-chart-bars"><div className="monthly-bar submissions" style={{ height: `${item.submissions / maxMonthly * 100}%` }} title={`${item.submissions} submissions`} /><div className="monthly-bar evaluated" style={{ height: `${item.evaluated / maxMonthly * 100}%` }} title={`${item.evaluated} graded`} /></div><span>{item.month}</span></div>)}</div><div className="monthly-chart-scale"><span>0</span><span>{Math.round(maxMonthly / 4)}</span><span>{Math.round(maxMonthly / 2)}</span><span>{Math.round(maxMonthly * .75)}</span><span>{maxMonthly}</span></div></section>

    <section className="reports-panel recent-reports-panel"><div className="reports-panel-heading"><div><h2>Student Submission Report</h2><p>Latest submissions filtered by grade and period.</p></div><span className="reports-count">{recentRows.length} records</span></div><div className="reports-table-wrapper"><table className="reports-table"><thead><tr><th>Student</th><th>Class</th><th>Activity</th><th>Type</th><th>Submitted</th><th>Status</th><th>Score</th></tr></thead><tbody>{loading ? <tr><td colSpan="7" className="reports-empty-state">Loading submissions…</td></tr> : recentRows.length ? recentRows.map((submission) => { const activity = activityMap.get(submission.activityId); const classItem = classMap.get(submission.classId); const student = students.find((item) => item.studentId === submission.studentId); const score = submission.status === "graded" && Number(submission.totalPoints) > 0 ? `${Math.round(Number(submission.score) / Number(submission.totalPoints) * 100)}%` : "—"; return <tr key={submission.id}><td>{submission.studentName || submission.fullName || student?.fullName || "Student"}</td><td>{classItem ? `${classItem.gradeLevel} ${classItem.section}` : "Class"}</td><td>{submission.activityTitle || activity?.title || "Activity"}</td><td>{typeLabel(activity?.activityType)}</td><td>{formatDate(submission.submittedAt)}</td><td><span className="reports-completed-status">{submission.status}</span></td><td>{score}</td></tr>; }) : <tr><td colSpan="7" className="reports-empty-state">No submissions match the selected grade and period.</td></tr>}</tbody></table></div></section>
  </div>;
}

export default ReportsAnalytics;
