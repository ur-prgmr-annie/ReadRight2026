
import { useEffect, useMemo, useState } from "react";

import {
  Search,
  SlidersHorizontal,
  BookOpen,
  Clock,
  Bookmark,
  ArrowRight,
  ChevronDown,
  Star,
  FileText,
  Download,
  X
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
  getPublishedMaterials
} from "../../firebase/materialService";

import "./StudentDashboard.css";
import "./ReadingLibrary.css";

// =====================================
// HELPERS
// =====================================

const formatDuration = (minutes) => {
  if (!minutes || minutes <= 0) return "Not specified";

  return `${minutes} min`;
};

const formatDifficulty = (difficulty) => {
  const levels = {
    beginner: "Easy",
    intermediate: "Intermediate",
    advanced: "Advanced"
  };

  return levels[difficulty?.toLowerCase()] || difficulty || "Not specified";
};

const getMaterialColor = (genre) => {
  const colors = {
    fiction: "pink",
    mystery: "orange",
    inspirational: "blue",
    historical: "purple",
    informational: "green",
    science: "green"
  };

  return colors[genre?.toLowerCase()] || "blue";
};

const isImageFile = (fileType) => {
  return fileType?.startsWith("image/");
};

// =====================================
// COMPONENT
// =====================================

function ReadingLibrary() {
  const { currentUser } = useAuth();

  const [readingMaterials, setReadingMaterials] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeCategory, setActiveCategory] = useState("All Materials");
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState("All Grades");
  const [difficulty, setDifficulty] = useState("All Levels");

  const [bookmarks, setBookmarks] = useState([]);

  const [selectedMaterial, setSelectedMaterial] = useState(null);

  // =====================================
  // LOAD PUBLISHED MATERIALS
  // =====================================

  const loadMaterials = async () => {
    if (!currentUser?.uid) {
      setReadingMaterials([]);
      setLoading(false);
      setError("Please log in to access the Reading Library.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await getPublishedMaterials();

      setReadingMaterials(
        result.map((material) => ({
          ...material,
          title: material.title || "Untitled Material",
          description: material.description || "",
          genre: material.genre || "Uncategorized",
          grade: material.gradeLevel || "Not specified",
          difficulty: formatDifficulty(material.difficulty),
          duration: formatDuration(material.estimatedReadingTime),
          image: material.imageUrl || "",
          color: getMaterialColor(material.genre),
          fileUrl: material.fileUrl || "",
          fileName: material.fileName || "",
          fileType: material.fileType || "",
          fileSize: material.fileSize || 0,
          content: material.content || "",
          competencies: material.competencies || [],
          author: material.author || "Teacher"
        }))
      );

    } catch (err) {
      console.error("Load student reading materials error:", err);

      setError(
        err.message || "Unable to load reading materials."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, [currentUser?.uid]);

  // =====================================
  // DYNAMIC CATEGORIES
  // =====================================

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        readingMaterials
          .map((material) => material.genre)
          .filter((genre) => genre && genre !== "Uncategorized")
      )
    ].sort();

    return ["All Materials", ...uniqueCategories];
  }, [readingMaterials]);

  // =====================================
  // FILTER MATERIALS
  // =====================================

  const filteredMaterials = useMemo(() => {
    return readingMaterials.filter((material) => {
      const searchValue = search.toLowerCase();

      const matchesCategory =
        activeCategory === "All Materials" ||
        material.genre === activeCategory;

      const matchesSearch =
        material.title.toLowerCase().includes(searchValue) ||
        material.description.toLowerCase().includes(searchValue) ||
        material.genre.toLowerCase().includes(searchValue) ||
        material.author.toLowerCase().includes(searchValue);

      const matchesGrade =
        grade === "All Grades" ||
        material.grade === grade;

      const matchesDifficulty =
        difficulty === "All Levels" ||
        material.difficulty === difficulty;

      return (
        matchesCategory &&
        matchesSearch &&
        matchesGrade &&
        matchesDifficulty
      );
    });
  }, [
    readingMaterials,
    activeCategory,
    search,
    grade,
    difficulty
  ]);

  // =====================================
  // BOOKMARKS
  // =====================================

  const toggleBookmark = (id) => {
    setBookmarks((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  // =====================================
  // OPEN MATERIAL
  // =====================================

  const openMaterial = (material) => {
    setSelectedMaterial(material);
  };

  const closeMaterial = () => {
    setSelectedMaterial(null);
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="student-page">

      <div className="library-content">

        {/* BREADCRUMB */}

        <div className="library-breadcrumb">
          Student Portal <span>/</span> My Learning <span>/</span>
          <strong>Reading Library</strong>
        </div>

        {/* PAGE HEADER */}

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
              <strong>{readingMaterials.length}</strong>
              <span>Available Materials</span>
            </div>
          </div>
        </section>

        {/* FEATURED SECTION */}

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

            <button
              className="featured-button"
              type="button"
              onClick={() => {
                setActiveCategory("All Materials");
                document.getElementById("reading-materials-list")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Explore Materials <ArrowRight size={16} />
            </button>

          </div>

          <div className="featured-decoration">
            <BookOpen size={115} strokeWidth={1} />
          </div>

        </section>

        {/* SEARCH AND FILTERS */}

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

        {/* CATEGORIES */}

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

        {/* MATERIALS */}

        <section
          className="materials-section"
          id="reading-materials-list"
        >

          <div className="materials-heading">

            <div>
              <h2>Explore Reading Materials</h2>

              <p>
                Find a story or article that interests you.
              </p>
            </div>

            <span className="results-count">
              {filteredMaterials.length} materials found
            </span>

          </div>

          {/* LOADING */}

          {loading && (
            <div className="library-empty">
              <BookOpen size={35} />

              <h3>Loading reading materials...</h3>

              <p>
                Please wait while we retrieve published materials.
              </p>
            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div className="library-empty">

              <BookOpen size={35} />

              <h3>Unable to load materials</h3>

              <p>{error}</p>

              <button
                type="button"
                className="read-button"
                onClick={loadMaterials}
              >
                Try Again <ArrowRight size={15} />
              </button>

            </div>
          )}

          {/* MATERIAL CARDS */}

          {!loading && !error && (
            <>
              <div className="materials-grid">

                {filteredMaterials.map((material) => (

                  <article
                    className="material-card"
                    key={material.id}
                  >

                    {/* MATERIAL IMAGE */}

                    <div className="material-image">

                      {material.image ? (
                        <img
                          src={material.image}
                          alt={material.title}
                        />
                      ) : material.fileUrl &&
                        isImageFile(material.fileType) ? (
                        <img
                          src={material.fileUrl}
                          alt={material.title}
                        />
                      ) : (
                        <div
                          style={{
                            height: "100%",
                            minHeight: "170px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background: "#EAF0F7",
                            color: "#245A81"
                          }}
                        >
                          <FileText size={65} strokeWidth={1.3} />
                        </div>
                      )}

                      <span
                        className={`material-genre ${material.color}`}
                      >
                        {material.genre}
                      </span>

                      <button
                        type="button"
                        className={`bookmark-button ${
                          bookmarks.includes(material.id)
                            ? "bookmarked"
                            : ""
                        }`}
                        onClick={() => toggleBookmark(material.id)}
                        aria-label="Bookmark reading material"
                      >
                        <Bookmark
                          size={18}
                          fill={
                            bookmarks.includes(material.id)
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>

                    </div>

                    {/* MATERIAL DETAILS */}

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

                        <button
                          type="button"
                          className="read-button"
                          onClick={() => openMaterial(material)}
                        >
                          Read Now <ArrowRight size={15} />
                        </button>

                      </div>

                    </div>

                  </article>

                ))}

              </div>

              {/* EMPTY STATE */}

              {filteredMaterials.length === 0 && (
                <div className="library-empty">

                  <BookOpen size={35} />

                  <h3>
                    {readingMaterials.length === 0
                      ? "No published materials yet"
                      : "No materials found"}
                  </h3>

                  <p>
                    {readingMaterials.length === 0
                      ? "Reading materials published by your teachers will appear here."
                      : "Try changing your search or filters."}
                  </p>

                </div>
              )}

            </>
          )}

        </section>

        {/* FOOTER */}

        <footer className="dashboard-footer">
          © 2026 ReadRight. READ. UNDERSTAND. WRITE. IMPROVE.
        </footer>

      </div>

      {/* READING MATERIAL PREVIEW MODAL */}

      {selectedMaterial && (

        <div
          className="reading-material-modal-overlay"
          onClick={closeMaterial}
        >

          <div
            className="reading-material-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}

            <div className="reading-material-modal-header">

              <div>
                <span>READRIGHT READING LIBRARY</span>

                <h2>{selectedMaterial.title}</h2>
              </div>

              <button
                type="button"
                onClick={closeMaterial}
                aria-label="Close reading material"
              >
                <X size={20} />
              </button>

            </div>

            {/* MATERIAL INFORMATION */}

            <div className="reading-material-preview-meta">

              <span>{selectedMaterial.grade}</span>

              <span>{selectedMaterial.genre}</span>

              <span>{selectedMaterial.difficulty}</span>

            </div>

            <div className="reading-material-preview-content">

              <h3>Overview</h3>

              <p>{selectedMaterial.description}</p>

              <p>
                <strong>Author:</strong> {selectedMaterial.author}
              </p>

              {selectedMaterial.source && (
                <>
                  <h3>Source</h3>
                  <p>{selectedMaterial.source}</p>
                </>
              )}

              {/* READING PASSAGE */}

              {selectedMaterial.content && (
                <>
                  <h3>Reading Passage</h3>

                  <div
                    style={{
                      whiteSpace: "pre-wrap",
                      lineHeight: 1.8
                    }}
                  >
                    {selectedMaterial.content}
                  </div>
                </>
              )}

              {/* UPLOADED FILE */}

              {selectedMaterial.fileUrl && (
                <>

                  <h3>Uploaded Reading Material</h3>

                  <div
                    style={{
                      border: "1px solid #D8E0E8",
                      borderRadius: "10px",
                      padding: "15px",
                      marginTop: "12px"
                    }}
                  >

                    {isImageFile(selectedMaterial.fileType) ? (

                      <img
                        src={selectedMaterial.fileUrl}
                        alt={selectedMaterial.fileName}
                        style={{
                          width: "100%",
                          maxHeight: "500px",
                          objectFit: "contain",
                          borderRadius: "8px"
                        }}
                      />

                    ) : (

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px"
                        }}
                      >

                        <FileText
                          size={35}
                          color="#245A81"
                        />

                        <div style={{ minWidth: 0 }}>
                          <strong
                            style={{
                              display: "block",
                              overflowWrap: "anywhere"
                            }}
                          >
                            {selectedMaterial.fileName}
                          </strong>

                          <small style={{ color: "#64748B" }}>
                            Uploaded reading material
                          </small>
                        </div>

                      </div>

                    )}

                    <a
                      href={selectedMaterial.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "8px",
                        marginTop: "14px",
                        color: "#245A81",
                        fontWeight: 600,
                        textDecoration: "none"
                      }}
                    >
                      <Download size={17} />
                      Open / Download File
                    </a>

                  </div>

                </>
              )}

              {/* COMPETENCIES */}

              {selectedMaterial.competencies.length > 0 && (
                <>
                  <h3>Learning Competencies</h3>

                  <ul>
                    {selectedMaterial.competencies.map(
                      (competency, index) => (
                        <li key={index}>{competency}</li>
                      )
                    )}
                  </ul>
                </>
              )}

              {/* READING TIME */}

              {selectedMaterial.estimatedReadingTime > 0 && (
                <p>
                  <Clock
                    size={15}
                    style={{
                      display: "inline",
                      verticalAlign: "middle",
                      marginRight: "5px"
                    }}
                  />

                  Estimated reading time:{" "}
                  {selectedMaterial.estimatedReadingTime} minutes
                </p>
              )}

            </div>

            {/* MODAL FOOTER */}

            <div className="reading-material-preview-footer">

              <div>
                <span>Published by</span>

                <strong>{selectedMaterial.author}</strong>
              </div>

              <button
                type="button"
                onClick={closeMaterial}
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default ReadingLibrary;
