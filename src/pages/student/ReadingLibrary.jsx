
import { useState } from "react";
import {
  Search,
  SlidersHorizontal,
  BookOpen,
  Clock,
  Bookmark,
  ArrowRight,
  ChevronDown,
  Star
} from "lucide-react";


import "./StudentDashboard.css";
import "./ReadingLibrary.css";
const readingMaterials = [
  {
    id: 1,
    title: "The Power of Perseverance",
    description: "Discover how determination and patience can help people overcome life's challenges.",
    genre: "Inspirational",
    grade: "Grade 7",
    difficulty: "Easy",
    duration: "10 min",
    image: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700",
    color: "blue",
    featured: true
  },
  {
    id: 2,
    title: "The Mystery of the Old House",
    description: "Explore an interesting mystery and develop your ability to understand story details.",
    genre: "Mystery",
    grade: "Grade 8",
    difficulty: "Intermediate",
    duration: "15 min",
    image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=700",
    color: "orange"
  },
  {
    id: 3,
    title: "Protecting Our Environment",
    description: "Learn about environmental responsibility and the importance of protecting nature.",
    genre: "Informational",
    grade: "Grade 9",
    difficulty: "Intermediate",
    duration: "12 min",
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=700",
    color: "green"
  },
  {
    id: 4,
    title: "A Journey Through Time",
    description: "Travel through history and discover how past events shaped the present.",
    genre: "Historical",
    grade: "Grade 10",
    difficulty: "Advanced",
    duration: "18 min",
    image: "https://images.unsplash.com/photo-1461360228754-6e81c478b882?w=700",
    color: "purple"
  },
  {
    id: 5,
    title: "The Importance of Friendship",
    description: "Understand the values of trust, kindness, and meaningful relationships.",
    genre: "Fiction",
    grade: "Grade 7",
    difficulty: "Easy",
    duration: "8 min",
    image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=700",
    color: "pink"
  },
  {
    id: 6,
    title: "Technology and Our Future",
    description: "Explore how technology influences education, communication, and society.",
    genre: "Informational",
    grade: "Grade 10",
    difficulty: "Advanced",
    duration: "16 min",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=700",
    color: "blue"
  }
];

const categories = [
  "All Materials",
  "Fiction",
  "Mystery",
  "Inspirational",
  "Historical",
  "Informational"
];

function ReadingLibrary() {
  const [activeCategory, setActiveCategory] = useState("All Materials");
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState("All Grades");
  const [difficulty, setDifficulty] = useState("All Levels");
  const [bookmarks, setBookmarks] = useState([]);

  const filteredMaterials = readingMaterials.filter((material) => {
    const matchesCategory =
      activeCategory === "All Materials" ||
      material.genre === activeCategory;

    const matchesSearch =
      material.title.toLowerCase().includes(search.toLowerCase()) ||
      material.description.toLowerCase().includes(search.toLowerCase());

    const matchesGrade =
      grade === "All Grades" || material.grade === grade;

    const matchesDifficulty =
      difficulty === "All Levels" ||
      material.difficulty === difficulty;

    return matchesCategory && matchesSearch && matchesGrade && matchesDifficulty;
  });

  const toggleBookmark = (id) => {
    setBookmarks((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  return (
    <div className="student-page">

        <div className="library-content">

          <div className="library-breadcrumb">
            Student Portal <span>/</span> My Learning <span>/</span>
            <strong>Reading Library</strong>
          </div>

          <section className="library-heading">
            <div>
              <span className="library-eyebrow">MY LEARNING</span>
              <h1>Reading Library</h1>
              <p>
                Explore stories, discover new ideas, and strengthen your
                reading comprehension skills.
              </p>
            </div>

            <div className="library-total">
              <BookOpen size={21} />
              <div>
                <strong>24</strong>
                <span>Available Materials</span>
              </div>
            </div>
          </section>

          <section className="featured-reading">
            <div className="featured-content">
              <span className="featured-label">
                <Star size={13} fill="currentColor" />
                FEATURED READING
              </span>

              <h2>Discover the Joy of Reading</h2>

              <p>
                Every story has something to teach. Start exploring
                reading materials designed to help you learn and grow.
              </p>

              <button className="featured-button" type="button">
                Explore Materials <ArrowRight size={16} />
              </button>
            </div>

            <div className="featured-decoration">
              <BookOpen size={115} strokeWidth={1} />
            </div>
          </section>

          <section className="library-controls">
            <div className="library-search">
              <Search size={19} />
              <input
                type="text"
                placeholder="Search reading materials..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="library-filters">
              <div className="filter-wrapper">
                <SlidersHorizontal size={17} />
                <select value={grade} onChange={(e) => setGrade(e.target.value)}>
                  <option>All Grades</option>
                  <option>Grade 7</option>
                  <option>Grade 8</option>
                  <option>Grade 9</option>
                  <option>Grade 10</option>
                </select>
                <ChevronDown size={14} />
              </div>

              <div className="filter-wrapper">
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option>All Levels</option>
                  <option>Easy</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
                <ChevronDown size={14} />
              </div>
            </div>
          </section>

          <section className="category-section">
            <div className="category-heading">
              <h3>Browse by Category</h3>
            </div>

            <div className="category-list">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={`category-button ${
                    activeCategory === category ? "selected" : ""
                  }`}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </section>

          <section className="materials-section">
            <div className="materials-heading">
              <div>
                <h2>Explore Reading Materials</h2>
                <p>Find a story or article that interests you.</p>
              </div>

              <span className="results-count">
                {filteredMaterials.length} materials found
              </span>
            </div>

            <div className="materials-grid">
              {filteredMaterials.map((material) => (
                <article className="material-card" key={material.id}>
                  <div className="material-image">
                    <img src={material.image} alt={material.title} />

                    <span className={`material-genre ${material.color}`}>
                      {material.genre}
                    </span>

                    <button
                      type="button"
                      className={`bookmark-button ${
                        bookmarks.includes(material.id) ? "bookmarked" : ""
                      }`}
                      onClick={() => toggleBookmark(material.id)}
                      aria-label="Bookmark reading material"
                    >
                      <Bookmark
                        size={18}
                        fill={bookmarks.includes(material.id) ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  <div className="material-details">
                    <div className="material-meta">
                      <span>{material.grade}</span>
                      <span className="meta-dot">•</span>
                      <span>{material.difficulty}</span>
                    </div>

                    <h3>{material.title}</h3>
                    <p>{material.description}</p>

                    <div className="material-footer">
                      <span className="reading-duration">
                        <Clock size={14} />
                        {material.duration}
                      </span>

                      <button type="button" className="read-button">
                        Read Now <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {filteredMaterials.length === 0 && (
              <div className="library-empty">
                <BookOpen size={35} />
                <h3>No materials found</h3>
                <p>Try changing your search or filters.</p>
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

export default ReadingLibrary;
