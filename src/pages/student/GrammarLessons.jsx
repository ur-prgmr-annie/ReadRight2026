
import { useState } from "react";
import {
  Search,
  BookOpen,
  GraduationCap,
  Clock,
  ArrowRight,
  CheckCircle2,
  Bookmark,
  ChevronRight,
  Lightbulb,
  Languages
} from "lucide-react";


import "./StudentDashboard.css";
import "./GrammarLessons.css";

const lessons = [
  {
    id: 1,
    title: "Parts of Speech",
    description: "Understand nouns, pronouns, verbs, adjectives, and other parts of speech.",
    category: "Grammar Basics",
    grade: "Grade 7",
    duration: "15 min",
    difficulty: "Beginner",
    progress: 100,
    icon: "Aa",
    color: "blue"
  },
  {
    id: 2,
    title: "Subject-Verb Agreement",
    description: "Learn how subjects and verbs work together correctly in sentences.",
    category: "Sentence Structure",
    grade: "Grade 7",
    duration: "20 min",
    difficulty: "Beginner",
    progress: 65,
    icon: "S-V",
    color: "orange"
  },
  {
    id: 3,
    title: "Verb Tenses",
    description: "Explore present, past, and future tenses and their correct usage.",
    category: "Verb Usage",
    grade: "Grade 8",
    duration: "18 min",
    difficulty: "Intermediate",
    progress: 0,
    icon: "V",
    color: "teal"
  },
  {
    id: 4,
    title: "Types of Sentences",
    description: "Identify declarative, interrogative, imperative, and exclamatory sentences.",
    category: "Sentence Structure",
    grade: "Grade 8",
    duration: "15 min",
    difficulty: "Beginner",
    progress: 0,
    icon: "?!",
    color: "purple"
  },
  {
    id: 5,
    title: "Active and Passive Voice",
    description: "Understand the differences between active and passive sentence construction.",
    category: "Sentence Structure",
    grade: "Grade 9",
    duration: "22 min",
    difficulty: "Intermediate",
    progress: 0,
    icon: "AV",
    color: "pink"
  },
  {
    id: 6,
    title: "Complex Sentences",
    description: "Learn how independent and dependent clauses form complex sentences.",
    category: "Sentence Structure",
    grade: "Grade 10",
    duration: "25 min",
    difficulty: "Advanced",
    progress: 0,
    icon: "C",
    color: "blue"
  }
];

const categories = [
  "All Lessons",
  "Grammar Basics",
  "Sentence Structure",
  "Verb Usage"
];

