import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Crown,
  Flame,
  GraduationCap,
  LockKeyhole,
  Medal,
  RefreshCw,
  Sparkles,
  Star,
  Target,
  Trophy,
  Users,
  Zap,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import {
  getStudentAchievementData,
  getStudentAchievementLeaderboard,
} from "../../firebase/achievementService";
import "./StudentDashboard.css";
import "./StudentAchievements.css";

const formatDate = (date) => {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
};

const getMilestoneDate = (events, predicate, target = 1) => {
  const matchingEvents = events.filter(predicate).sort((a, b) => a.date - b.date);
  return matchingEvents[target - 1]?.date || null;
};

const buildAchievements = (stats) => {
  const events = stats?.learningEvents || [];
  const definitions = [
    {
      id: "first-step",
      title: "First Steps",
      description: "Complete your first lesson, practice, or class activity.",
      category: "Getting Started",
      icon: GraduationCap,
      color: "blue",
      value: events.length,
      target: 1,
      earnedAt: getMilestoneDate(events, () => true),
    },
    {
      id: "grammar-practice",
      title: "Grammar Explorer",
      description: "Complete 5 grammar practice sessions.",
      category: "Grammar",
      icon: Sparkles,
      color: "orange",
      value: stats?.completedAttempts || 0,
      target: 5,
      earnedAt: getMilestoneDate(events, (event) => event.type === "grammar-practice", 5),
    },
    {
      id: "lesson-explorer",
      title: "Lesson Explorer",
      description: "Complete 5 grammar lessons.",
      category: "Lessons",
      icon: BookOpen,
      color: "teal",
      value: stats?.completedLessons || 0,
      target: 5,
      earnedAt: getMilestoneDate(events, (event) => event.type === "grammar-lesson", 5),
    },
    {
      id: "activity-finisher",
      title: "Activity Finisher",
      description: "Submit 5 class activities.",
      category: "Activities",
      icon: Target,
      color: "purple",
      value: stats?.completedActivities || 0,
      target: 5,
      earnedAt: getMilestoneDate(events, (event) => event.id.startsWith("submission-"), 5),
    },
    {
      id: "perfect-score",
      title: "Perfect Score",
      description: "Earn a 100% score on a practice or graded activity.",
      category: "Performance",
      icon: Star,
      color: "yellow",
      value: stats?.perfectScores || 0,
      target: 1,
      earnedAt: getMilestoneDate(events, (event) => event.score === 100),
    },
    {
      id: "steady-learner",
      title: "Steady Learner",
      description: "Learn on 7 consecutive days.",
      category: "Consistency",
      icon: Flame,
      color: "orange",
      value: stats?.longestStreak || 0,
      target: 7,
      earnedAt: null,
    },
    {
      id: "high-achiever",
      title: "High Achiever",
      description: "Average at least 85% across 5 scored activities.",
      category: "Performance",
      icon: Crown,
      color: "yellow",
      value: stats?.scoreCount >= 5 ? stats.averageScore || 0 : 0,
      target: 85,
      earnedAt: null,
      earned: (stats?.scoreCount || 0) >= 5 && (stats?.averageScore || 0) >= 85,
    },
  ];

  return definitions.map((item) => {
    const earned = item.earned ?? item.value >= item.target;
    const progress = earned
      ? 100
      : Math.min(99, Math.round((item.value / item.target) * 100));
    return { ...item, earned, progress };
  });
};

