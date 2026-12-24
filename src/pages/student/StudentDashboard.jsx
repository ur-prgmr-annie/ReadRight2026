import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, Clock, Flame, GraduationCap, Play, PenTool, RefreshCw, Target, Trophy } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getStudentActivities, getStudentSubmissions } from "../../firebase/activityService";
import { getStudentAchievementData } from "../../firebase/achievementService";
import { getStudentGrammarProgress } from "../../firebase/grammarProgressService";
import { getPublishedGrammarLessons } from "../../firebase/grammarLessonService";
import { getRecommendedMaterials } from "../../firebase/materialService";
import "./StudentDashboard.css";

const completedStatuses = new Set(["submitted", "graded", "completed"]);
const dateValue = (value) => value?.toDate ? value.toDate() : value ? new Date(value) : null;

function StudentDashboard() {
  const { currentUser, userProfile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!currentUser?.uid) return;
    setLoading(true);
    setError("");
    const requests = await Promise.allSettled([
      getStudentActivities(currentUser.uid),
      getStudentSubmissions(currentUser.uid),
      getStudentGrammarProgress(),
      getPublishedGrammarLessons(),
      getRecommendedMaterials(),
      getStudentAchievementData(currentUser.uid),
    ]);
    const failed = requests.find((result) => result.status === "rejected");
    if (failed) {
      console.error("Unable to load student dashboard data:", failed.reason);
      setError(failed.reason?.message || "Some dashboard data could not be loaded.");
    }
    const value = (index) => requests[index].status === "fulfilled" ? requests[index].value : [];
    setDashboard({ activities: value(0), submissions: value(1), progress: value(2), lessons: value(3), materials: value(4), achievement: requests[5].status === "fulfilled" ? requests[5].value : null });
    setLoading(false);
  }, [currentUser?.uid]);

  useEffect(() => {
    if (!authLoading && currentUser?.uid) loadDashboard();
    else if (!authLoading) setLoading(false);
  }, [authLoading, currentUser?.uid, loadDashboard]);

  const data = dashboard || { activities: [], submissions: [], progress: [], lessons: [], materials: [], achievement: null };
  const submissionsByActivity = useMemo(() => new Map(data.submissions.map((submission) => [submission.activityId, submission])), [data.submissions]);
  const pendingActivities = data.activities.filter((activity) => !completedStatuses.has(submissionsByActivity.get(activity.id)?.status));
  const completedActivities = data.submissions.filter((submission) => completedStatuses.has(submission.status)).length;
  const completedLessons = data.progress.filter((item) => item.status === "completed").length;
  const lessonPercent = data.lessons.length ? Math.round((completedLessons / data.lessons.length) * 100) : 0;
  const todayKey = new Date().toDateString();
  const activityToday = (data.achievement?.learningEvents || []).filter((event) => event.date?.toDateString?.() === todayKey).length;
  const name = userProfile?.firstName || currentUser?.displayName?.split(" ")[0] || "Student";

  const learningCards = [
    ...pendingActivities.slice(0, 2).map((activity) => ({ id: `activity-${activity.id}`, category: String(activity.activityType || "activity").toUpperCase(), title: activity.title, description: activity.description || "Class activity assigned to you.", duration: activity.dueDate ? `Due ${dateValue(activity.dueDate)?.toLocaleDateString() || "soon"}` : "Class activity", progress: 0, color: activity.activityType === "grammar" ? "orange" : activity.activityType === "writing" ? "teal" : "blue", icon: activity.activityType === "writing" ? PenTool : BookOpen, action: () => navigate("/student/activities") })),
    ...data.lessons.filter((lesson) => !data.progress.some((item) => item.lessonId === lesson.id && item.status === "completed")).slice(0, 3).map((lesson) => ({ id: `lesson-${lesson.id}`, category: "GRAMMAR", title: lesson.title, description: lesson.description || "Continue building your grammar skills.", duration: "Grammar lesson", progress: data.progress.find((item) => item.lessonId === lesson.id)?.progress || 0, color: "orange", icon: GraduationCap, action: () => navigate(`/student/grammar-lessons/${lesson.id}`) })),
    ...data.materials.slice(0, 2).map((material) => ({ id: `material-${material.id}`, category: "READING", title: material.title, description: material.description || "A reading resource for your grade level.", duration: "Reading material", progress: 0, color: "blue", icon: BookOpen, action: () => navigate("/student/reading-library") })),
  ].slice(0, 3);

  const upcoming = pendingActivities.slice(0, 3);
  const greeting = `${name}, here’s your learning progress and assigned work.`;

  return <div className="student-page"><div className="dashboard-content">
    <section className="welcome-section"><div><span className="welcome-date"><CalendarDays size={15} /> YOUR LEARNING SPACE</span><h1>Hello, {name}!</h1><p>{greeting}</p></div><div className="welcome-badge"><div className="welcome-badge-icon"><Flame size={24} /></div><div><strong>{data.achievement?.currentStreak || 0}-Day Streak</strong><span>Based on your learning activity</span></div></div></section>

    {error && <div className="student-dashboard-error" role="alert">{error}<button type="button" onClick={loadDashboard}><RefreshCw size={14} /> Refresh</button></div>}
    <section className="stats-grid">
      {[
        { label: "Completed Activities", value: completedActivities, caption: "Submitted or graded", icon: BookOpen, color: "stat-blue" },
        { label: "Grammar Progress", value: `${lessonPercent}%`, caption: `${completedLessons} of ${data.lessons.length} lessons completed`, icon: GraduationCap, color: "stat-orange" },
        { label: "Tasks To Do", value: pendingActivities.length, caption: "Assigned class activities", icon: PenTool, color: "stat-teal" },
        { label: "Learning Points", value: data.achievement?.learningPoints || 0, caption: "Earned through completed work", icon: Trophy, color: "stat-purple" },
      ].map((item) => <div className="stat-card" key={item.label}><div className={`stat-icon ${item.color}`}><item.icon size={21} /></div><div><span>{item.label}</span><h2>{loading ? "—" : item.value}</h2><small>{item.caption}</small></div></div>)}
    </section>

    <section className="learning-goal-card"><div className="goal-icon"><Target size={24} /></div><div className="goal-information"><div className="goal-heading"><div><h3>Today’s Learning</h3><p>{activityToday ? "Your learning activity is recorded for today." : "Start an activity to build your learning streak."}</p></div><strong>{activityToday} {activityToday === 1 ? "activity" : "activities"}</strong></div><div className="goal-progress"><div className="goal-progress-fill" style={{ width: activityToday ? "100%" : "0%" }} /></div><span className="goal-caption">Your dashboard updates when you complete lessons and class activities.</span></div></section>

    <section className="dashboard-section"><div className="section-heading"><div><h2>Continue Learning</h2><p>Assigned activities and learning resources from your grade.</p></div><button className="view-all-button" type="button" onClick={() => navigate("/student/activities")}>View Activities <ArrowRight size={16} /></button></div>
      {loading ? <div className="dashboard-panel">Loading your learning items…</div> : learningCards.length ? <div className="learning-grid">{learningCards.map((item) => { const Icon = item.icon; return <article className="learning-card" key={item.id}><div className={`learning-card-icon ${item.color}`}><Icon size={23} /></div><span className={`activity-category ${item.color}`}>{item.category}</span><h3>{item.title}</h3><p>{item.description}</p><div className="activity-duration"><Clock size={14} />{item.duration}</div><div className="activity-progress-heading"><span>Progress</span><strong>{item.progress}%</strong></div><div className="activity-progress"><div className={`activity-progress-fill ${item.color}`} style={{ width: `${item.progress}%` }} /></div><button className="continue-button" type="button" onClick={item.action}><Play size={15} />{item.progress ? "Continue Learning" : "Open"}</button></article>; })}</div> : <div className="dashboard-panel dashboard-empty"><BookOpen size={20} /><span>No activities or learning materials are available yet. Join a class or check back later.</span></div>}
    </section>

    <section className="dashboard-bottom-grid"><div className="dashboard-panel"><div className="section-heading"><div><h2>Recommended for You</h2><p>Published resources for your grade.</p></div></div>{data.materials.slice(0, 3).map((material) => <button className="recommendation-item dashboard-click-row" type="button" key={material.id} onClick={() => navigate("/student/reading-library")}><span className="recommendation-icon"><BookOpen size={20} /></span><span className="recommendation-info"><strong>{material.title}</strong><span>{material.difficulty || "Reading material"}</span></span><ArrowRight size={18} /></button>)}{!loading && !data.materials.length && <div className="dashboard-empty">No recommended reading materials are published for your grade yet.</div>}</div>
      <div className="dashboard-panel"><div className="section-heading"><div><h2>Upcoming Tasks</h2><p>Activities assigned to your classes.</p></div></div>{upcoming.map((activity) => { const due = dateValue(activity.dueDate); return <div className="upcoming-task" key={activity.id}><span className="task-status" /><div className="task-info"><strong>{activity.title}</strong><span>{activity.activityType || "Class activity"}</span></div><span className="task-deadline">{due ? due.toLocaleDateString() : "No due date"}</span></div>; })}{!loading && !upcoming.length && <div className="completed-task"><CheckCircle2 size={16} />No pending class tasks.</div>}</div></section>

    <footer className="dashboard-footer">© {new Date().getFullYear()} ReadRight. READ. UNDERSTAND. WRITE. IMPROVE.</footer>
  </div></div>;
}

export default StudentDashboard;
