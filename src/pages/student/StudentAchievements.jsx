
import {
  useState
} from "react";

import {
  Trophy,
  Award,
  Star,
  Flame,
  BookOpen,
  BookMarked,
  GraduationCap,
  Target,
  PenLine,
  Languages,
  LockKeyhole,
  CheckCircle2,
  Sparkles,
  Medal,
  Crown,
  Zap,
} from "lucide-react";


import "./StudentDashboard.css";
import "./StudentAchievements.css";

const achievements = [
  {
    id: 1,
    title: "First Steps",
    description: "Complete your first learning activity.",
    category: "Getting Started",
    icon: GraduationCap,
    earned: true,
    date: "December 5, 2026",
    progress: 100,
    color: "blue",
  },
  {
    id: 2,
    title: "Book Explorer",
    description: "Complete 5 reading comprehension activities.",
    category: "Reading",
    icon: BookOpen,
    earned: true,
    date: "December 7, 2026",
    progress: 100,
    color: "teal",
  },
  {
    id: 3,
    title: "Grammar Guru",
    description: "Complete 10 grammar practice activities.",
    category: "Grammar",
    icon: Languages,
    earned: false,
    date: null,
    progress: 60,
    color: "orange",
  },
  {
    id: 4,
    title: "Word Collector",
    description: "Save 20 vocabulary words in your notebook.",
    category: "Vocabulary",
    icon: BookMarked,
    earned: false,
    date: null,
    progress: 45,
    color: "purple",
  },
  {
    id: 5,
    title: "Writing Star",
    description: "Submit 5 writing assignments.",
    category: "Writing",
    icon: PenLine,
    earned: false,
    date: null,
    progress: 40,
    color: "orange",
  },
  {
    id: 6,
    title: "Perfect Score",
    description: "Get a perfect score in a learning activity.",
    category: "Performance",
    icon: Star,
    earned: true,
    date: "December 9, 2026",
    progress: 100,
    color: "yellow",
  },
  {
    id: 7,
    title: "Consistent Learner",
    description: "Maintain a 7-day learning streak.",
    category: "Consistency",
    icon: Flame,
    earned: false,
    date: null,
    progress: 71,
    color: "orange",
  },
  {
    id: 8,
    title: "Reading Champion",
    description: "Complete 20 reading comprehension activities.",
    category: "Reading",
    icon: Crown,
    earned: false,
    date: null,
    progress: 25,
    color: "yellow",
  },
  {
    id: 9,
    title: "Knowledge Seeker",
    description: "Complete 30 learning activities.",
    category: "Learning",
    icon: Target,
    earned: false,
    date: null,
    progress: 80,
    color: "blue",
  },
];