function GrammarLessons() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Lessons");
  const [grade, setGrade] = useState("All Grades");
  const [savedLessons, setSavedLessons] = useState([]);

  const filteredLessons = lessons.filter((lesson) => {
    const matchesSearch =
      lesson.title.toLowerCase().includes(search.toLowerCase()) ||
      lesson.description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All Lessons" || lesson.category === category;

    const matchesGrade =
      grade === "All Grades" || lesson.grade === grade;

    return matchesSearch && matchesCategory && matchesGrade;
  });

  const toggleSave = (id) => {
    setSavedLessons((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  return (
    <div className="student-page">

        <div className="grammar-content">

          <div className="grammar-breadcrumb">
            Student Portal <ChevronRight size={13} />
            My Learning <ChevronRight size={13} />
            <strong>Grammar Lessons</strong>
          </div>

          <section className="grammar-heading">
            <div>
              <span className="grammar-eyebrow">MY LEARNING</span>
              <h1>Grammar Lessons</h1>
              <p>
                Strengthen your English grammar skills through
                easy-to-understand lessons and examples.
              </p>
            </div>

            <div className="grammar-overview">
              <div className="overview-icon">
                <GraduationCap size={23} />
              </div>
              <div>
                <strong>16 Lessons</strong>
                <span>Available to explore</span>
              </div>
            </div>
          </section>

          {/* LEARNING SUMMARY */}

          <section className="grammar-summary">
            <div className="grammar-summary-item">
              <div className="summary-icon blue">
                <BookOpen size={21} />
              </div>
              <div>
                <span>Completed Lessons</span>
                <strong>8</strong>
              </div>
            </div>

            <div className="grammar-summary-item">
              <div className="summary-icon orange">
                <Clock size={21} />
              </div>
              <div>
                <span>In Progress</span>
                <strong>3</strong>
              </div>
            </div>

            <div className="grammar-summary-item">
              <div className="summary-icon teal">
                <CheckCircle2 size={21} />
              </div>
              <div>
                <span>Average Score</span>
                <strong>86%</strong>
              </div>
            </div>
          </section>

          {/* FEATURED LESSON */}

          <section className="grammar-featured">
            <div>
              <span className="featured-label">
                <Lightbulb size={14} />
                RECOMMENDED LESSON
              </span>

              <h2>Master Subject-Verb Agreement</h2>

              <p>
                Learn how to match subjects with the correct verbs
                and construct clearer, more accurate sentences.
              </p>

              <button type="button" className="grammar-featured-button">
                Continue Lesson <ArrowRight size={16} />
              </button>
            </div>

            <div className="grammar-featured-art">
              <Languages size={100} strokeWidth={1.2} />
              <span>ABC</span>
            </div>
          </section>

          {/* SEARCH AND FILTER */}

          <section className="grammar-controls">
            <div className="grammar-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search grammar lessons..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
            >
              <option>All Grades</option>
              <option>Grade 7</option>
              <option>Grade 8</option>
              <option>Grade 9</option>
              <option>Grade 10</option>
            </select>
          </section>

          {/* CATEGORIES */}

          <section className="grammar-category-section">
            <h3>Lesson Categories</h3>

            <div className="grammar-categories">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={category === item ? "selected" : ""}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </section>

          {/* LESSON CARDS */}

          <section className="grammar-lessons-section">
            <div className="grammar-section-heading">
              <div>
                <h2>Explore Grammar Lessons</h2>
                <p>Learn at your own pace and track your progress.</p>
              </div>

              <span>{filteredLessons.length} lessons found</span>
            </div>

            <div className="grammar-lessons-grid">
              {filteredLessons.map((lesson) => (
                <article className="grammar-lesson-card" key={lesson.id}>
                  <div className="lesson-card-top">
                    <div className={`lesson-symbol ${lesson.color}`}>
                      {lesson.icon}
                    </div>

                    <button
                      type="button"
                      className={`lesson-bookmark ${
                        savedLessons.includes(lesson.id) ? "saved" : ""
                      }`}
                      onClick={() => toggleSave(lesson.id)}
                      aria-label="Save lesson"
                    >
                      <Bookmark
                        size={18}
                        fill={
                          savedLessons.includes(lesson.id)
                            ? "currentColor"
                            : "none"
                        }
                      />
                    </button>
                  </div>

                  <span className="lesson-category">
                    {lesson.category}
                  </span>

                  <h3>{lesson.title}</h3>
                  <p>{lesson.description}</p>

                  <div className="lesson-information">
                    <span>
                      <GraduationCap size={14} />
                      {lesson.grade}
                    </span>

                    <span>
                      <Clock size={14} />
                      {lesson.duration}
                    </span>
                  </div>

                  <div className="lesson-progress-heading">
                    <span>
                      {lesson.progress === 100
                        ? "Completed"
                        : lesson.progress > 0
                          ? "In Progress"
                          : lesson.difficulty}
                    </span>
                    <strong>{lesson.progress}%</strong>
                  </div>

                  <div className="lesson-progress-track">
                    <div
                      className={`lesson-progress-fill ${lesson.color}`}
                      style={{ width: `${lesson.progress}%` }}
                    ></div>
                  </div>

                  <button type="button" className="lesson-start-button">
                    {lesson.progress === 100
                      ? "Review Lesson"
                      : lesson.progress > 0
                        ? "Continue Learning"
                        : "Start Lesson"}
                    <ArrowRight size={15} />
                  </button>
                </article>
              ))}
            </div>

            {filteredLessons.length === 0 && (
              <div className="grammar-empty">
                <BookOpen size={35} />
                <h3>No lessons found</h3>
                <p>Try another search term or category.</p>
              </div>
            )}
          </section>

          <footer className="dashboard-footer">
            © 2026 ReadRight. READ. UNDERSTAND. WRITE. IMPROVE.
          </footer>

        </div>
    </div>
  );
}

export default GrammarLessons;
