
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  Languages,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import {
  getPublishedGrammarLessons,
} from "../../firebase/grammarLessonService";

import "./StudentDashboard.css";
import "./GrammarLessons.css";

const LESSON_COLORS = ["blue", "orange", "teal", "purple", "pink"];

function GrammarLessons() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Lessons");
  const [grade, setGrade] = useState("All Grades");
  const [savedLessons, setSavedLessons] = useState([]);

  // =====================================
  // OPEN GRAMMAR LESSON
  // =====================================

  const openLesson = (lessonId) => {
    if (!lessonId) return;

    navigate(`/student/grammar-lessons/${lessonId}`);
  };

  // =====================================
  // LOAD PUBLISHED GRAMMAR LESSONS
  // =====================================

  useEffect(() => {
    let isMounted = true;

    const loadLessons = async () => {
      if (!currentUser?.uid) {
        setLessons([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError("");

        const result = await getPublishedGrammarLessons();

        if (!isMounted) return;

        const formattedLessons = result.map((lesson, index) => ({
          ...lesson,
          grade: lesson.gradeLevel,
          duration: `${lesson.duration} min`,
          difficulty:
            lesson.difficulty?.charAt(0).toUpperCase() +
            lesson.difficulty?.slice(1),
          icon: "Aa",
          color: LESSON_COLORS[index % LESSON_COLORS.length],
          progress: 0,
        }));

        setLessons(formattedLessons);
      } catch (err) {
        console.error("Load student grammar lessons error:", err);

        if (isMounted) {
          setError(
            err.message || "Unable to load grammar lessons. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadLessons();

    return () => {
      isMounted = false;
    };
  }, [currentUser?.uid]);

  // =====================================
  // DYNAMIC CATEGORIES
  // =====================================

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        lessons
          .map((lesson) => lesson.category)
          .filter(Boolean)
      ),
    ].sort();

    return ["All Lessons", ...uniqueCategories];
  }, [lessons]);

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredLessons = lessons.filter((lesson) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      lesson.title?.toLowerCase().includes(searchValue) ||
      lesson.description?.toLowerCase().includes(searchValue) ||
      lesson.category?.toLowerCase().includes(searchValue);

    const matchesCategory =
      category === "All Lessons" ||
      lesson.category === category;

    const matchesGrade =
      grade === "All Grades" ||
      lesson.grade === grade;

    return matchesSearch && matchesCategory && matchesGrade;
  });

  // =====================================
  // BOOKMARK
  // =====================================

  const toggleSave = (id) => {
    setSavedLessons((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  // =====================================
  // FEATURED LESSON
  // =====================================

  const featuredLesson = lessons[0] || null;

  // =====================================
  // SUMMARY COUNTS
  // =====================================

  const availableCount = lessons.length;
  const savedCount = savedLessons.length;

  const gradeCount = new Set(
    lessons.map((lesson) => lesson.grade).filter(Boolean)
  ).size;

  return (
    <div className="student-page">
      <div className="grammar-content">

        {/* BREADCRUMB */}
        <div className="grammar-breadcrumb">
          Student Portal <ChevronRight size={13} />
          My Learning <ChevronRight size={13} />
          <strong>Grammar Lessons</strong>
        </div>

        {/* PAGE HEADER */}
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
              <strong>{availableCount} Lessons</strong>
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
              <span>Available Lessons</span>
              <strong>{availableCount}</strong>
            </div>
          </div>

          <div className="grammar-summary-item">
            <div className="summary-icon orange">
              <Bookmark size={21} />
            </div>
            <div>
              <span>Saved Lessons</span>
              <strong>{savedCount}</strong>
            </div>
          </div>

          <div className="grammar-summary-item">
            <div className="summary-icon teal">
              <CheckCircle2 size={21} />
            </div>
            <div>
              <span>Grade Levels</span>
              <strong>{gradeCount}</strong>
            </div>
          </div>
        </section>

        {/* FEATURED LESSON */}
        {featuredLesson && (
          <section className="grammar-featured">
            <div>
              <span className="featured-label">
                <Lightbulb size={14} />
                RECOMMENDED LESSON
              </span>

              <h2>{featuredLesson.title}</h2>

              <p>{featuredLesson.description}</p>

              <div className="featured-lesson-meta">
                <span>{featuredLesson.grade}</span>
                <span>{featuredLesson.duration}</span>
                <span>{featuredLesson.difficulty}</span>
              </div>

              <button
                type="button"
                className="grammar-featured-button"
                onClick={() => openLesson(featuredLesson.id)}
              >
                Explore Lesson <ArrowRight size={16} />
              </button>
            </div>

            <div className="grammar-featured-art">
              <Languages size={100} strokeWidth={1.2} />
              <span>ABC</span>
            </div>
          </section>
        )}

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
              <p>Learn at your own pace and explore different topics.</p>
            </div>

            <span>{filteredLessons.length} lessons found</span>
          </div>

          {loading ? (
            <div className="grammar-empty">
              <BookOpen size={35} />
              <h3>Loading grammar lessons...</h3>
              <p>Please wait while we load your learning resources.</p>
            </div>
          ) : error ? (
            <div className="grammar-empty">
              <BookOpen size={35} />
              <h3>Unable to load lessons</h3>
              <p>{error}</p>

              <button
                type="button"
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              <div className="grammar-lessons-grid">
                {filteredLessons.map((lesson) => (
                  <article
                    className="grammar-lesson-card"
                    key={lesson.id}
                    id={`grammar-lesson-${lesson.id}`}
                  >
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
                        aria-label={
                          savedLessons.includes(lesson.id)
                            ? "Remove saved lesson"
                            : "Save lesson"
                        }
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
                      <span>{lesson.difficulty}</span>
                      <strong>New</strong>
                    </div>

                    <div className="lesson-progress-track">
                      <div
                        className={`lesson-progress-fill ${lesson.color}`}
                        style={{ width: "0%" }}
                      ></div>
                    </div>

                    <button
                      type="button"
                      className="lesson-start-button"
                      onClick={() => openLesson(lesson.id)}
                    >
                      Start Lesson
                      <ArrowRight size={15} />
                    </button>
                  </article>
                ))}
              </div>

              {filteredLessons.length === 0 && (
                <div className="grammar-empty">
                  <BookOpen size={35} />
                  <h3>
                    {lessons.length === 0
                      ? "No published lessons yet"
                      : "No lessons found"}
                  </h3>
                  <p>
                    {lessons.length === 0
                      ? "Your teachers have not published any grammar lessons yet. Please check again later."
                      : "Try another search term, grade level, or category."}
                  </p>
                </div>
              )}
            </>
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
