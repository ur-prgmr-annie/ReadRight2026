import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, RefreshCw, Search, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getTeacherStudents } from "../../firebase/classService";
import {
  getTeacherGrammarPracticeAttempts,
  getTeacherGrammarPracticeLeaderboard
} from "../../firebase/grammarPracticeService";
import "./StudentSubmissions.css";

function GrammarPracticeSubmissions({ embedded = false, rankingOnly = false }) {
  const { currentUser } = useAuth();
  const [attempts, setAttempts] = useState([]);
  const [rankingRows, setRankingRows] = useState([]);
  const [gradeLevels, setGradeLevels] = useState([]);
  const [rankingGradeLevel, setRankingGradeLevel] = useState("All");
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadAttempts = useCallback(async (showLoader = true) => {
    if (!currentUser?.uid) return;
    if (showLoader) setLoading(true);
    else setRefreshing(true);
    setError("");
    try {
      const students = await getTeacherStudents(currentUser.uid);
      const results = await getTeacherGrammarPracticeAttempts(
        currentUser.uid,
        students.map((student) => student.studentId)
      );
      const studentById = new Map(students.map((student) => [student.studentId, student]));
      setAttempts(results.map((attempt) => ({
        ...attempt,
        studentName: studentById.get(attempt.studentId)?.fullName || "Student"
      })));
      const rankingResult = await getTeacherGrammarPracticeLeaderboard(currentUser.uid);
      setRankingRows(rankingResult.leaderboard || []);
      setGradeLevels(rankingResult.gradeLevels || []);
    } catch (loadError) {
      console.error("Unable to load grammar practice attempts:", loadError);
      setError(loadError.message || "Unable to load grammar practice attempts.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentUser?.uid]);

  useEffect(() => { loadAttempts(); }, [loadAttempts]);

  const groups = useMemo(() => {
    const grouped = new Map();
    attempts.forEach((attempt) => {
      const key = `${attempt.studentId}_${attempt.practiceId || attempt.practiceTitle || attempt.category}`;
      if (!grouped.has(key)) grouped.set(key, {
        id: key,
        studentId: attempt.studentId,
        studentName: attempt.studentName,
        practiceId: attempt.practiceId,
        practiceTitle: attempt.practiceTitle || "Grammar practice",
        category: attempt.category || "Grammar",
        attempts: []
      });
      grouped.get(key).attempts.push(attempt);
    });
    return [...grouped.values()].map((group) => {
      const orderedAttempts = [...group.attempts].sort((a, b) => {
        const dateA = a.completedAt?.toMillis?.() || new Date(a.completedAt || 0).getTime();
        const dateB = b.completedAt?.toMillis?.() || new Date(b.completedAt || 0).getTime();
        return dateB - dateA;
      });
      const bestAttempt = orderedAttempts.reduce((best, attempt) =>
        !best || Number(attempt.score) > Number(best.score) ? attempt : best, null);
      return { ...group, attempts: orderedAttempts, bestAttempt };
    }).sort((a, b) => b.attempts.length - a.attempts.length);
  }, [attempts]);

  const filteredGroups = useMemo(() => groups.filter((group) => {
    const term = search.trim().toLowerCase();
    return !term || [group.studentName, group.studentId, group.practiceTitle, group.category]
      .some((value) => String(value || "").toLowerCase().includes(term));
  }), [groups, search]);

  const filteredRanking = useMemo(() => rankingRows.filter((student) =>
    rankingGradeLevel === "All" || student.gradeLevel === rankingGradeLevel
  ), [rankingRows, rankingGradeLevel]);

  const formatDate = (timestamp) => {
    const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp || 0);
    return Number.isNaN(date.getTime()) || date.getTime() === 0 ? "Not available" : date.toLocaleString();
  };
  const initials = (name) => name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <div className={embedded ? "grammar-practice-submissions embedded" : "student-submissions-page grammar-practice-submissions"}>
      {!embedded && <div className="submissions-page-header">
        <div>
          <span className="submissions-page-label">TEACHER PORTAL</span>
          <h1>Grammar Practice Submissions</h1>
          <p>Review best scores and attempt history from students in your classes.</p>
        </div>
      </div>}

      {error && <div className="submission-error-message">{error}</div>}

      <section className="grammar-submission-ranking">
        <label className="grammar-submission-ranking-filter">Year level
          <select value={rankingGradeLevel} onChange={(event) => setRankingGradeLevel(event.target.value)}>
            <option value="All">All year levels</option>
            {gradeLevels.map((gradeLevel) => <option value={gradeLevel} key={gradeLevel}>{gradeLevel}</option>)}
          </select>
        </label>
        <div><span>GRAMMAR PRACTICE</span><h2>Student ranking</h2><p>Average best score per completed practice, ranked separately by year level.</p></div>
        {loading ? <p>Loading ranking…</p> : filteredRanking.length ? <div className="grammar-submission-ranking-table"><table><thead><tr><th>Rank</th><th>Student</th><th>Average best score</th><th>Practices</th></tr></thead><tbody>{filteredRanking.map((student) => <tr key={`${student.gradeLevel}-${student.studentId}`}><td>#{student.rank}</td><td>{student.name}{rankingGradeLevel === "All" ? ` (${student.gradeLevel})` : ""}</td><td>{student.value}%</td><td>{student.practiceCount}</td></tr>)}</tbody></table></div> : <p>No grammar practice scores to rank yet.</p>}
      </section>

      {!rankingOnly && <div className="submissions-list-card">
        <div className="submissions-list-heading">
          <div>
            <h2>Grammar Practice Results</h2>
            <p>Best score is recorded for each student and practice. Open a row to view all attempts.</p>
          </div>
          <button type="button" className="submissions-refresh-btn" onClick={() => loadAttempts(false)} disabled={refreshing || loading}>
            <RefreshCw size={15} className={refreshing ? "refresh-spinning" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="submissions-filter-toolbar">
          <div className="submissions-search-box">
            <Search size={18} />
            <input type="text" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search student or practice..." />
          </div>
        </div>

        <div className="submissions-table-wrapper">
          <table className="submissions-table">
            <thead><tr><th>STUDENT</th><th>PRACTICE</th><th>CATEGORY</th><th>ATTEMPTS</th><th>BEST SCORE</th><th>ACTION</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan="6" className="submissions-empty-state">Loading grammar practice attempts...</td></tr> : filteredGroups.length ? filteredGroups.map((group) => (
                <tr key={group.id}>
                  <td><div className="submission-student-cell"><div className="submission-avatar">{initials(group.studentName || "Student")}</div><div><strong>{group.studentName || "Student"}</strong><small>{group.studentId}</small></div></div></td>
                  <td className="submission-activity-name">{group.practiceTitle}</td>
                  <td>{group.category}</td>
                  <td>{group.attempts.length}/3</td>
                  <td><span className="submission-status evaluated">{Number(group.bestAttempt?.score) || 0}%</span></td>
                  <td><button type="button" className="submission-view-btn" onClick={() => setSelectedGroup(group)}><Eye size={15} /> View history</button></td>
                </tr>
              )) : <tr><td colSpan="6" className="submissions-empty-state">{search ? "No matching grammar practice results." : "No grammar practice attempts yet."}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>}

      {selectedGroup && <div className="submission-modal-overlay" onClick={() => setSelectedGroup(null)}>
        <section className="submission-review-modal" onClick={(event) => event.stopPropagation()}>
          <div className="submission-modal-header">
            <div><span>ATTEMPT HISTORY</span><h2>{selectedGroup.studentName} - {selectedGroup.practiceTitle}</h2><p>Best score: {Number(selectedGroup.bestAttempt?.score) || 0}%</p></div>
            <button type="button" onClick={() => setSelectedGroup(null)} aria-label="Close history"><X size={20} /></button>
          </div>
          <div className="grammar-attempt-answers">
            {selectedGroup.attempts.map((attempt, index) => <article className="grammar-attempt-answer" key={attempt.id}>
              <strong>Attempt {attempt.attemptNumber || selectedGroup.attempts.length - index} - {Number(attempt.score) || 0}%{attempt.id === selectedGroup.bestAttempt?.id ? " (Best score)" : ""}</strong>
              <p><span>Completed:</span> {formatDate(attempt.completedAt)}</p>
              <p><span>Answers correct:</span> {attempt.correctAnswers || 0}/{attempt.totalQuestions || 0}</p>
              <button type="button" className="submission-view-btn" onClick={() => setSelectedAttempt(attempt)}><Eye size={15} /> View answers</button>
            </article>)}
          </div>
        </section>
      </div>}

      {selectedAttempt && <div className="submission-modal-overlay grammar-answer-overlay" onClick={() => setSelectedAttempt(null)}>
        <section className="submission-review-modal" onClick={(event) => event.stopPropagation()}>
          <div className="submission-modal-header">
            <div><span>ATTEMPT REVIEW</span><h2>{selectedAttempt.practiceTitle || "Grammar practice"}</h2><p>{formatDate(selectedAttempt.completedAt)} - {Number(selectedAttempt.score) || 0}%</p></div>
            <button type="button" onClick={() => setSelectedAttempt(null)} aria-label="Close answers"><X size={20} /></button>
          </div>
          <div className="grammar-attempt-answers">
            {(selectedAttempt.answers || []).map((answer, index) => <article className="grammar-attempt-answer" key={`${selectedAttempt.id}-${answer.questionId || index}`}>
              <strong>{index + 1}. {answer.question || "Question"}</strong>
              <p><span>Student answer:</span> {answer.selectedOption || "No answer"}</p>
              <p><span>Correct answer:</span> {answer.correctOption || "Not available"}</p>
              {answer.explanation && <p><span>Explanation:</span> {answer.explanation}</p>}
              <span className={`grammar-attempt-result ${answer.isCorrect ? "correct" : "incorrect"}`}>{answer.isCorrect ? "Correct" : "Incorrect"}</span>
            </article>)}
            {!selectedAttempt.answers?.length && <p className="submissions-empty-state">No answer details were saved for this attempt.</p>}
          </div>
        </section>
      </div>}
    </div>
  );
}

export default GrammarPracticeSubmissions;
