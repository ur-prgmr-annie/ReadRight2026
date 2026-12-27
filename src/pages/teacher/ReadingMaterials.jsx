
import { useEffect, useMemo, useRef, useState } from "react";
import { Download } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

import {
  getTeacherMaterials,
  createReadingMaterial
} from "../../firebase/materialService";

import {
  uploadReadingMaterialFile
} from "../../firebase/materialUploadService";

import "./ReadingMaterials.css";

// =====================================
// FILE CONFIGURATION
// =====================================

const MAX_FILE_SIZE = 15 * 1024 * 1024;

const ALLOWED_EXTENSIONS = [
  ".pdf",
  ".doc",
  ".docx",
  ".jpg",
  ".jpeg",
  ".png"
];

const formatFileSize = (bytes) => {
  if (!bytes) return "0 KB";

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

// =====================================
// INITIAL FORM
// =====================================

const initialForm = {
  title: "",
  author: "",
  source: "",
  description: "",
  content: "",
  gradeLevel: "Grade 7",
  difficulty: "beginner",
  genre: "",
  competencies: "",
  estimatedReadingTime: 5,
  imageUrl: ""
};

// =====================================
// FORMAT HELPERS
// =====================================

const formatDate = (date) => {
  if (!date) return "Recently added";

  const parsedDate = date?.toDate
    ? date.toDate()
    : new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently added";
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
};

const capitalize = (value) => {
  if (!value) return "";

  return value.charAt(0).toUpperCase() + value.slice(1);
};

const formatMaterial = (material) => ({
  id: material.id,
  title: material.title || "Untitled Material",
  category: material.genre || "Uncategorized",
  grade: material.gradeLevel || "Not specified",
  level: capitalize(material.difficulty || ""),
  author: material.author || "Teacher",
  date: formatDate(material.createdAt),
  description: material.description || "",
  content: material.content || "",
  status: capitalize(material.status || "draft"),
  source: material.source || "",
  competencies: material.competencies || [],
  estimatedReadingTime: material.estimatedReadingTime || 0,
  imageUrl: material.imageUrl || "",
  fileUrl: material.fileUrl || "",
  filePublicId: material.filePublicId || "",
  fileName: material.fileName || "",
  fileType: material.fileType || "",
  fileSize: material.fileSize || 0,
  resourceType: material.resourceType || "",
  createdBy: material.createdBy
});

// =====================================
// COMPONENT
// =====================================

function ReadingMaterials() {
  const { currentUser, userProfile } = useAuth();

  const fileInputRef = useRef(null);

  const [materials, setMaterials] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [selectedMaterial, setSelectedMaterial] = useState(null);

  // ADD MATERIAL STATES
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState("");

  // FILE STATES
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);

  // =====================================
  // LOAD TEACHER MATERIALS
  // =====================================

  const loadMaterials = async () => {
    if (!currentUser?.uid) {
      setMaterials([]);
      setLoading(false);
      setError("Please log in to view your reading materials.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await getTeacherMaterials(currentUser.uid);

      setMaterials(result.map(formatMaterial));
    } catch (err) {
      console.error("Load reading materials error:", err);
      setError(err.message || "Failed to load reading materials.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMaterials();
  }, [currentUser?.uid]);

  // =====================================
  const downloadMaterialFile = async (material) => {
    try {
      const response = await fetch(material.fileUrl);
      if (!response.ok) throw new Error("Unable to download the file.");
      const blobUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = material.fileName || "reading-material";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch (error) {
      console.error("Download material error:", error);
      window.open(material.fileUrl, "_blank", "noopener,noreferrer");
    }
  };
  // FILTER MATERIALS
  // =====================================

  const filteredMaterials = useMemo(() => {
    return materials.filter((material) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        material.title.toLowerCase().includes(searchValue) ||
        material.description.toLowerCase().includes(searchValue) ||
        material.category.toLowerCase().includes(searchValue);

      const matchesGrade =
        gradeFilter === "All Grades" ||
        material.grade === gradeFilter;

      const matchesCategory =
        categoryFilter === "All Categories" ||
        material.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All Status" ||
        material.status === statusFilter;

      return (
        matchesSearch &&
        matchesGrade &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [
    materials,
    search,
    gradeFilter,
    categoryFilter,
    statusFilter
  ]);

  // =====================================
  // STATISTICS
  // =====================================

  const publishedCount = materials.filter(
    (material) => material.status === "Published"
  ).length;

  const draftCount = materials.filter(
    (material) => material.status === "Draft"
  ).length;

  const gradeLevelCount = new Set(
    materials
      .map((material) => material.grade)
      .filter((grade) => grade !== "Not specified")
  ).size;

  // =====================================
  // TEACHER NAME
  // =====================================

  const teacherName = [
    userProfile?.firstName,
    userProfile?.lastName
  ]
    .filter(Boolean)
    .join(" ") || currentUser?.displayName || "Teacher";

  // =====================================
  // FORM HANDLERS
  // =====================================

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const openAddModal = () => {
    setFormData({
      ...initialForm,
      author: teacherName
    });

    setSelectedFile(null);
    setUploadedFile(null);
    setFormError("");
    setShowAddModal(true);
  };

  const closeAddModal = () => {
    if (saving || uploading) return;

    setShowAddModal(false);
    setFormData(initialForm);
    setSelectedFile(null);
    setUploadedFile(null);
    setFormError("");
  };

  // =====================================
  // SELECT FILE
  // =====================================

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setFormError("");
    setUploadedFile(null);

    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      setSelectedFile(null);
      e.target.value = "";

      setFormError(
        "Unsupported file. Please select PDF, DOC, DOCX, JPG, JPEG, or PNG."
      );

      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setSelectedFile(null);
      e.target.value = "";

      setFormError("File size must not exceed 15 MB.");

      return;
    }

    setSelectedFile(file);
  };

  const removeSelectedFile = () => {
    if (saving || uploading) return;

    setSelectedFile(null);
    setUploadedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // =====================================
  // CREATE READING MATERIAL
  // =====================================

  const handleCreateMaterial = async (status) => {
    if (!currentUser?.uid) {
      setFormError("Your session has expired. Please log in again.");
      return;
    }

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.content.trim() ||
      !formData.genre.trim()
    ) {
      setFormError(
        "Please complete the title, description, reading passage, and genre."
      );
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      let cloudinaryFile = uploadedFile;

      // UPLOAD FILE TO CLOUDINARY FIRST

      if (selectedFile && !cloudinaryFile) {
        setUploading(true);

        cloudinaryFile = await uploadReadingMaterialFile(
          selectedFile
        );

        setUploadedFile(cloudinaryFile);
        setUploading(false);
      }

      const materialData = {
        title: formData.title.trim(),
        author: formData.author.trim() || teacherName,
        source: formData.source.trim(),
        description: formData.description.trim(),
        content: formData.content.trim(),

        gradeLevel: formData.gradeLevel,
        difficulty: formData.difficulty,
        genre: formData.genre.trim(),

        competencies: formData.competencies
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),

        estimatedReadingTime:
          Number(formData.estimatedReadingTime) || 0,

        imageUrl: formData.imageUrl.trim(),

        // CLOUDINARY FILE DATA

        fileUrl: cloudinaryFile?.fileUrl || "",
        filePublicId: cloudinaryFile?.filePublicId || "",
        fileName: cloudinaryFile?.fileName || "",
        fileType: cloudinaryFile?.fileType || "",
        fileSize: Number(cloudinaryFile?.fileSize) || 0,
        resourceType: cloudinaryFile?.resourceType || "",

        status
      };

      await createReadingMaterial(
        currentUser.uid,
        materialData
      );

      await loadMaterials();

      setShowAddModal(false);
      setFormData(initialForm);
      setSelectedFile(null);
      setUploadedFile(null);
      setFormError("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    } catch (err) {
      console.error("Create reading material error:", err);

      setFormError(
        err.message || "Failed to save reading material."
      );
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="reading-materials-page">

      {/* PAGE HEADER */}

      <div className="reading-materials-header">
        <div>
          <span className="reading-materials-label">
            TEACHER PORTAL
          </span>

          <h1>Reading Materials</h1>

          <p>
            Create, organize, and manage reading resources for your students.
          </p>
        </div>

        <button
          className="reading-material-primary-btn"
          onClick={openAddModal}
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
            <h2>{gradeLevelCount}</h2>
            <span>Grades 7 to 10</span>
          </div>
        </div>

      </div>

      {/* MATERIALS LIST */}

      <div className="reading-material-list-card">

        <div className="reading-material-list-heading">
          <div>
            <h2>Learning Resources</h2>
            <p>
              Browse and manage your uploaded reading materials.
            </p>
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

            {Array.from(
              new Set(
                materials
                  .map((material) => material.category)
                  .filter((category) => category !== "Uncategorized")
              )
            ).sort().map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Status</option>
            <option>Published</option>
            <option>Draft</option>
            <option>Archived</option>
          </select>

        </div>

        {/* MATERIAL CARDS */}

        <div className="reading-material-grid">

          {loading ? (

            <div className="reading-material-empty">
              <h3>Loading reading materials...</h3>
              <p>Please wait while we retrieve your materials.</p>
            </div>

          ) : error ? (

            <div className="reading-material-empty">
              <span>!</span>
              <h3>Unable to load materials</h3>
              <p>{error}</p>

              <button
                className="reading-material-view-btn"
                onClick={loadMaterials}
              >
                Try Again
              </button>
            </div>

          ) : filteredMaterials.length > 0 ? (

            filteredMaterials.map((material) => (

              <div
                className="reading-material-card"
                key={material.id}
              >

                <div className="reading-material-card-top">
                  <div className="reading-material-book-icon">▤</div>

                  <span
                    className={`reading-material-status ${material.status.toLowerCase()}`}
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

                  {material.fileName && (
                    <div
                      style={{
                        marginTop: "12px",
                        fontSize: "12px",
                        color: "#245A81"
                      }}
                    >
                      <span>📎 {material.fileName}</span>
                    </div>
                  )}

                </div>

                <div className="reading-material-card-footer">

                  <div className="reading-material-author">
                    <div className="reading-material-author-avatar">
                      {teacherName
                        .split(" ")
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join("")
                        .toUpperCase()}
                    </div>

                    <div>
                      <strong>{material.author || teacherName}</strong>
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

              <h3>
                {materials.length === 0
                  ? "No reading materials yet"
                  : "No materials found"}
              </h3>

              <p>
                {materials.length === 0
                  ? "Your reading materials will appear here once you create them."
                  : "Try changing your search or filter selections."}
              </p>
            </div>

          )}

        </div>

      </div>

      {/* ADD MATERIAL MODAL */}

      {showAddModal && (

        <div
          className="reading-material-modal-overlay"
          onClick={closeAddModal}
        >

          <div
            className="reading-material-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="reading-material-modal-header">
              <div>
                <span>TEACHER PORTAL</span>
                <h2>Add Reading Material</h2>
              </div>

              <button
                onClick={closeAddModal}
                disabled={saving || uploading}
              >
                ×
              </button>
            </div>

            <div className="reading-material-preview-content">

              {formError && (
                <div
                  role="alert"
                  style={{
                    padding: "12px",
                    marginBottom: "16px",
                    borderRadius: "8px",
                    background: "#FDECEC",
                    color: "#B42318"
                  }}
                >
                  {formError}
                </div>
              )}

              <form
                onSubmit={(e) => e.preventDefault()}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px"
                }}
              >

                <div>
                  <label>Material Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleFormChange}
                    placeholder="Enter material title"
                    required
                    style={{
                      width: "100%",
                      padding: "11px",
                      marginTop: "6px"
                    }}
                  />
                </div>

                <div>
                  <label>Author</label>
                  <input
                    type="text"
                    name="author"
                    value={formData.author}
                    onChange={handleFormChange}
                    placeholder="Enter author name"
                    style={{
                      width: "100%",
                      padding: "11px",
                      marginTop: "6px"
                    }}
                  />
                </div>

                <div>
                  <label>Source</label>
                  <input
                    type="text"
                    name="source"
                    value={formData.source}
                    onChange={handleFormChange}
                    placeholder="Book, website, or reference"
                    style={{
                      width: "100%",
                      padding: "11px",
                      marginTop: "6px"
                    }}
                  />
                </div>

                <div>
                  <label>Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleFormChange}
                    placeholder="Write a short description of the material"
                    rows="3"
                    required
                    style={{
                      width: "100%",
                      padding: "11px",
                      marginTop: "6px"
                    }}
                  />
                </div>

                <div>
                  <label>Reading Passage *</label>
                  <textarea
                    name="content"
                    value={formData.content}
                    onChange={handleFormChange}
                    placeholder="Enter the complete reading passage here..."
                    rows="10"
                    required
                    style={{
                      width: "100%",
                      padding: "11px",
                      marginTop: "6px"
                    }}
                  />
                </div>

                {/* CLOUDINARY FILE UPLOAD */}

                <div
                  style={{
                    padding: "16px",
                    border: "1px dashed #B8C8D8",
                    borderRadius: "10px",
                    background: "#F8FAFC"
                  }}
                >
                  <label
                    style={{
                      display: "block",
                      fontWeight: 600,
                      marginBottom: "8px"
                    }}
                  >
                    Upload Reading Material File
                  </label>

                  <p
                    style={{
                      fontSize: "13px",
                      color: "#64748B",
                      marginBottom: "12px"
                    }}
                  >
                    Supported formats: PDF, DOC, DOCX, JPG, JPEG, PNG.
                    Maximum file size: 15 MB.
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    disabled={saving || uploading}
                    style={{
                      width: "100%",
                      padding: "10px",
                      background: "#FFFFFF",
                      border: "1px solid #D8E0E8",
                      borderRadius: "7px"
                    }}
                  />

                  {selectedFile && (
                    <div
                      style={{
                        marginTop: "12px",
                        padding: "12px",
                        borderRadius: "8px",
                        background: "#FFFFFF",
                        border: "1px solid #D8E0E8"
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "10px"
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <strong
                            style={{
                              display: "block",
                              overflowWrap: "anywhere",
                              fontSize: "13px"
                            }}
                          >
                            {selectedFile.name}
                          </strong>

                          <small style={{ color: "#64748B" }}>
                            {formatFileSize(selectedFile.size)}
                          </small>
                        </div>

                        <button
                          type="button"
                          onClick={removeSelectedFile}
                          disabled={saving || uploading}
                          style={{
                            border: "none",
                            background: "transparent",
                            color: "#B42318",
                            cursor: "pointer",
                            fontWeight: 600
                          }}
                        >
                          Remove
                        </button>
                      </div>

                      {uploadedFile && (
                        <p
                          style={{
                            color: "#16804A",
                            fontSize: "12px",
                            marginTop: "8px"
                          }}
                        >
                          File uploaded successfully.
                        </p>
                      )}
                    </div>
                  )}

                  {uploading && (
                    <p
                      style={{
                        marginTop: "12px",
                        color: "#245A81",
                        fontSize: "13px"
                      }}
                    >
                      Uploading your file to Cloudinary...
                    </p>
                  )}

                  {uploadedFile && (
                    <p
                      style={{
                        color: "#16804A",
                        fontSize: "13px",
                        marginTop: "8px"
                      }}
                    >
                      Cloudinary upload complete.
                    </p>
                  )}
                </div>

                <div>
                  <label>Grade Level *</label>
                  <select
                    name="gradeLevel"
                    value={formData.gradeLevel}
                    onChange={handleFormChange}
                    style={{
                      width: "100%",
                      padding: "11px",
                      marginTop: "6px"
                    }}
                  >
                    <option>Grade 7</option>
                    <option>Grade 8</option>
                    <option>Grade 9</option>
                    <option>Grade 10</option>
                  </select>
                </div>

                <div>
                  <label>Difficulty *</label>
                  <select
                    name="difficulty"
                    value={formData.difficulty}
                    onChange={handleFormChange}
                    style={{
                      width: "100%",
                      padding: "11px",
                      marginTop: "6px"
                    }}
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label>Genre / Category *</label>
                  <input
                    type="text"
                    name="genre"
                    value={formData.genre}
                    onChange={handleFormChange}
                    placeholder="e.g. Fiction, Science, History"
                    required
                    style={{
                      width: "100%",
                      padding: "11px",
                      marginTop: "6px"
                    }}
                  />
                </div>

                <div>
                  <label>Learning Competencies</label>
                  <textarea
                    name="competencies"
                    value={formData.competencies}
                    onChange={handleFormChange}
                    placeholder={"Enter one competency per line:\nIdentify the main idea\nRecognize supporting details"}
                    rows="4"
                    style={{
                      width: "100%",
                      padding: "11px",
                      marginTop: "6px"
                    }}
                  />
                  <small>Enter one competency per line.</small>
                </div>

                <div>
                  <label>Estimated Reading Time (minutes)</label>
                  <input
                    type="number"
                    name="estimatedReadingTime"
                    min="0"
                    value={formData.estimatedReadingTime}
                    onChange={handleFormChange}
                    style={{
                      width: "100%",
                      padding: "11px",
                      marginTop: "6px"
                    }}
                  />
                </div>

                <div>
                  <label>Cover Image URL (optional)</label>
                  <input
                    type="url"
                    name="imageUrl"
                    value={formData.imageUrl}
                    onChange={handleFormChange}
                    placeholder="https://example.com/image.jpg"
                    style={{
                      width: "100%",
                      padding: "11px",
                      marginTop: "6px"
                    }}
                  />
                </div>

              </form>

            </div>

            <div className="reading-material-preview-footer">

              <button
                type="button"
                onClick={closeAddModal}
                disabled={saving || uploading}
              >
                Cancel
              </button>

              <div style={{ display: "flex", gap: "10px" }}>

                <button
                  type="button"
                  onClick={() => handleCreateMaterial("draft")}
                  disabled={saving || uploading}
                >
                  {uploading
                    ? "Uploading..."
                    : saving
                      ? "Saving..."
                      : "Save as Draft"}
                </button>

                <button
                  type="button"
                  onClick={() => handleCreateMaterial("published")}
                  disabled={saving || uploading}
                >
                  {uploading
                    ? "Uploading..."
                    : saving
                      ? "Saving..."
                      : "Publish Material"}
                </button>

              </div>

            </div>

          </div>

        </div>

      )}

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

              <button onClick={() => setSelectedMaterial(null)}>
                ×
              </button>
            </div>

            <div className="reading-material-preview-meta">
              <span>{selectedMaterial.grade}</span>
              <span>{selectedMaterial.category}</span>
              <span>{selectedMaterial.level}</span>

              <span
                className={`reading-material-status ${selectedMaterial.status.toLowerCase()}`}
              >
                {selectedMaterial.status}
              </span>
            </div>

            <div className="reading-material-preview-content">

              <h3>Overview</h3>
              <p>{selectedMaterial.description}</p>

              {selectedMaterial.source && (
                <>
                  <h3>Source</h3>
                  <p>{selectedMaterial.source}</p>
                </>
              )}

              <h3>Reading Passage</h3>
              <p style={{ whiteSpace: "pre-wrap" }}>
                {selectedMaterial.content}
              </p>

              {/* UPLOADED FILE PREVIEW */}

              {selectedMaterial.fileUrl && (
                <>
                  <h3>Uploaded Reading Material</h3>

                  <div
                    style={{
                      padding: "14px",
                      border: "1px solid #D8E0E8",
                      borderRadius: "8px",
                      marginTop: "10px"
                    }}
                  >
                    <p style={{ overflowWrap: "anywhere" }}>
                      {selectedMaterial.fileName}
                    </p>

                    <p style={{ fontSize: "12px", color: "#64748B" }}>
                      {formatFileSize(selectedMaterial.fileSize)}
                    </p>

                    {selectedMaterial.fileType?.startsWith("image/") && (
                      <img src={selectedMaterial.fileUrl} alt={selectedMaterial.fileName || selectedMaterial.title} style={{ display: "block", width: "100%", maxHeight: "520px", objectFit: "contain", marginTop: "14px", borderRadius: "8px" }} />
                    )}

                    {selectedMaterial.fileType === "application/pdf" && (
                      <iframe src={selectedMaterial.fileUrl} title={selectedMaterial.fileName || selectedMaterial.title} style={{ display: "block", width: "100%", height: "min(65vh, 700px)", marginTop: "14px", border: "1px solid #D8E0E8", borderRadius: "8px", background: "#FFFFFF" }} />
                    )}

                    {!selectedMaterial.fileType?.startsWith("image/") && selectedMaterial.fileType !== "application/pdf" && (
                      <a href={selectedMaterial.fileUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: "8px", color: "#245A81", fontWeight: 600 }}>
                        Open file preview
                      </a>
                    )}

                    <button type="button" onClick={() => downloadMaterialFile(selectedMaterial)} style={{ display: "inline-flex", alignItems: "center", gap: "8px", marginTop: "14px", padding: "10px 14px", border: "0", borderRadius: "8px", background: "#245A81", color: "#FFFFFF", fontWeight: 600, cursor: "pointer" }}>
                      <Download size={16} /> Download file
                    </button>
                  </div>
                </>
              )}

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

              {selectedMaterial.estimatedReadingTime > 0 && (
                <p>
                  Estimated reading time:{" "}
                  {selectedMaterial.estimatedReadingTime} minutes
                </p>
              )}

            </div>

            <div className="reading-material-preview-footer">
              <div>
                <span>Created by</span>
                <strong>
                  {selectedMaterial.author || teacherName}
                </strong>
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
