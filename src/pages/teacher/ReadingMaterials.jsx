
import { useState } from "react";
import "./ReadingMaterials.css";

function ReadingMaterials() {
  const [materials] = useState([
    {
      id: 1,
      title: "The Power of Reading",
      category: "Reading Comprehension",
      grade: "Grade 7",
      level: "Beginner",
      author: "Teacher Clara",
      date: "December 2, 2026",
      description:
        "A short informational passage that introduces students to the importance of reading and its benefits in everyday life.",
      content:
        "Reading is an important skill that helps us understand the world. Through reading, we learn new information, discover different ideas, and improve our vocabulary. Reading regularly also helps us become better communicators.",
      status: "Published",
    },
    {
      id: 2,
      title: "The Hidden Treasure",
      category: "Reading Comprehension",
      grade: "Grade 8",
      level: "Intermediate",
      author: "Teacher Clara",
      date: "December 3, 2026",
      description:
        "A short fictional story that encourages students to identify the main idea, characters, and important details.",
      content:
        "One afternoon, Mia discovered an old wooden box beneath a large tree. Curious about what was inside, she carefully opened it. Instead of gold, she found letters written by her grandfather, describing the importance of kindness and family.",
      status: "Published",
    },
    {
      id: 3,
      title: "Understanding Climate Change",
      category: "Informational Text",
      grade: "Grade 9",
      level: "Advanced",
      author: "Teacher Clara",
      date: "December 4, 2026",
      description:
        "An informational reading material about climate change, its possible effects, and environmental responsibility.",
      content:
        "Climate change refers to long-term changes in temperature and weather patterns. Human activities, particularly the burning of fossil fuels, contribute to global warming. Understanding these changes encourages people to make responsible environmental decisions.",
      status: "Published",
    },
    {
      id: 4,
      title: "The Art of Effective Communication",
      category: "Informational Text",
      grade: "Grade 10",
      level: "Advanced",
      author: "Teacher Clara",
      date: "December 5, 2026",
      description:
        "A learning material that explains the importance of clear communication in academic and everyday situations.",
      content:
        "Effective communication involves expressing ideas clearly and listening carefully to others. It requires choosing appropriate words, understanding the audience, and responding respectfully. These skills help build stronger relationships.",
      status: "Published",
    },
    {
      id: 5,
      title: "A Day at the Farm",
      category: "Reading Comprehension",
      grade: "Grade 7",
      level: "Beginner",
      author: "Teacher Clara",
      date: "December 6, 2026",
      description:
        "A simple narrative passage designed to help students practice sequencing events and identifying details.",
      content:
        "Every Saturday, Carlo visits his grandparents' farm. He helps feed the chickens, water the plants, and collect vegetables. He enjoys spending time on the farm because he learns something new every visit.",
      status: "Draft",
    },
    {
      id: 6,
      title: "Writing a Strong Summary",
      category: "Summarization",
      grade: "Grade 8",
      level: "Intermediate",
      author: "Teacher Clara",
      date: "December 7, 2026",
      description:
        "A guide that introduces students to identifying key information and writing concise summaries.",
      content:
        "A summary presents the most important ideas from a text using fewer words. To write an effective summary, identify the main idea, select important supporting details, and express them in your own words.",
      status: "Published",
    },
  ]);

  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [selectedMaterial, setSelectedMaterial] = useState(null);

  const filteredMaterials = materials.filter((material) => {
    const matchesSearch =
      material.title.toLowerCase().includes(search.toLowerCase()) ||
      material.description.toLowerCase().includes(search.toLowerCase());

    const matchesGrade =
      gradeFilter === "All Grades" || material.grade === gradeFilter;

    const matchesCategory =
      categoryFilter === "All Categories" ||
      material.category === categoryFilter;

    const matchesStatus =
      statusFilter === "All Status" || material.status === statusFilter;

    return (
      matchesSearch &&
      matchesGrade &&
      matchesCategory &&
      matchesStatus
    );
  });

  const publishedCount = materials.filter(
    (material) => material.status === "Published"
  ).length;

  const draftCount = materials.filter(
    (material) => material.status === "Draft"
  ).length;

  return (
    <div className="reading-materials-page">
      <div className="reading-materials-header">
        <div>
          <span className="reading-materials-label">TEACHER PORTAL</span>
          <h1>Reading Materials</h1>
          <p>
            Create, organize, and manage reading resources for your students.
          </p>
        </div>

        <button
          className="reading-material-primary-btn"
          onClick={() => alert("Add Reading Material feature will be available soon.")}
        >
          <span>+</span> Add Material
        </button>
      </div>

      {/* STATISTICS */}
      <div className="reading-material-stats">
        <div className="reading-material-stat-card">
          <div className="reading-material-stat-icon blue">▤</div>
          <div>
            <p>Total Materials</p>
            <h2>{materials.length}</h2>
            <span>All reading resources</span>
          </div>
        </div>

        <div className="reading-material-stat-card">
          <div className="reading-material-stat-icon teal">✓</div>
          <div>
            <p>Published</p>
            <h2>{publishedCount}</h2>
            <span>Available to students</span>
          </div>
        </div>

        <div className="reading-material-stat-card">
          <div className="reading-material-stat-icon orange">◷</div>
          <div>
            <p>Drafts</p>
            <h2>{draftCount}</h2>
            <span>Not yet published</span>
          </div>
        </div>

        <div className="reading-material-stat-card">
          <div className="reading-material-stat-icon purple">▣</div>
          <div>
            <p>Grade Levels</p>
            <h2>4</h2>
            <span>Grades 7 to 10</span>
          </div>
        </div>
      </div>

      {/* MATERIALS LIST */}
      <div className="reading-material-list-card">
        <div className="reading-material-list-heading">
          <div>
            <h2>Learning Resources</h2>
            <p>Browse and manage your uploaded reading materials.</p>
          </div>

          <span className="reading-material-count">
            {filteredMaterials.length} materials
          </span>
        </div>

        {/* FILTERS */}
        <div className="reading-material-filters">
          <div className="reading-material-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search reading materials..."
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
            <option>Reading Comprehension</option>
            <option>Informational Text</option>
            <option>Summarization</option>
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

        {/* MATERIAL CARDS */}
        <div className="reading-material-grid">
          {filteredMaterials.length > 0 ? (
            filteredMaterials.map((material) => (
              <div className="reading-material-card" key={material.id}>
                <div className="reading-material-card-top">
                  <div className="reading-material-book-icon">▤</div>
                  <span
                    className={`reading-material-status ${
                      material.status === "Published" ? "published" : "draft"
                    }`}
                  >
                    {material.status}
                  </span>
                </div>

                <div className="reading-material-card-content">
                  <span className="reading-material-category">
                    {material.category}
                  </span>

                  <h3>{material.title}</h3>

                  <p className="reading-material-description">
                    {material.description}
                  </p>

                  <div className="reading-material-tags">
                    <span>{material.grade}</span>
                    <span>{material.level}</span>
                  </div>
                </div>

                <div className="reading-material-card-footer">
                  <div className="reading-material-author">
                    <div className="reading-material-author-avatar">TC</div>
                    <div>
                      <strong>{material.author}</strong>
                      <span>{material.date}</span>
                    </div>
                  </div>

                  <button
                    className="reading-material-view-btn"
                    onClick={() => setSelectedMaterial(material)}
                  >
                    View <span>→</span>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="reading-material-empty">
              <span>▤</span>
              <h3>No materials found</h3>
              <p>Try changing your search or filter selections.</p>
            </div>
          )}
        </div>
      </div>

      {/* MATERIAL PREVIEW MODAL */}
      {selectedMaterial && (
        <div
          className="reading-material-modal-overlay"
          onClick={() => setSelectedMaterial(null)}
        >
          <div
            className="reading-material-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="reading-material-modal-header">
              <div>
                <span>READING MATERIAL PREVIEW</span>
                <h2>{selectedMaterial.title}</h2>
              </div>

              <button onClick={() => setSelectedMaterial(null)}>×</button>
            </div>

            <div className="reading-material-preview-meta">
              <span>{selectedMaterial.grade}</span>
              <span>{selectedMaterial.category}</span>
              <span>{selectedMaterial.level}</span>
              <span
                className={`reading-material-status ${
                  selectedMaterial.status === "Published"
                    ? "published"
                    : "draft"
                }`}
              >
                {selectedMaterial.status}
              </span>
            </div>

            <div className="reading-material-preview-content">
              <h3>Overview</h3>
              <p>{selectedMaterial.description}</p>

              <h3>Reading Passage</h3>
              <p>{selectedMaterial.content}</p>
            </div>

            <div className="reading-material-preview-footer">
              <div>
                <span>Created by</span>
                <strong>{selectedMaterial.author}</strong>
              </div>

              <button onClick={() => setSelectedMaterial(null)}>
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReadingMaterials;
