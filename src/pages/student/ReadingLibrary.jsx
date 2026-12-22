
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
  X,
  GraduationCap
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
  getPublishedMaterials,
  getRecommendedMaterials
} from "../../firebase/materialService";

import "./StudentDashboard.css";
import "./ReadingLibrary.css";

// =====================================
// CONSTANTS
// =====================================

const GRADE_LEVELS = [
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10"
];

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

const formatMaterialData = (material) => ({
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
});

// =====================================
// COMPONENT
// =====================================

function ReadingLibrary() {
  const { currentUser } = useAuth();

  const [readingMaterials, setReadingMaterials] = useState([]);
  const [recommendedMaterials, setRecommendedMaterials] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [recommendationError, setRecommendationError] = useState("");

  const [activeCategory, setActiveCategory] = useState("All Materials");
  const [search, setSearch] = useState("");
  const [grade, setGrade] = useState("All Grades");
  const [difficulty, setDifficulty] = useState("All Levels");

  const [bookmarks, setBookmarks] = useState([]);
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  // =====================================
  // LOAD PUBLISHED AND RECOMMENDED MATERIALS
  // =====================================

  const loadMaterials = async () => {
    if (!currentUser?.uid) {
      setReadingMaterials([]);
      setRecommendedMaterials([]);
      setLoading(false);
      setError("Please log in to access the Reading Library.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setRecommendationError("");

      // Load all published materials.
      const allMaterials = await getPublishedMaterials();

      setReadingMaterials(
        allMaterials.map(formatMaterialData)
      );

      // Load grade-level recommendations separately.
      // A recommendation error should not prevent students
      // from accessing the complete reading library.
      try {
        const recommended = await getRecommendedMaterials();

        setRecommendedMaterials(
          recommended.map(formatMaterialData)
        );
      } catch (recommendationErr) {
        console.error(
          "Load recommended materials error:",
          recommendationErr
        );

        setRecommendedMaterials([]);

        setRecommendationError(
          recommendationErr.message ||
          "Unable to load recommended materials."
        );
      }

    } catch (err) {
      console.error("Load student reading materials error:", err);

      setError(
        err.message || "Unable to load reading materials."
      );

      setReadingMaterials([]);
      setRecommendedMaterials([]);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, [currentUser?.uid]);

  // =====================================
  // DYNAMIC GENRE CATEGORIES
  // =====================================

  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        readingMaterials
          .map((material) => material.genre)
          .filter(
            (genre) => genre && genre !== "Uncategorized"
          )
      )
    ].sort();

    return ["All Materials", ...uniqueCategories];
  }, [readingMaterials]);

  // =====================================
  // FILTER ALL MATERIALS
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
        material.author.toLowerCase().includes(searchValue) ||
        material.grade.toLowerCase().includes(searchValue);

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
  // FILTER RECOMMENDED MATERIALS
  // =====================================

  const filteredRecommendedMaterials = useMemo(() => {
    return recommendedMaterials.filter((material) => {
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
    recommendedMaterials,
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
  // OPEN AND CLOSE MATERIAL
  // =====================================

  const openMaterial = (material) => {
    setSelectedMaterial(material);
  };

  const closeMaterial = () => {
    setSelectedMaterial(null);
  };
  const downloadMaterialFile = async (material) => {
  try {
    const response = await fetch(material.fileUrl);

    if (!response.ok) {
      throw new Error("Unable to download the file.");
    }

    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = material.fileName || "reading-material";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  } catch (error) {
    console.error("Download material error:", error);
    alert("Unable to download this file. Please try again.");
  }
};

  // =====================================
  // MATERIAL CARD
  // =====================================

  const renderMaterialCard = (material) => (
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

        <span className={`material-genre ${material.color}`}>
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
  );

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
                setGrade("All Grades");
                setDifficulty("All Levels");
                setSearch("");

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

                {GRADE_LEVELS.map((gradeLevel) => (
                  <option key={gradeLevel}>
                    {gradeLevel}
                  </option>
                ))}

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

        {/* GENRE CATEGORIES */}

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

        {/* RECOMMENDED MATERIALS */}

        <section className="materials-section recommended-section">

          <div className="materials-heading">

            <div>

              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  color: "#245A81",
                  fontSize: "12px",
                  fontWeight: 700,
                  letterSpacing: "0.5px",
                  marginBottom: "7px"
                }}
              >
                <GraduationCap size={16} />
                PERSONALIZED FOR YOU
              </span>

              <h2>Recommended for Your Grade</h2>

              <p>
                Reading materials selected based on your grade level.
              </p>

            </div>

            <span className="results-count">
              {filteredRecommendedMaterials.length} recommended
            </span>

          </div>

          {loading ? (
            <div className="library-empty">
              <BookOpen size={35} />

              <h3>Finding recommended materials...</h3>

              <p>
                Please wait while we prepare your recommendations.
              </p>
            </div>
          ) : recommendationError ? (
            <div className="library-empty">

              <BookOpen size={35} />

              <h3>Recommendations unavailable</h3>

              <p>{recommendationError}</p>

            </div>
          ) : filteredRecommendedMaterials.length > 0 ? (

            <div className="materials-grid">
              {filteredRecommendedMaterials.map(renderMaterialCard)}
            </div>

          ) : (

            <div className="library-empty">

              <GraduationCap size={35} />

              <h3>No recommendations available yet</h3>

              <p>
                Your teachers have not published materials for your
                grade level yet. You can still explore all available
                reading materials below.
              </p>

            </div>

          )}

        </section>

        {/* ALL MATERIALS */}

        <section
          className="materials-section"
          id="reading-materials-list"
        >

          <div className="materials-heading">

            <div>
              <h2>Explore All Reading Materials</h2>

              <p>
                Browse published materials from all grade levels.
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

          {/* ALL MATERIAL CARDS */}

          {!loading && !error && (
            <>

              <div className="materials-grid">

                {filteredMaterials.map(renderMaterialCard)}

              </div>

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
      {/* FILE INFORMATION */}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginBottom: "15px"
        }}
      >
        <FileText size={35} color="#245A81" />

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

      {/* IMAGE PREVIEW */}

      {isImageFile(selectedMaterial.fileType) && (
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
      )}

      {/* PDF VIEWER */}

      {selectedMaterial.fileType === "application/pdf" && (
        <iframe
          src={selectedMaterial.fileUrl}
          title={selectedMaterial.fileName}
          style={{
            width: "100%",
            height: "650px",
            border: "1px solid #D8E0E8",
            borderRadius: "8px",
            background: "#FFFFFF"
          }}
        />
      )}

      {/* FILE ACTIONS */}

      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          marginTop: "15px"
        }}
      >
        {selectedMaterial.fileType === "application/pdf" && (
          <button
            type="button"
            onClick={() => {
              document
                .querySelector(".reading-material-preview-modal")
                ?.scrollTo({
                  top: document.querySelector(".reading-material-preview-modal").scrollHeight,
                  behavior: "smooth"
                });
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 16px",
              borderRadius: "8px",
              border: "none",
              background: "#245A81",
              color: "#FFFFFF",
              fontWeight: 600,
              cursor: "pointer"
            }}
          >
            <BookOpen size={17} />
            View PDF
          </button>
        )}

        <button
          type="button"
          onClick={() => downloadMaterialFile(selectedMaterial)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 16px",
            borderRadius: "8px",
            border: "none",
            background: "#EAF0F7",
            color: "#245A81",
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          <Download size={17} />
          Download File
        </button>
      </div>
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
