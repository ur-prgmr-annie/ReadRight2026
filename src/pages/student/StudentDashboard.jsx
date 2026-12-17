
import {
  BookOpen,
  GraduationCap,
  PenTool,
  Trophy,
  ArrowRight,
  Clock,
  Play,
  Flame,
  Target,
  CalendarDays,
  CheckCircle2
} from "lucide-react";

import "./StudentDashboard.css";

const activities = [
  {
    category: "READING",
    title: "The Power of Perseverance",
    description: "Improve your reading comprehension through an inspiring story.",
    duration: "12 min read",
    progress: 65,
    color: "blue",
    icon: BookOpen
  },
  {
    category: "GRAMMAR",
    title: "Mastering Verb Tenses",
    description: "Learn how to use past, present, and future tenses correctly.",
    duration: "15 min lesson",
    progress: 30,
    color: "orange",
    icon: GraduationCap
  },
  {
    category: "WRITING",
    title: "Writing a Short Summary",
    description: "Practice expressing important ideas in your own words.",
    duration: "10 min activity",
    progress: 0,
    color: "teal",
    icon: PenTool
  }
];

function StudentDashboard() {
  return (
    <div className="student-page">

        <div className="dashboard-content">

          {/* Welcome Section */}
          <section className="welcome-section">
            <div>
              <span className="welcome-date">
                <CalendarDays size={15} />
                YOUR LEARNING SPACE
              </span>

              <h1>Hello, Student! <span>👋</span></h1>

              <p>
                Ready to learn something new today?
                Keep building your reading and writing skills.
              </p>
            </div>

            <div className="welcome-badge">
              <div className="welcome-badge-icon">
                <Flame size={25} />
              </div>
              <div>
                <strong>3-Day Streak</strong>
                <span>Keep it going!</span>
              </div>
            </div>
          </section>

          {/* Statistics */}
          <section className="stats-grid">

            <div className="stat-card">
              <div className="stat-icon stat-blue">
                <BookOpen size={22} />
              </div>
              <div>
                <span>Reading Progress</span>
                <h2>72%</h2>
                <small>12 materials completed</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-orange">
                <GraduationCap size={22} />
              </div>
              <div>
                <span>Grammar Progress</span>
                <h2>64%</h2>
                <small>8 lessons completed</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-teal">
                <PenTool size={22} />
              </div>
              <div>
                <span>Writing Tasks</span>
                <h2>5</h2>
                <small>2 pending submissions</small>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon stat-purple">
                <Trophy size={22} />
              </div>
              <div>
                <span>Achievements</span>
                <h2>8</h2>
                <small>Badges earned</small>
              </div>
            </div>

          </section>

          {/* Learning Goal */}
          <section className="learning-goal-card">
            <div className="goal-icon">
              <Target size={25} />
            </div>

            <div className="goal-information">
              <div className="goal-heading">
                <div>
                  <h3>Daily Learning Goal</h3>
                  <p>You're making great progress. Keep it up!</p>
                </div>
                <strong>30 / 45 min</strong>
              </div>

              <div className="goal-progress">
                <div className="goal-progress-fill"></div>
              </div>

              <span className="goal-caption">
                15 more minutes to reach your daily goal.
              </span>
            </div>
          </section>

          {/* Continue Learning */}
          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <h2>Continue Learning</h2>
                <p>Pick up where you left off.</p>
              </div>
              <button className="view-all-button" type="button">
                View All <ArrowRight size={16} />
              </button>
            </div>

            <div className="learning-grid">
              {activities.map((activity) => {
                const Icon = activity.icon;

                return (
                  <article className="learning-card" key={activity.title}>
                    <div className={`learning-card-icon ${activity.color}`}>
                      <Icon size={24} />
                    </div>

                    <span className={`activity-category ${activity.color}`}>
                      {activity.category}
                    </span>

                    <h3>{activity.title}</h3>
                    <p>{activity.description}</p>

                    <div className="activity-duration">
                      <Clock size={14} />
                      {activity.duration}
                    </div>

                    <div className="activity-progress-heading">
                      <span>Progress</span>
                      <strong>{activity.progress}%</strong>
                    </div>

                    <div className="activity-progress">
                      <div
                        className={`activity-progress-fill ${activity.color}`}
                        style={{ width: `${activity.progress}%` }}
                      ></div>
                    </div>

                    <button className="continue-button" type="button">
                      <Play size={15} />
                      {activity.progress > 0 ? "Continue Learning" : "Start Learning"}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Bottom Dashboard */}
          <section className="dashboard-bottom-grid">

            <div className="dashboard-panel">
              <div className="section-heading">
                <div>
                  <h2>Recommended for You</h2>
                  <p>Activities to help improve your skills.</p>
                </div>
              </div>

              <div className="recommendation-item">
                <div className="recommendation-icon">
                  <BookOpen size={20} />
                </div>
                <div className="recommendation-info">
                  <strong>Reading Comprehension Practice</strong>
                  <span>Based on your learning progress</span>
                </div>
                <ArrowRight size={18} />
              </div>

              <div className="recommendation-item">
                <div className="recommendation-icon orange">
                  <GraduationCap size={20} />
                </div>
                <div className="recommendation-info">
                  <strong>Subject-Verb Agreement</strong>
                  <span>Recommended grammar lesson</span>
                </div>
                <ArrowRight size={18} />
              </div>
            </div>

            <div className="dashboard-panel">
              <div className="section-heading">
                <div>
                  <h2>Upcoming Tasks</h2>
                  <p>Keep track of your assignments.</p>
                </div>
              </div>

              <div className="upcoming-task">
                <div className="task-status"></div>
                <div className="task-info">
                  <strong>Reading Reflection</strong>
                  <span>Writing Workshop</span>
                </div>
                <span className="task-deadline">Tomorrow</span>
              </div>

              <div className="upcoming-task">
                <div className="task-status orange"></div>
                <div className="task-info">
                  <strong>Grammar Assessment</strong>
                  <span>Grammar Lessons</span>
                </div>
                <span className="task-deadline">Dec 16</span>
              </div>

              <div className="completed-task">
                <CheckCircle2 size={16} />
                You're doing great. Stay consistent!
              </div>
            </div>

          </section>

          <footer className="dashboard-footer">
            © 2026 ReadRight. READ. UNDERSTAND. WRITE. IMPROVE.
          </footer>

        </div>
    </div>
  );
}

export default StudentDashboard;