function StudentAchievements() {
  const [filter, setFilter] = useState("All");
  const [selectedAchievement, setSelectedAchievement] = useState(null);

  const earnedAchievements = achievements.filter((item) => item.earned);
  const lockedAchievements = achievements.filter((item) => !item.earned);

  const filteredAchievements = achievements.filter((item) => {
    if (filter === "Earned") return item.earned;
    if (filter === "Locked") return !item.earned;
    return true;
  });

  return (
    <div className="student-page">

        <div className="achievements-page">
          <div className="achievements-heading">
            <div>
              <span className="achievements-eyebrow">
                <Sparkles size={14} /> CELEBRATE YOUR PROGRESS
              </span>
              <h1>My Achievements</h1>
              <p>
                Every small achievement brings you closer to becoming
                a better reader, writer, and learner.
              </p>
            </div>

            <div className="achievements-heading-icon">
              <Trophy size={31} />
            </div>
          </div>

          {/* Achievement overview */}
          <div className="achievements-overview">
            <div className="achievement-overview-card main">
              <div className="achievement-overview-icon">
                <Trophy size={25} />
              </div>
              <div>
                <span>Total Achievements Earned</span>
                <h2>{earnedAchievements.length}</h2>
                <small>Keep learning to unlock more!</small>
              </div>
            </div>

            <div className="achievement-overview-card">
              <div className="achievement-small-icon blue">
                <Award size={21} />
              </div>
              <div>
                <h2>{earnedAchievements.length}</h2>
                <span>Unlocked Badges</span>
              </div>
            </div>

            <div className="achievement-overview-card">
              <div className="achievement-small-icon orange">
                <LockKeyhole size={20} />
              </div>
              <div>
                <h2>{lockedAchievements.length}</h2>
                <span>Badges to Unlock</span>
              </div>
            </div>

            <div className="achievement-overview-card">
              <div className="achievement-small-icon teal">
                <Star size={21} />
              </div>
              <div>
                <h2>
                  {Math.round(
                    (earnedAchievements.length / achievements.length) * 100
                  )}%
                </h2>
                <span>Completion Rate</span>
              </div>
            </div>
          </div>

          {/* Achievement progress */}
          <section className="achievement-progress-panel">
            <div className="achievement-progress-heading">
              <div>
                <h3>Your Achievement Journey</h3>
                <p>Continue completing activities to earn more badges.</p>
              </div>
              <strong>
                {earnedAchievements.length}/{achievements.length}
              </strong>
            </div>

            <div className="achievement-progress-track">
              <div
                className="achievement-progress-fill"
                style={{
                  width: `${
                    (earnedAchievements.length / achievements.length) * 100
                  }%`,
                }}
              />
            </div>

            <span>
              {achievements.length - earnedAchievements.length} more
              achievements waiting to be unlocked.
            </span>
          </section>

          {/* Featured achievement */}
          <section className="achievement-featured">
            <div className="achievement-featured-icon">
              <Medal size={32} />
            </div>
            <div className="achievement-featured-content">
              <span>YOUR LATEST MILESTONE</span>
              <h3>Perfect Score</h3>
              <p>
                Congratulations! You earned a perfect score in one of
                your learning activities.
              </p>
            </div>
            <div className="achievement-featured-label">
              <CheckCircle2 size={15} /> Earned
            </div>
          </section>

          {/* Badge collection */}
          <div className="achievement-collection-heading">
            <div>
              <h3>Badge Collection</h3>
              <p>Explore your earned and upcoming achievements.</p>
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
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
                  className={`achievement-card ${
                    item.earned ? "earned" : "locked"
                  }`}
                  key={item.id}
                  onClick={() => setSelectedAchievement(item)}
                >
                  <div className="achievement-card-top">
                    <span
                      className={`achievement-category ${item.color}`}
                    >
                      {item.category}
                    </span>

                    {item.earned ? (
                      <CheckCircle2
                        size={17}
                        className="achievement-earned-check"
                      />
                    ) : (
                      <LockKeyhole
                        size={16}
                        className="achievement-locked-icon"
                      />
                    )}
                  </div>

                  <div className={`achievement-badge ${item.color}`}>
                    <Icon size={29} />
                  </div>

                  <h4>{item.title}</h4>
                  <p>{item.description}</p>

                  {item.earned ? (
                    <span className="achievement-card-status earned-status">
                      <CheckCircle2 size={13} /> Earned
                    </span>
                  ) : (
                    <div className="achievement-card-progress">
                      <div className="achievement-card-progress-info">
                        <span>Progress</span>
                        <strong>{item.progress}%</strong>
                      </div>
                      <div className="achievement-card-progress-track">
                        <div
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {filteredAchievements.length === 0 && (
            <div className="achievement-empty">
              <Award size={32} />
              <h3>No achievements found</h3>
              <p>Try selecting another achievement filter.</p>
            </div>
          )}

          <div className="achievement-motivation">
            <div>
              <Zap size={23} />
            </div>
            <section>
              <h3>Keep Your Learning Journey Going!</h3>
              <p>
                Read regularly, practice grammar, write your thoughts,
                and learn new vocabulary. Your next achievement is
                within reach!
              </p>
            </section>
          </div>
        </div>

      {/* Achievement details */}
      {selectedAchievement && (
        <div
          className="achievement-modal-overlay"
          onClick={() => setSelectedAchievement(null)}
        >
          <div
            className="achievement-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`achievement-modal-icon ${selectedAchievement.color}`}
            >
              {(() => {
                const Icon = selectedAchievement.icon;
                return <Icon size={34} />;
              })()}
            </div>

            <span className="achievement-modal-category">
              {selectedAchievement.category}
            </span>

            <h2>{selectedAchievement.title}</h2>
            <p>{selectedAchievement.description}</p>

            {selectedAchievement.earned ? (
              <div className="achievement-modal-earned">
                <CheckCircle2 size={16} />
                Achievement earned on {selectedAchievement.date}
              </div>
            ) : (
              <div className="achievement-modal-progress">
                <div>
                  <span>Completion progress</span>
                  <strong>{selectedAchievement.progress}%</strong>
                </div>
                <div className="achievement-card-progress-track">
                  <div
                    style={{
                      width: `${selectedAchievement.progress}%`,
                    }}
                  />
                </div>
                <small>Complete more activities to unlock this badge.</small>
              </div>
            )}

            <button
              className="achievement-modal-close"
              onClick={() => setSelectedAchievement(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentAchievements;
