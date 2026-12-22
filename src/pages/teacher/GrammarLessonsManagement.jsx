
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getTeacherGrammarLessons,
  createGrammarLesson,
  updateGrammarLesson,
  publishGrammarLesson,
  archiveGrammarLesson,
  deleteGrammarLesson,
} from "../../firebase/grammarLessonService";
import "./GrammarLessonsManagement.css";

const INITIAL_FORM = {
  title: "",
  category: "",
  gradeLevel: "",
  difficulty: "beginner",
  duration: "30",
  description: "",
  content: "",
};

function formatDate(timestamp) {
  if (!timestamp) return "Not available";

  const date =
    typeof timestamp.toDate === "function"
      ? timestamp.toDate()
      : new Date(timestamp);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatStatus(status) {
  if (!status) return "Draft";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function GrammarLessonsManagement() {
  const { currentUser } = useAuth();

  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All Grades");
  const [categoryFilter, setCategoryFilter] = useState("All Categories");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [selectedLesson, setSelectedLesson] = useState(null);
  const [editingLesson, setEditingLesson] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState("");

  // =====================================
  // LOAD TEACHER LESSONS
  // =====================================

  const loadLessons = async () => {
    if (!currentUser?.uid) {
      setLessons([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await getTeacherGrammarLessons(currentUser.uid);

      const formattedLessons = result.map((lesson) => ({
        ...lesson,
        grade: lesson.gradeLevel,
        level: lesson.difficulty
          ? lesson.difficulty.charAt(0).toUpperCase() +
            lesson.difficulty.slice(1)
          : "Beginner",
        duration: `${lesson.duration} minutes`,
        date: formatDate(lesson.createdAt),
        status: formatStatus(lesson.status),
      }));

      setLessons(formattedLessons);
    } catch (err) {
      console.error("Load grammar lessons error:", err);
      setError(err.message || "Unable to load grammar lessons.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLessons();
  }, [currentUser?.uid]);

  // =====================================
  // CATEGORY OPTIONS
  // =====================================

  const categories = useMemo(() => {
    return [
      ...new Set(
        lessons.map((lesson) => lesson.category).filter(Boolean)
      ),
    ].sort();
  }, [lessons]);

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredLessons = lessons.filter((lesson) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      lesson.title?.toLowerCase().includes(searchValue) ||
      lesson.description?.toLowerCase().includes(searchValue) ||
      lesson.id?.toLowerCase().includes(searchValue);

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

  // =====================================
  // STATISTICS
  // =====================================

  const publishedCount = lessons.filter(
    (lesson) => lesson.status === "Published"
  ).length;

  const draftCount = lessons.filter(
    (lesson) => lesson.status === "Draft"
  ).length;

  const archivedCount = lessons.filter(
    (lesson) => lesson.status === "Archived"
  ).length;

  // =====================================
  // FORM HANDLERS
  // =====================================

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openCreateModal = () => {
    setEditingLesson(null);
    setFormData(INITIAL_FORM);
    setFormError("");
    setSuccess("");
    setShowCreateModal(true);
  };

  const openEditModal = (lesson) => {
    setEditingLesson(lesson);
    setFormError("");
    setSuccess("");

    setFormData({
      title: lesson.title || "",
      category: lesson.category || "",
      gradeLevel: lesson.gradeLevel || "",
      difficulty: lesson.difficulty || "beginner",
      duration: String(
        Number.parseInt(lesson.duration, 10) || 30
      ),
      description: lesson.description || "",
      content: lesson.content || "",
    });

    setSelectedLesson(null);
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    if (saving) return;

    setShowCreateModal(false);
    setEditingLesson(null);
    setFormData(INITIAL_FORM);
    setFormError("");
  };

  // =====================================
  // CREATE / UPDATE LESSON
  // =====================================

  const handleSaveLesson = async (status = "published") => {
    setFormError("");
    setSuccess("");

    if (!currentUser?.uid) {
      setFormError("Your session has expired. Please log in again.");
      return;
    }

    if (
      !formData.title.trim() ||
      !formData.category.trim() ||
      !formData.gradeLevel ||
      !formData.description.trim() ||
      !formData.content.trim()
    ) {
      setFormError("Please complete all required fields.");
      return;
    }

    if (
      !Number.isFinite(Number(formData.duration)) ||
      Number(formData.duration) <= 0
    ) {
      setFormError("Please enter a valid lesson duration.");
      return;
    }

    const lessonData = {
      ...formData,
      duration: Number(formData.duration),
    };

    try {
      setSaving(true);

      if (editingLesson) {
        await updateGrammarLesson(
          currentUser.uid,
          editingLesson.id,
          lessonData
        );

        setSuccess("Grammar lesson updated successfully!");
      } else {
        await createGrammarLesson(currentUser.uid, {
          ...lessonData,
          status,
        });

        setSuccess(
          status === "published"
            ? "Grammar lesson published successfully!"
            : "Grammar lesson saved as draft successfully!"
        );
      }

      setShowCreateModal(false);
      setEditingLesson(null);
      setFormData(INITIAL_FORM);

      await loadLessons();
    } catch (err) {
      console.error("Save grammar lesson error:", err);

      setFormError(
        err.message || "Unable to save grammar lesson. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // PUBLISH LESSON
  // =====================================

  const handlePublishLesson = async (lesson) => {
    if (!currentUser?.uid) return;

    if (!window.confirm(`Publish "${lesson.title}"?`)) return;

    try {
      setActionLoading(lesson.id);
      setError("");
      setSuccess("");

      await publishGrammarLesson(currentUser.uid, lesson.id);

      setSuccess("Grammar lesson published successfully!");
      await loadLessons();
    } catch (err) {
      console.error("Publish lesson error:", err);
      setError(err.message || "Unable to publish lesson.");
    } finally {
      setActionLoading("");
    }
  };

  // =====================================
  // ARCHIVE LESSON
  // =====================================

  const handleArchiveLesson = async (lesson) => {
    if (!currentUser?.uid) return;

    if (!window.confirm(`Archive "${lesson.title}"?`)) return;

    try {
      setActionLoading(lesson.id);
      setError("");
      setSuccess("");

      await archiveGrammarLesson(currentUser.uid, lesson.id);

      setSuccess("Grammar lesson archived successfully!");
      setSelectedLesson(null);

      await loadLessons();
    } catch (err) {
      console.error("Archive lesson error:", err);
      setError(err.message || "Unable to archive lesson.");
    } finally {
      setActionLoading("");
    }
  };

  // =====================================
  // DELETE LESSON
  // =====================================

  const handleDeleteLesson = async (lesson) => {
    if (!currentUser?.uid) return;

    if (
      !window.confirm(
        `Are you sure you want to permanently delete "${lesson.title}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setActionLoading(lesson.id);
      setError("");
      setSuccess("");

      await deleteGrammarLesson(currentUser.uid, lesson.id);

      setSuccess("Grammar lesson deleted successfully!");
      setSelectedLesson(null);

      await loadLessons();
    } catch (err) {
      console.error("Delete lesson error:", err);
      setError(err.message || "Unable to delete lesson.");
    } finally {
      setActionLoading("");
    }
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="grammar-management-page">
      {/* PAGE HEADER */}
      <div className="grammar-management-header">
        <div>
          <span className="grammar-management-label">
            TEACHER PORTAL
          </span>

          <h1>Grammar Lessons</h1>

          <p>
            Create, organize, and manage grammar lessons for Grades 7–10.
          </p>
        </div>

        <button
          className="grammar-primary-btn"
          onClick={openCreateModal}
        >
          <span>+</span> Create Lesson
        </button>
      </div>

      {success && (
        <div className="grammar-success-message" role="status">
          {success}
        </div>
      )}

      {error && !loading && (
        <div className="grammar-form-error" role="alert">
          {error}
        </div>
      )}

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
            <p>Archived</p>
            <h2>{archivedCount}</h2>
            <span>Archived lessons</span>
          </div>
        </div>
      </div>

      {/* LESSON LIBRARY */}
      <div className="grammar-list-card">
        <div className="grammar-list-heading">
          <div>
            <h2>Grammar Lesson Library</h2>
            <p>
              Manage and preview your grammar learning resources.
            </p>
          </div>

          <span className="grammar-result-count">
            {filteredLessons.length} lessons
          </span>
        </div>

        {/* FILTERS */}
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

            {categories.map((category) => (
              <option key={category}>{category}</option>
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

        {/* TABLE */}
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
              {loading ? (
                <tr>
                  <td colSpan="6" className="grammar-empty-state">
                    Loading grammar lessons...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan="6" className="grammar-empty-state">
                    {error}
                    <br />

                    <button
                      className="grammar-view-btn"
                      onClick={loadLessons}
                    >
                      Try Again
                    </button>
                  </td>
                </tr>
              ) : filteredLessons.length > 0 ? (
                filteredLessons.map((lesson) => (
                  <tr key={lesson.id}>
                    <td>
                      <div className="grammar-lesson-cell">
                        <div className="grammar-lesson-icon">
                          Aa
                        </div>

                        <div>
                          <strong>{lesson.title}</strong>

                          <span>
                            {lesson.id} · {lesson.level}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>{lesson.grade}</td>
                    <td>{lesson.category}</td>
                    <td>{lesson.duration}</td>

                    <td>
                      <span
                        className={`grammar-status ${lesson.status.toLowerCase()}`}
                      >
                        {lesson.status}
                      </span>
                    </td>

                    <td>
                      <div className="grammar-action-buttons">
                        <button
                          className="grammar-view-btn"
                          onClick={() => setSelectedLesson(lesson)}
                        >
                          View
                        </button>

                        <button
                          className="grammar-view-btn"
                          onClick={() => openEditModal(lesson)}
                        >
                          Edit
                        </button>

                        {lesson.status !== "Published" && (
                          <button
                            className="grammar-view-btn"
                            disabled={actionLoading === lesson.id}
                            onClick={() => handlePublishLesson(lesson)}
                          >
                            Publish
                          </button>
                        )}

                        {lesson.status !== "Archived" && (
                          <button
                            className="grammar-view-btn"
                            disabled={actionLoading === lesson.id}
                            onClick={() => handleArchiveLesson(lesson)}
                          >
                            Archive
                          </button>
                        )}

                        <button
                          className="grammar-view-btn"
                          disabled={actionLoading === lesson.id}
                          onClick={() => handleDeleteLesson(lesson)}
                        >
                          {actionLoading === lesson.id
                            ? "Processing..."
                            : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="grammar-empty-state">
                    {lessons.length === 0
                      ? "You haven't created any grammar lessons yet."
                      : "No grammar lessons found. Try changing your filters."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE / EDIT LESSON MODAL */}
      {showCreateModal && (
        <div
          className="grammar-modal-overlay"
          onClick={closeCreateModal}
        >
          <div
            className="grammar-preview-modal grammar-create-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grammar-modal-header">
              <div>
                <span>TEACHER PORTAL</span>

                <h2>
                  {editingLesson
                    ? "Edit Grammar Lesson"
                    : "Create Grammar Lesson"}
                </h2>
              </div>

              <button
                onClick={closeCreateModal}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveLesson("published");
              }}
            >
              <div className="grammar-create-form">
                {formError && (
                  <div className="grammar-form-error" role="alert">
                    {formError}
                  </div>
                )}

                <div className="grammar-form-group">
                  <label htmlFor="grammar-title">
                    Lesson Title *
                  </label>

                  <input
                    id="grammar-title"
                    name="title"
                    type="text"
                    placeholder="Enter lesson title"
                    value={formData.title}
                    onChange={handleFormChange}
                    maxLength={120}
                    required
                  />
                </div>

                <div className="grammar-form-row">
                  <div className="grammar-form-group">
                    <label htmlFor="grammar-category">
                      Category *
                    </label>

                    <input
                      id="grammar-category"
                      name="category"
                      type="text"
                      placeholder="e.g. Sentence Structure"
                      value={formData.category}
                      onChange={handleFormChange}
                      maxLength={80}
                      required
                    />
                  </div>

                  <div className="grammar-form-group">
                    <label htmlFor="grammar-grade">
                      Grade Level *
                    </label>

                    <select
                      id="grammar-grade"
                      name="gradeLevel"
                      value={formData.gradeLevel}
                      onChange={handleFormChange}
                      required
                    >
                      <option value="">Select grade</option>
                      <option value="Grade 7">Grade 7</option>
                      <option value="Grade 8">Grade 8</option>
                      <option value="Grade 9">Grade 9</option>
                      <option value="Grade 10">Grade 10</option>
                    </select>
                  </div>
                </div>

                <div className="grammar-form-row">
                  <div className="grammar-form-group">
                    <label htmlFor="grammar-difficulty">
                      Difficulty Level *
                    </label>

                    <select
                      id="grammar-difficulty"
                      name="difficulty"
                      value={formData.difficulty}
                      onChange={handleFormChange}
                      required
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                  <div className="grammar-form-group">
                    <label htmlFor="grammar-duration">
                      Duration (minutes) *
                    </label>

                    <input
                      id="grammar-duration"
                      name="duration"
                      type="number"
                      min="1"
                      max="600"
                      value={formData.duration}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="grammar-form-group">
                  <label htmlFor="grammar-description">
                    Lesson Description *
                  </label>

                  <textarea
                    id="grammar-description"
                    name="description"
                    placeholder="Provide a short overview of this lesson..."
                    value={formData.description}
                    onChange={handleFormChange}
                    rows={3}
                    maxLength={500}
                    required
                  />
                </div>

                <div className="grammar-form-group">
                  <label htmlFor="grammar-content">
                    Lesson Content *
                  </label>

                  <textarea
                    id="grammar-content"
                    name="content"
                    placeholder="Write the complete grammar lesson here..."
                    value={formData.content}
                    onChange={handleFormChange}
                    rows={7}
                    required
                  />
                </div>
              </div>

              <div className="grammar-modal-footer grammar-create-footer">
                <span className="grammar-required-note">
                  * Required fields
                </span>

                <div>
                  {!editingLesson && (
                    <button
                      type="button"
                      onClick={() => handleSaveLesson("draft")}
                      disabled={saving}
                      className="grammar-save-draft-btn"
                    >
                      {saving ? "Saving..." : "Save as Draft"}
                    </button>
                  )}

                  <button type="submit" disabled={saving}>
                    {saving
                      ? "Saving..."
                      : editingLesson
                        ? "Save Changes"
                        : "Publish Lesson"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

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

              <button onClick={() => setSelectedLesson(null)}>
                ×
              </button>
            </div>

            <div className="grammar-preview-meta">
              <span>{selectedLesson.id}</span>
              <span>{selectedLesson.grade}</span>
              <span>{selectedLesson.category}</span>
              <span>{selectedLesson.level}</span>
              <span>{selectedLesson.duration}</span>

              <span
                className={`grammar-status ${selectedLesson.status.toLowerCase()}`}
              >
                {selectedLesson.status}
              </span>
            </div>

            <div className="grammar-preview-content">
              <h3>Lesson Overview</h3>
              <p>{selectedLesson.description}</p>

              <h3>Lesson Content</h3>
              <p style={{ whiteSpace: "pre-wrap" }}>
                {selectedLesson.content}
              </p>
            </div>

            <div className="grammar-modal-footer">
              <div>
                <span>Date Created</span>
                <strong>{selectedLesson.date}</strong>
              </div>

              <div className="grammar-action-buttons">
                <button
                  className="grammar-view-btn"
                  onClick={() => openEditModal(selectedLesson)}
                >
                  Edit Lesson
                </button>

                <button
                  onClick={() => setSelectedLesson(null)}
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GrammarLessonsManagement;
