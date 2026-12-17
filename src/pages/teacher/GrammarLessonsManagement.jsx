
import { useState } from "react";
import "./GrammarLessonsManagement.css";

function GrammarLessonsManagement() {
  const [lessons] = useState([
    {
      id: "GR-001",
      title: "Parts of Speech",
      category: "Grammar Fundamentals",
      grade: "Grade 7",
      level: "Beginner",
      duration: "30 minutes",
      date: "December 2, 2026",
      status: "Published",
      description:
        "Learn the eight parts of speech and understand how they function in sentences.",
      content:
        "The eight parts of speech are noun, pronoun, verb, adjective, adverb, preposition, conjunction, and interjection. Each has a specific role in forming meaningful sentences.",
    },
    {
      id: "GR-002",
      title: "Subject-Verb Agreement",
      category: "Sentence Structure",
      grade: "Grade 7",
      level: "Beginner",
      duration: "35 minutes",
      date: "December 3, 2026",
      status: "Published",
      description:
        "Understand how subjects and verbs must agree in number and person.",
      content:
        "Subject-verb agreement means that the subject and verb in a sentence must agree. Singular subjects generally use singular verbs, while plural subjects use plural verbs. Example: She writes every day. They write every day.",
    },
    {
      id: "GR-003",
      title: "Verb Tenses",
      category: "Verb Usage",
      grade: "Grade 8",
      level: "Intermediate",
      duration: "40 minutes",
      date: "December 4, 2026",
      status: "Published",
      description:
        "Explore the present, past, and future tenses and their correct usage.",
      content:
        "Verb tenses show when an action takes place. The present tense describes current actions, the past tense describes completed actions, and the future tense describes actions that will happen.",
    },
    {
      id: "GR-004",
      title: "Types of Sentences",
      category: "Sentence Structure",
      grade: "Grade 8",
      level: "Intermediate",
      duration: "30 minutes",
      date: "December 5, 2026",
      status: "Published",
      description:
        "Identify declarative, interrogative, imperative, and exclamatory sentences.",
      content:
        "There are four common types of sentences. Declarative sentences make statements. Interrogative sentences ask questions. Imperative sentences give commands or requests. Exclamatory sentences express strong emotions.",
    },
    {
      id: "GR-005",
      title: "Active and Passive Voice",
      category: "Verb Usage",
      grade: "Grade 9",
      level: "Advanced",
      duration: "45 minutes",
      date: "December 6, 2026",
      status: "Published",
      description:
        "Learn the differences between active and passive voice and when to use them.",
      content:
        "In active voice, the subject performs the action. In passive voice, the subject receives the action. Example: Active: The student completed the task. Passive: The task was completed by the student.",
    },
    {
      id: "GR-006",
      title: "Complex Sentence Construction",
      category: "Sentence Structure",
      grade: "Grade 10",
      level: "Advanced",
      duration: "45 minutes",
      date: "December 7, 2026",
      status: "Draft",
      description:
        "Develop skills in constructing complex sentences using independent and dependent clauses.",
      content:
        "A complex sentence contains one independent clause and at least one dependent clause. Subordinating conjunctions such as because, although, when, and while can introduce dependent clauses.",
    },
  ]);

  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [selectedLesson, setSelectedLesson] = useState(null);

  const filteredLessons = lessons.filter((lesson) => {
    const matchesSearch =
      lesson.title.toLowerCase().includes(search.toLowerCase()) ||
      lesson.description.toLowerCase().includes(search.toLowerCase()) ||
      lesson.id.toLowerCase().includes(search.toLowerCase());

    const matchesGrade =
      gradeFilter === "All Grades" || lesson.grade === gradeFilter;

    const matchesCategory =
      categoryFilter === "All Categories" ||
      lesson.category === categoryFilter;

    const matchesStatus =
      statusFilter === "All Status" || lesson.status === statusFilter;

    return (
      matchesSearch &&
      matchesGrade &&
      matchesCategory &&
      matchesStatus
    );
  });

  const publishedCount = lessons.filter(
    (lesson) => lesson.status === "Published"
  ).length;

  const draftCount = lessons.filter(
    (lesson) => lesson.status === "Draft"
  ).length;

  return (
    <div className="grammar-management-page">
      <div className="grammar-management-header">
        <div>
          <span className="grammar-management-label">TEACHER PORTAL</span>
          <h1>Grammar Lessons</h1>
          <p>
            Create, organize, and manage grammar lessons for Grades 7–10.
          </p>
        </div>

        <button
          className="grammar-primary-btn"
          onClick={() =>
            alert("Create Grammar Lesson feature will be available soon.")
          }
        >
          <span>+</span> Create Lesson
        </button>
      </div>

      {/* STATISTICS */}
      <div className="grammar-stats-grid">
        <div className="grammar-stat-card">
          <div className="grammar-stat-icon blue">▤</div>
          <div>
            <p>Total Lessons</p>
            <h2>{lessons.length}</h2>
            <span>All grammar lessons</span>
          </div>
        </div>

        <div className="grammar-stat-card">
          <div className="grammar-stat-icon teal">✓</div>
          <div>
            <p>Published</p>
            <h2>{publishedCount}</h2>
            <span>Available to students</span>
          </div>
        </div>

        <div className="grammar-stat-card">
          <div className="grammar-stat-icon orange">◷</div>
          <div>
            <p>Drafts</p>
            <h2>{draftCount}</h2>
            <span>Pending publication</span>
          </div>
        </div>

        <div className="grammar-stat-card">
          <div className="grammar-stat-icon purple">▣</div>
          <div>
            <p>Grade Levels</p>
            <h2>4</h2>
            <span>Grades 7 to 10</span>
          </div>
        </div>
      </div>

      {/* LESSON MANAGEMENT */}
      <div className="grammar-list-card">
        <div className="grammar-list-heading">
          <div>
            <h2>Grammar Lesson Library</h2>
            <p>Manage and preview your grammar learning resources.</p>
          </div>

          <span className="grammar-result-count">
            {filteredLessons.length} lessons
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="grammar-filter-toolbar">
          <div className="grammar-search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search lessons by title or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
          >
            <option>All Grades</option>
            <option>Grade 7</option>
            <option>Grade 8</option>
            <option>Grade 9</option>
            <option>Grade 10</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option>All Categories</option>
            <option>Grammar Fundamentals</option>
            <option>Sentence Structure</option>
            <option>Verb Usage</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Status</option>
            <option>Published</option>
            <option>Draft</option>
          </select>
        </div>

        {/* LESSON TABLE */}
        <div className="grammar-table-wrapper">
          <table className="grammar-table">
            <thead>
              <tr>
                <th>LESSON</th>
                <th>GRADE LEVEL</th>
                <th>CATEGORY</th>
                <th>DURATION</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredLessons.length > 0 ? (
                filteredLessons.map((lesson) => (
                  <tr key={lesson.id}>
                    <td>
                      <div className="grammar-lesson-cell">
                        <div className="grammar-lesson-icon">Aa</div>
                        <div>
                          <strong>{lesson.title}</strong>
                          <span>{lesson.id} · {lesson.level}</span>
                        </div>
                      </div>
                    </td>

                    <td>{lesson.grade}</td>
                    <td>{lesson.category}</td>
                    <td>{lesson.duration}</td>

                    <td>
                      <span
                        className={`grammar-status ${
                          lesson.status === "Published"
                            ? "published"
                            : "draft"
                        }`}
                      >
                        {lesson.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="grammar-view-btn"
                        onClick={() => setSelectedLesson(lesson)}
                      >
                        View Lesson
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="grammar-empty-state">
                    No grammar lessons found. Try changing your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* LESSON PREVIEW MODAL */}
      {selectedLesson && (
        <div
          className="grammar-modal-overlay"
          onClick={() => setSelectedLesson(null)}
        >
          <div
            className="grammar-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grammar-modal-header">
              <div>
                <span>GRAMMAR LESSON PREVIEW</span>
                <h2>{selectedLesson.title}</h2>
              </div>

              <button onClick={() => setSelectedLesson(null)}>×</button>
            </div>

            <div className="grammar-preview-meta">
              <span>{selectedLesson.id}</span>
              <span>{selectedLesson.grade}</span>
              <span>{selectedLesson.category}</span>
              <span>{selectedLesson.level}</span>
              <span>{selectedLesson.duration}</span>
              <span
                className={`grammar-status ${
                  selectedLesson.status === "Published"
                    ? "published"
                    : "draft"
                }`}
              >
                {selectedLesson.status}
              </span>
            </div>

            <div className="grammar-preview-content">
              <h3>Lesson Overview</h3>
              <p>{selectedLesson.description}</p>

              <h3>Lesson Content</h3>
              <p>{selectedLesson.content}</p>
            </div>

            <div className="grammar-modal-footer">
              <div>
                <span>Date Created</span>
                <strong>{selectedLesson.date}</strong>
              </div>

              <button onClick={() => setSelectedLesson(null)}>
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GrammarLessonsManagement;
