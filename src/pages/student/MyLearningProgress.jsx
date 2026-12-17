
import { useState } from "react";
import {
  BookOpen,
  SpellCheck,
  PenLine,
  Languages,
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


import "./StudentDashboard.css";
import "./MyLearningProgress.css";

const activities = [
  {
    title: "The Power of Perseverance",
    category: "Reading Comprehension",
    date: "December 12, 2026",
    score: 90,
    status: "Completed",
    icon: BookOpen,
  },
  {
    title: "Subject-Verb Agreement",
    category: "Grammar Practice",
    date: "December 11, 2026",
    score: 85,
    status: "Completed",
    icon: SpellCheck,
  },
  {
    title: "My Reading Reflection",
    category: "Writing Workshop",
    date: "December 10, 2026",
    score: 88,
    status: "Reviewed",
    icon: PenLine,
  },
  {
    title: "Vocabulary Practice",
    category: "Vocabulary",
    date: "December 9, 2026",
    score: 95,
    status: "Completed",
    icon: Languages,
  },
];

const progressData = [
  { day: "Mon", value: 35 },
  { day: "Tue", value: 60 },
  { day: "Wed", value: 45 },
  { day: "Thu", value: 80 },
  { day: "Fri", value: 65 },
  { day: "Sat", value: 90 },
  { day: "Sun", value: 55 },
];

const skillData = [
  { name: "Reading Comprehension", score: 85, color: "#245A81", icon: BookOpen },
  { name: "Grammar", score: 78, color: "#D96B27", icon: SpellCheck },
  { name: "Writing", score: 72, color: "#2A817D", icon: PenLine },
  { name: "Vocabulary", score: 90, color: "#8067A8", icon: Languages },
];

function MyLearningProgress() {
  const [period, setPeriod] = useState("This Week");
  const [activityFilter, setActivityFilter] = useState("All");

  const filteredActivities = activities.filter((activity) => {
    if (activityFilter === "All") return true;
    return activity.category.includes(activityFilter);
  });

  return (
    <div className="student-page">

        <div className="progress-page">
          <div className="progress-heading">
            <div>
              <span className="progress-eyebrow">
                <TrendingUp size={14} /> LEARNING ANALYTICS
              </span>
              <h1>My Learning Progress</h1>
              <p>
                Track your achievements and see how much you've improved
                in your English learning journey.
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

          {/* Overview cards */}
          <div className="progress-stats">
            <div className="progress-stat-card">
              <div className="progress-stat-top">
                <span className="progress-stat-icon blue">
                  <Target size={20} />
                </span>
                <span className="progress-stat-change">
                  <TrendingUp size={13} /> +8%
                </span>
              </div>
              <h2>84%</h2>
              <p>Overall Performance</p>
              <span className="progress-stat-note">Across all learning areas</span>
            </div>

            <div className="progress-stat-card">
              <div className="progress-stat-top">
                <span className="progress-stat-icon orange">
                  <CheckCircle2 size={20} />
                </span>
              </div>
              <h2>24</h2>
              <p>Activities Completed</p>
              <span className="progress-stat-note">Learning activities finished</span>
            </div>

            <div className="progress-stat-card">
              <div className="progress-stat-top">
                <span className="progress-stat-icon teal">
                  <Clock size={20} />
                </span>
              </div>
              <h2>12.5 hrs</h2>
              <p>Learning Time</p>
              <span className="progress-stat-note">Total time spent learning</span>
            </div>

            <div className="progress-stat-card">
              <div className="progress-stat-top">
                <span className="progress-stat-icon purple">
                  <Flame size={20} />
                </span>
              </div>
              <h2>5 Days</h2>
              <p>Learning Streak</p>
              <span className="progress-stat-note">Keep up the good work!</span>
            </div>
          </div>

          {/* Charts */}
          <div className="progress-chart-grid">
            <section className="progress-panel progress-weekly-panel">
              <div className="progress-panel-heading">
                <div>
                  <h3>Learning Activity</h3>
                  <p>Your learning activity throughout the week</p>
                </div>
                <BarChart3 size={20} />
              </div>

              <div className="progress-chart-summary">
                <strong>8.5 hours</strong>
                <span>Learning time this week</span>
              </div>

              <div className="progress-bar-chart">
                {progressData.map((item) => (
                  <div className="progress-chart-column" key={item.day}>
                    <div className="progress-chart-track">
                      <div
                        className="progress-chart-bar"
                        style={{ height: `${item.value}%` }}
                        title={`${item.value}% activity`}
                      />
                    </div>
                    <span>{item.day}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="progress-panel progress-skills-panel">
              <div className="progress-panel-heading">
                <div>
                  <h3>Skills Performance</h3>
                  <p>Your performance by learning area</p>
                </div>
                <Award size={20} />
              </div>

              <div className="progress-skills-list">
                {skillData.map((skill) => {
                  const Icon = skill.icon;

                  return (
                    <div className="progress-skill" key={skill.name}>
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
                })}
              </div>
            </section>
          </div>

          {/* Recent activities */}
          <section className="progress-panel progress-activities-panel">
            <div className="progress-panel-heading progress-activities-heading">
              <div>
                <h3>Recent Activities</h3>
                <p>Review your recently completed learning activities</p>
              </div>

              <select
                value={activityFilter}
                onChange={(e) => setActivityFilter(e.target.value)}
              >
                <option value="All">All Activities</option>
                <option value="Reading">Reading</option>
                <option value="Grammar">Grammar</option>
                <option value="Writing">Writing</option>
                <option value="Vocabulary">Vocabulary</option>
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
                  {filteredActivities.map((activity, index) => {
                    const Icon = activity.icon;

                    return (
                      <tr key={index}>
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
                        <td>{activity.date}</td>
                        <td>
                          <strong className="progress-activity-score">
                            {activity.score}%
                          </strong>
                        </td>
                        <td>
                          <span className="progress-status">
                            <CheckCircle2 size={13} />
                            {activity.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredActivities.length === 0 && (
                    <tr>
                      <td colSpan="4" className="progress-empty">
                        No activities found in this category.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Achievement banner */}
          <div className="progress-achievement">
            <div className="progress-achievement-icon">
              <Trophy size={26} />
            </div>
            <div>
              <h3>You're making great progress!</h3>
              <p>
                Keep practicing and completing activities to strengthen
                your English skills and unlock more achievements.
              </p>
            </div>
            <span className="progress-achievement-label">
              <Award size={16} /> Keep Learning
            </span>
          </div>
        </div>
    </div>
  );
}

export default MyLearningProgress;
