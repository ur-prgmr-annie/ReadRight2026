
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  SpellCheck,
  PenLine,
  Trophy,
  Target,
  TrendingUp,
  Clock,
  CalendarDays,
  ChevronDown,
  CheckCircle2,
  Flame,
  Award,
  BarChart3,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
  getStudentActivities,
  getStudentSubmissions,
} from "../../firebase/activityService";

import {
  getStudentGrammarPracticeHistory,
} from "../../firebase/grammarPracticeService";

import {
  getStudentGrammarProgress,
} from "../../firebase/grammarProgressService";
import "./StudentDashboard.css";
import "./MyLearningProgress.css";

// =====================================
// HELPERS
// =====================================

const toDate = (value) => {
  if (!value) return null;

  if (typeof value.toDate === "function") {
    return value.toDate();
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value) => {
  const date = toDate(value);

  if (!date) return "—";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getDateKey = (date) => {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const getPeriodStart = (period) => {
  const now = new Date();
  const start = new Date(now);

  start.setHours(0, 0, 0, 0);

  if (period === "This Week") {
    const day = start.getDay();
    const difference = day === 0 ? 6 : day - 1;

    start.setDate(start.getDate() - difference);
  } else if (period === "This Month") {
    start.setDate(1);
  } else {
    start.setMonth(0, 1);
  }

  return start;
};

const getActivityCategory = (activityType) => {
  switch (activityType) {
    case "reading":
      return "Reading Comprehension";

    case "grammar":
      return "Grammar Activity";

    case "writing":
      return "Writing Workshop";

    case "summarization":
      return "Summarization";

    default:
      return "Learning Activity";
  }
};

const getActivityIcon = (category) => {
  if (category.toLowerCase().includes("grammar")) {
    return SpellCheck;
  }

  if (category.toLowerCase().includes("writing")) {
    return PenLine;
  }

  return BookOpen;
};

const getStreak = (events) => {
  const activeDates = new Set(
    events
      .map((event) => event.date)
      .filter(Boolean)
      .map(getDateKey)
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let currentDate = activeDates.has(getDateKey(today))
    ? today
    : yesterday;

  if (!activeDates.has(getDateKey(currentDate))) {
    return 0;
  }

  let streak = 0;

  while (activeDates.has(getDateKey(currentDate))) {
    streak++;

    currentDate = new Date(currentDate);
    currentDate.setDate(currentDate.getDate() - 1);
  }

  return streak;
};

const calculateAverage = (records) => {
  if (!records.length) return null;

  const total = records.reduce(
    (sum, record) => sum + record.score,
    0
  );

  return Math.round(total / records.length);
};

// =====================================
// COMPONENT
// =====================================

function MyLearningProgress() {
  const { currentUser } = useAuth();

  const [period, setPeriod] = useState("This Week");
  const [activityFilter, setActivityFilter] = useState("All");

  const [activities, setActivities] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [grammarAttempts, setGrammarAttempts] = useState([]);
  const [grammarProgress, setGrammarProgress] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================
  // LOAD STUDENT LEARNING RECORDS
  // =====================================

  useEffect(() => {
    let isMounted = true;

    const loadProgress = async () => {
      if (!currentUser?.uid) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const [
          activityRecords,
          submissionRecords,
          practiceRecords,
          progressRecords,
        ] = await Promise.all([
          getStudentActivities(currentUser.uid),
          getStudentSubmissions(currentUser.uid),
          getStudentGrammarPracticeHistory(),
          getStudentGrammarProgress(),
        ]);

        if (!isMounted) return;

        setActivities(activityRecords || []);
        setSubmissions(submissionRecords || []);
        setGrammarAttempts(practiceRecords || []);
        setGrammarProgress(progressRecords || []);

      } catch (err) {
        console.error("Load learning progress error:", err);

        if (isMounted) {
          setError(
            err.message || "Unable to load your learning progress."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProgress();

    return () => {
      isMounted = false;
    };
  }, [currentUser?.uid]);

  // =====================================
  // PREPARE LEARNING RECORDS
  // =====================================

  const learningEvents = useMemo(() => {
    const activityMap = new Map(
      activities.map((activity) => [
        activity.id,
        activity,
      ])
    );

    const events = [];

    // Student activity submissions
    submissions.forEach((submission) => {
      if (
        submission.status !== "submitted" &&
        submission.status !== "graded"
      ) {
        return;
      }

      const activity = activityMap.get(
        submission.activityId
      );

      const activityType = activity?.activityType || "";
      const category = getActivityCategory(activityType);

      const date = toDate(
        submission.submittedAt || submission.updatedAt
      );

      if (!date) return;

      let score = null;

      if (
        submission.status === "graded" &&
        Number.isFinite(Number(submission.score)) &&
        Number(activity?.totalPoints) > 0
      ) {
        score = Math.round(
          (Number(submission.score) /
            Number(activity.totalPoints)) *
            100
        );
      }

      events.push({
        id: `submission-${submission.id}`,
        title:
          activity?.title ||
          submission.activityTitle ||
          "Student Activity",
        category,
        date,
        score,
        status:
          submission.status === "graded"
            ? "Graded"
            : "Submitted",
        completed: true,
        type: "submission",
      });
    });

    // Grammar practice attempts
    grammarAttempts.forEach((attempt) => {
      if (attempt.status !== "completed") return;

      const date = toDate(
        attempt.completedAt || attempt.createdAt
      );

      if (!date) return;

      const score = Number.isFinite(Number(attempt.score))
        ? Number(attempt.score)
        : null;

      events.push({
        id: `grammar-${attempt.id}`,
        title:
          attempt.practiceTitle ||
          attempt.category ||
          "Grammar Practice",
        category: "Grammar Practice",
        date,
        score,
        status: "Completed",
        completed: true,
        type: "grammar",
      });
    });

    // Grammar lesson progress
    grammarProgress.forEach((progress) => {
      const date = toDate(
        progress.completedAt ||
        progress.lastAccessedAt ||
        progress.startedAt
      );

      if (!date) return;

      events.push({
        id: `lesson-${progress.id}`,
        title: "Grammar Lesson",
        category: "Grammar Lesson",
        date,
        score: null,
        status:
          progress.status === "completed"
            ? "Completed"
            : "In Progress",
        completed: progress.status === "completed",
        type: "lesson",
      });
    });

    return events.sort(
      (a, b) => b.date.getTime() - a.date.getTime()
    );
  }, [
    activities,
    submissions,
    grammarAttempts,
    grammarProgress,
  ]);

  // =====================================
  // FILTER RECORDS BY PERIOD
  // =====================================

  const periodEvents = useMemo(() => {
    const startDate = getPeriodStart(period);

    return learningEvents.filter(
      (event) => event.date >= startDate
    );
  }, [learningEvents, period]);

  // =====================================
  // PERFORMANCE DATA
  // =====================================

  const performanceRecords = useMemo(() => {
    const submissionScores = periodEvents
      .filter(
        (event) =>
          event.type === "submission" &&
          event.status === "Graded" &&
          event.score !== null
      )
      .map((event) => ({
        score: event.score,
        category: event.category,
      }));

    const practiceScores = periodEvents
      .filter(
        (event) =>
          event.type === "grammar" &&
          event.score !== null
      )
      .map((event) => ({
        score: event.score,
        category: "Grammar Practice",
      }));

    return [...submissionScores, ...practiceScores];
  }, [periodEvents]);

  const overallPerformance = calculateAverage(
    performanceRecords
  );

  const completedActivities = periodEvents.filter(
    (event) => event.completed
  ).length;

  const learningStreak = getStreak(learningEvents);

  // =====================================
  // SKILLS PERFORMANCE
  // =====================================

  const skillData = useMemo(() => {
    const skills = [
      {
        name: "Reading Comprehension",
        color: "#245A81",
        icon: BookOpen,
        categories: [
          "Reading Comprehension",
          "Summarization",
        ],
      },
      {
        name: "Grammar",
        color: "#D96B27",
        icon: SpellCheck,
        categories: [
          "Grammar Practice",
          "Grammar Activity",
        ],
      },
      {
        name: "Writing",
        color: "#2A817D",
        icon: PenLine,
        categories: ["Writing Workshop"],
      },
    ];

    return skills
      .map((skill) => {
        const records = performanceRecords.filter(
          (record) =>
            skill.categories.includes(record.category)
        );

        return {
          ...skill,
          score: calculateAverage(records),
          count: records.length,
        };
      })
      .filter((skill) => skill.score !== null);
  }, [performanceRecords]);

  // =====================================
  // WEEKLY ACTIVITY CHART
  // =====================================

  const progressData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);

      const count = learningEvents.filter(
        (event) =>
          getDateKey(event.date) === getDateKey(date)
      ).length;

      days.push({
        day: date.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        value: count,
      });
    }

    return days;
  }, [learningEvents]);

  const maxActivity = Math.max(
    ...progressData.map((item) => item.value),
    1
  );

  // =====================================
  // RECENT ACTIVITIES
  // =====================================

  const filteredActivities = useMemo(() => {
    return periodEvents.filter((activity) => {
      if (activityFilter === "All") return true;

      if (activityFilter === "Reading") {
        return (
          activity.category.includes("Reading") ||
          activity.category.includes("Summarization")
        );
      }

      if (activityFilter === "Grammar") {
        return activity.category.includes("Grammar");
      }

      if (activityFilter === "Writing") {
        return activity.category.includes("Writing");
      }

      return false;
    });
  }, [periodEvents, activityFilter]);

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="student-page">
      <div className="progress-page">

        {/* PAGE HEADING */}
        <div className="progress-heading">
          <div>
            <span className="progress-eyebrow">
              <TrendingUp size={14} />
              LEARNING ANALYTICS
            </span>

            <h1>My Learning Progress</h1>

            <p>
              Track your achievements and see how much
              you've improved in your English learning journey.
            </p>
          </div>

          <div className="progress-period">
            <CalendarDays size={16} />

            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option>This Week</option>
              <option>This Month</option>
              <option>This Year</option>
            </select>

            <ChevronDown size={14} />
          </div>
        </div>

        {error && (
          <div className="progress-error">
            {error}
          </div>
        )}

        {/* OVERVIEW CARDS */}
        <div className="progress-stats">

          <div className="progress-stat-card">
            <div className="progress-stat-top">
              <span className="progress-stat-icon blue">
                <Target size={20} />
              </span>
            </div>

            <h2>
              {loading
                ? "..."
                : overallPerformance !== null
                  ? `${overallPerformance}%`
                  : "—"}
            </h2>

            <p>Overall Performance</p>

            <span className="progress-stat-note">
              Average of recorded scores
            </span>
          </div>

          <div className="progress-stat-card">
            <div className="progress-stat-top">
              <span className="progress-stat-icon orange">
                <CheckCircle2 size={20} />
              </span>
            </div>

            <h2>
              {loading ? "..." : completedActivities}
            </h2>

            <p>Activities Completed</p>

            <span className="progress-stat-note">
              Completed learning records
            </span>
          </div>

          <div className="progress-stat-card">
            <div className="progress-stat-top">
              <span className="progress-stat-icon teal">
                <Clock size={20} />
              </span>
            </div>

            <h2>—</h2>

            <p>Learning Time</p>

            <span className="progress-stat-note">
              Time tracking is not available yet
            </span>
          </div>

          <div className="progress-stat-card">
            <div className="progress-stat-top">
              <span className="progress-stat-icon purple">
                <Flame size={20} />
              </span>
            </div>

            <h2>
              {loading ? "..." : `${learningStreak} Days`}
            </h2>

            <p>Learning Streak</p>

            <span className="progress-stat-note">
              Consecutive days with recorded activity
            </span>
          </div>

        </div>

        {/* CHARTS */}
        <div className="progress-chart-grid">

          {/* LEARNING ACTIVITY */}
          <section className="progress-panel progress-weekly-panel">

            <div className="progress-panel-heading">
              <div>
                <h3>Learning Activity</h3>
                <p>
                  Your recorded learning activity over the last 7 days
                </p>
              </div>

              <BarChart3 size={20} />
            </div>

            <div className="progress-chart-summary">
              <strong>
                {learningEvents.filter((event) => {
                  const cutoff = new Date();
                  cutoff.setHours(0, 0, 0, 0);
                  cutoff.setDate(cutoff.getDate() - 6);

                  return event.date >= cutoff;
                }).length}
              </strong>

              <span>Recorded learning activities</span>
            </div>

            <div className="progress-bar-chart">
              {progressData.map((item) => (
                <div
                  className="progress-chart-column"
                  key={item.day}
                >
                  <div className="progress-chart-track">
                    <div
                      className="progress-chart-bar"
                      style={{
                        height: `${
                          (item.value / maxActivity) * 100
                        }%`,
                      }}
                      title={`${item.value} activities`}
                    />
                  </div>

                  <span>{item.day}</span>
                </div>
              ))}
            </div>
          </section>

          {/* SKILLS PERFORMANCE */}
          <section className="progress-panel progress-skills-panel">

            <div className="progress-panel-heading">
              <div>
                <h3>Skills Performance</h3>
                <p>Your performance by learning area</p>
              </div>

              <Award size={20} />
            </div>

            <div className="progress-skills-list">

              {loading ? (
                <p className="progress-empty">
                  Loading performance records...
                </p>
              ) : skillData.length > 0 ? (
                skillData.map((skill) => {
                  const Icon = skill.icon;

                  return (
                    <div
                      className="progress-skill"
                      key={skill.name}
                    >
                      <div className="progress-skill-heading">
                        <div>
                          <Icon size={16} />
                          <span>{skill.name}</span>
                        </div>

                        <strong>{skill.score}%</strong>
                      </div>

                      <div className="progress-skill-track">
                        <div
                          className="progress-skill-fill"
                          style={{
                            width: `${skill.score}%`,
                            background: skill.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="progress-empty">
                  No graded performance records available
                  for this period.
                </p>
              )}

            </div>
          </section>
        </div>

        {/* RECENT ACTIVITIES */}
        <section className="progress-panel progress-activities-panel">

          <div className="progress-panel-heading progress-activities-heading">

            <div>
              <h3>Recent Activities</h3>
              <p>
                Review your learning activities for the selected period
              </p>
            </div>

            <select
              value={activityFilter}
              onChange={(e) => setActivityFilter(e.target.value)}
            >
              <option value="All">All Activities</option>
              <option value="Reading">Reading</option>
              <option value="Grammar">Grammar</option>
              <option value="Writing">Writing</option>
            </select>

          </div>

          <div className="progress-activity-table-wrapper">

            <table className="progress-activity-table">
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Date Completed</th>
                  <th>Score</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan="4" className="progress-empty">
                      Loading your learning activities...
                    </td>
                  </tr>
                ) : filteredActivities.length > 0 ? (
                  filteredActivities.map((activity) => {
                    const Icon = getActivityIcon(
                      activity.category
                    );

                    return (
                      <tr key={activity.id}>
                        <td>
                          <div className="progress-activity-name">
                            <span>
                              <Icon size={17} />
                            </span>

                            <div>
                              <strong>{activity.title}</strong>
                              <small>{activity.category}</small>
                            </div>
                          </div>
                        </td>

                        <td>{formatDate(activity.date)}</td>

                        <td>
                          {activity.score !== null ? (
                            <strong className="progress-activity-score">
                              {activity.score}%
                            </strong>
                          ) : (
                            <span>—</span>
                          )}
                        </td>

                        <td>
                          <span
                            className={`progress-status ${
                              activity.status === "In Progress"
                                ? "in-progress"
                                : ""
                            }`}
                          >
                            <CheckCircle2 size={13} />
                            {activity.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="4" className="progress-empty">
                      No activities found for this period and category.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        </section>

        {/* ACHIEVEMENT BANNER */}
        <div className="progress-achievement">

          <div className="progress-achievement-icon">
            <Trophy size={26} />
          </div>

          <div>
            <h3>
              {completedActivities > 0
                ? "You're making progress!"
                : "Your learning journey starts here!"}
            </h3>

            <p>
              {completedActivities > 0
                ? "Keep practicing and completing activities to strengthen your English skills."
                : "Start exploring your lessons and activities. Your completed learning records will appear here."}
            </p>
          </div>

          <span className="progress-achievement-label">
            <Award size={16} />
            Keep Learning
          </span>

        </div>

      </div>
    </div>
  );
}

export default MyLearningProgress;