function StudentAchievements() {
  const { currentUser } = useAuth();
  const [filter, setFilter] = useState("All");
  const [rankBy, setRankBy] = useState("points");
  const [selectedAchievement, setSelectedAchievement] = useState(null);
  const [stats, setStats] = useState(null);
  const [leaderboardData, setLeaderboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [leaderboardError, setLeaderboardError] = useState("");

  const loadAchievements = useCallback(async (isRefresh = false) => {
    if (!currentUser?.uid) {
      setStats(null);
      setLeaderboardData(null);
      setLoading(false);
      return;
    }

    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");
    setLeaderboardError("");

    const [statsResult, leaderboardResult] = await Promise.allSettled([
      getStudentAchievementData(currentUser.uid),
      getStudentAchievementLeaderboard(),
    ]);

    if (statsResult.status === "fulfilled") {
      setStats(statsResult.value);
    } else {
      console.error("Achievement data loading error:", statsResult.reason);
      setError(statsResult.reason?.message || "Unable to load your achievements.");
    }

    if (leaderboardResult.status === "fulfilled") {
      setLeaderboardData(leaderboardResult.value);
    } else {
      console.error("Leaderboard loading error:", leaderboardResult.reason);
      setLeaderboardError(leaderboardResult.reason?.message || "Unable to load the leaderboard.");
    }

    setLoading(false);
    setRefreshing(false);
  }, [currentUser?.uid]);

  useEffect(() => {
    loadAchievements();
  }, [loadAchievements]);

  const achievements = useMemo(() => buildAchievements(stats), [stats]);
  const earnedAchievements = achievements.filter((item) => item.earned);
  const lockedAchievements = achievements.filter((item) => !item.earned);
  const filteredAchievements = achievements.filter((item) => {
    if (filter === "Earned") return item.earned;
    if (filter === "Locked") return !item.earned;
    return true;
  });
  const latestAchievement = earnedAchievements
    .filter((item) => item.earnedAt)
    .sort((a, b) => b.earnedAt - a.earnedAt)[0];
  const activeLeaderboard = leaderboardData?.leaderboards?.[rankBy] || (
    rankBy === "points" && leaderboardData
      ? {
          leaderboard: leaderboardData.leaderboard || [],
          currentStudentRank: leaderboardData.currentStudentRank,
          participantCount: leaderboardData.participantCount || 0
        }
      : null
  );
  const rankLabel = {
    points: "Learning points",
    activities: "Activities submitted",
    overall: "Overall score",
    grammar: "Grammar score",
    reading: "Reading score",
    writing: "Writing score"
  }[rankBy];

  if (loading) {
    return (
      <div className="student-page">
        <div className="achievements-page achievement-loading">
          <RefreshCw size={23} className="refresh-spinning" />
          <p>Loading your achievements and leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="student-page">
      <div className="achievements-page">
        <div className="achievements-heading">
          <div>
            <span className="achievements-eyebrow">
              <Sparkles size={14} /> CELEBRATE YOUR PROGRESS
            </span>
            <h1>My Achievements</h1>
            <p>See your milestones, compare your learning points, and find the skills to practice next.</p>
          </div>
          <button
            className="achievement-refresh-button"
            type="button"
            onClick={() => loadAchievements(true)}
            disabled={refreshing}
          >
            <RefreshCw size={16} className={refreshing ? "refresh-spinning" : ""} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {error && (
          <div className="achievement-error">
            {error}
            <button type="button" onClick={() => loadAchievements(true)}>Try again</button>
          </div>
        )}

        <div className="achievements-overview">
          <div className="achievement-overview-card main">
            <div className="achievement-overview-icon"><Trophy size={25} /></div>
            <div>
              <span>Total Achievements Earned</span>
              <h2>{earnedAchievements.length}</h2>
              <small>Keep learning to unlock more.</small>
            </div>
          </div>
          <div className="achievement-overview-card">
            <div className="achievement-small-icon blue"><Zap size={21} /></div>
            <div><h2>{stats?.learningPoints || 0}</h2><span>Learning Points</span></div>
          </div>
          <div className="achievement-overview-card">
            <div className="achievement-small-icon orange"><Flame size={20} /></div>
            <div><h2>{stats?.currentStreak || 0}</h2><span>Day Current Streak</span></div>
          </div>
          <div className="achievement-overview-card">
            <div className="achievement-small-icon teal"><Star size={21} /></div>
            <div>
              <h2>{stats?.averageScore === null || stats?.averageScore === undefined ? "—" : `${stats.averageScore}%`}</h2>
              <span>Scored Work Average</span>
            </div>
          </div>
        </div>

        <section className="achievement-progress-panel">
          <div className="achievement-progress-heading">
            <div>
              <h3>Your Achievement Journey</h3>
              <p>Badges are earned from completed work saved in ReadRight.</p>
            </div>
            <strong>{earnedAchievements.length}/{achievements.length}</strong>
          </div>
          <div className="achievement-progress-track">
            <div className="achievement-progress-fill" style={{ width: `${(earnedAchievements.length / achievements.length) * 100}%` }} />
          </div>
          <span>{lockedAchievements.length} more achievements waiting to be unlocked.</span>
        </section>

        <div className="achievement-insights-grid">
          <section className="achievement-leaderboard-panel">
            <div className="achievement-section-heading">
              <div>
                <h3><Trophy size={17} /> Same Year Leaderboard</h3>
                <p>
                  {leaderboardData?.cohort
                    ? `${leaderboardData.cohort.gradeLevel} · School Year ${leaderboardData.cohort.schoolYear}`
                    : "Students in your active grade and school year"}
                </p>
              </div>
              <div className="achievement-leaderboard-controls">
                <label htmlFor="achievement-rank-by">Rank by</label>
                <select
                  id="achievement-rank-by"
                  value={rankBy}
                  onChange={(event) => setRankBy(event.target.value)}
                >
                  <option value="points">Learning points</option>
                  <option value="activities">Activities submitted</option>
                  <option value="overall">Overall score</option>
                  <option value="grammar">Grammar</option>
                  <option value="reading">Reading</option>
                  <option value="writing">Writing</option>
                </select>
                <span>{activeLeaderboard?.participantCount || 0} students</span>
              </div>
            </div>

            {leaderboardError ? (
              <div className="achievement-inline-error">{leaderboardError}</div>
            ) : activeLeaderboard?.leaderboard?.length ? (
              <>
                <div className="achievement-rank-summary">
                  <div><span>Your rank</span><strong>#{activeLeaderboard.currentStudentRank?.rank || "—"}</strong></div>
                  <div>
                    <span>{rankLabel}</span>
                    <strong>
                      {activeLeaderboard.currentStudentRank
                        ? `${activeLeaderboard.currentStudentRank.value ?? activeLeaderboard.currentStudentRank.points}${rankBy === "points" ? " pts" : rankBy === "activities" ? " activities" : "%"}`
                        : "Not ranked"}
                    </strong>
                  </div>
                </div>
                <ol className="achievement-leaderboard-list">
                  {activeLeaderboard.leaderboard.map((student, index) => (
                    <li className={student.isCurrentStudent ? "current-student" : ""} key={`${student.rank}-${student.name}-${index}`}>
                      <span className="achievement-rank-number">{student.rank <= 3 ? <Medal size={17} /> : `#${student.rank}`}</span>
                      <span className="achievement-leaderboard-name">{student.name}{student.isCurrentStudent ? " (You)" : ""}</span>
                      <strong>{student.value ?? student.points}{rankBy === "points" ? " pts" : rankBy === "activities" ? " activities" : "%"}</strong>
                    </li>
                  ))}
                </ol>
                <p className="achievement-points-note">
                  {rankBy === "points"
                    ? "Points come from completed grammar practice, lessons, and class activities."
                    : rankBy === "activities"
                      ? "Submitted and graded class activities are included."
                      : "Score rankings use each student's average graded work in the selected category. Students without a score are not ranked."}
                </p>
              </>
            ) : leaderboardData?.cohort ? (
              <div className="achievement-empty compact">
                <Star size={25} />
                <strong>No scores in this category yet</strong>
                <span>Complete scored work in this category to appear in its ranking.</span>
              </div>
            ) : (
              <div className="achievement-empty compact">
                <Users size={25} />
                <strong>No leaderboard yet</strong>
                <span>Join an active class with a school year to see your grade cohort.</span>
              </div>
            )}
          </section>

          <section className="achievement-improvement-panel">
            <div className="achievement-section-heading">
              <div>
                <h3><Target size={17} /> Skills to Work On</h3>
                <p>Based on your graded activities and grammar practice.</p>
              </div>
            </div>
            <div className="achievement-skill-list">
              {(stats?.skills || []).map((skill) => {
                const score = skill.score;
                const message = score === null
                  ? "Complete a scored activity to see feedback here."
                  : score < 70
                    ? "Priority area. Try another lesson or practice session."
                    : score < 85
                      ? "Growing steadily. A little more practice can help."
                      : "Strong skill. Keep practicing to maintain it.";
                return (
                  <div className="achievement-skill-row" key={skill.name}>
                    <div className="achievement-skill-heading">
                      <strong>{skill.name}</strong>
                      <span>{score === null ? "No score yet" : `${score}% average`}</span>
                    </div>
                    <div className="achievement-card-progress-track">
                      <div style={{ width: `${score ?? 0}%` }} />
                    </div>
                    <small>{message}</small>
                  </div>
                );
              })}
            </div>
            {latestAchievement && (
              <div className="achievement-latest-note">
                <CheckCircle2 size={16} />
                <span>Latest badge: <strong>{latestAchievement.title}</strong> · {formatDate(latestAchievement.earnedAt)}</span>
              </div>
            )}
          </section>
        </div>

        <div className="achievement-collection-heading">
          <div><h3>Badge Collection</h3><p>Achievement progress updates from your saved learning activity.</p></div>
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="All">All Achievements</option>
            <option value="Earned">Earned</option>
            <option value="Locked">Locked</option>
          </select>
        </div>

        <div className="achievement-grid">
          {filteredAchievements.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={`achievement-card ${item.earned ? "earned" : "locked"}`}
                key={item.id}
                type="button"
                onClick={() => setSelectedAchievement(item)}
              >
                <div className="achievement-card-top">
                  <span className={`achievement-category ${item.color}`}>{item.category}</span>
                  {item.earned ? <CheckCircle2 size={17} className="achievement-earned-check" /> : <LockKeyhole size={16} className="achievement-locked-icon" />}
                </div>
                <div className={`achievement-badge ${item.color}`}><Icon size={29} /></div>
                <h4>{item.title}</h4>
                <p>{item.description}</p>
                {item.earned ? (
                  <span className="achievement-card-status earned-status"><CheckCircle2 size={13} /> Earned{item.earnedAt ? ` · ${formatDate(item.earnedAt)}` : ""}</span>
                ) : (
                  <div className="achievement-card-progress">
                    <div className="achievement-card-progress-info"><span>Progress</span><strong>{item.progress}%</strong></div>
                    <div className="achievement-card-progress-track"><div style={{ width: `${item.progress}%` }} /></div>
                    <small>{item.value} / {item.target}</small>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="achievement-motivation">
          <div><Zap size={23} /></div>
          <section>
            <h3>Keep Your Learning Journey Going</h3>
            <p>Practice regularly, review lessons, and complete class activities. Your points, badges, and skill feedback update from your saved results.</p>
          </section>
        </div>
      </div>

      {selectedAchievement && (
        <div className="achievement-modal-overlay" onClick={() => setSelectedAchievement(null)}>
          <div className="achievement-modal" onClick={(event) => event.stopPropagation()}>
            <div className={`achievement-modal-icon ${selectedAchievement.color}`}>
              {(() => { const Icon = selectedAchievement.icon; return <Icon size={34} />; })()}
            </div>
            <span className="achievement-modal-category">{selectedAchievement.category}</span>
            <h2>{selectedAchievement.title}</h2>
            <p>{selectedAchievement.description}</p>
            {selectedAchievement.earned ? (
              <div className="achievement-modal-earned">
                <CheckCircle2 size={16} />
                {selectedAchievement.earnedAt ? `Achievement earned on ${formatDate(selectedAchievement.earnedAt)}` : "Achievement earned"}
              </div>
            ) : (
              <div className="achievement-modal-progress">
                <div><span>Completion progress</span><strong>{selectedAchievement.progress}%</strong></div>
                <div className="achievement-card-progress-track"><div style={{ width: `${selectedAchievement.progress}%` }} /></div>
                <small>Current progress: {selectedAchievement.value} of {selectedAchievement.target}.</small>
              </div>
            )}
            <button className="achievement-modal-close" type="button" onClick={() => setSelectedAchievement(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentAchievements;
