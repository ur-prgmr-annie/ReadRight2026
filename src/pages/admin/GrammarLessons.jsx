
import { useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  GraduationCap,
  CheckCircle,
  Clock,
  Archive,
  Filter,
  FileText,
} from "lucide-react";
import "./GrammarLessons.css";

const initialLessons = [
  {
    id: "GL-001",
    title: "Parts of Speech",
    topic: "Nouns, Verbs, Adjectives, and Adverbs",
    grade: "Grade 7",
    category: "Basic Grammar",
    author: "English Department",
    duration: "20 minutes",
    status: "Published",
    dateAdded: "2026-11-10",
    description:
      "Introduces the eight parts of speech and explains their functions in sentences.",
  },
  {
    id: "GL-002",
    title: "Subject-Verb Agreement",
    topic: "Agreement between Subjects and Verbs",
    grade: "Grade 8",
    category: "Sentence Structure",
    author: "ReadRight Team",
    duration: "25 minutes",
    status: "Published",
    dateAdded: "2026-11-12",
    description:
      "Teaches students how to use verbs that agree with their subjects.",
  },
  {
    id: "GL-003",
    title: "Types of Sentences",
    topic: "Declarative, Interrogative, Imperative, and Exclamatory",
    grade: "Grade 7",
    category: "Sentence Structure",
    author: "English Department",
    duration: "15 minutes",
    status: "Draft",
    dateAdded: "2026-11-15",
    description:
      "Explains the four types of sentences according to their purpose.",
  },
  {
    id: "GL-004",
    title: "Verb Tenses",
    topic: "Past, Present, and Future Tenses",
    grade: "Grade 9",
    category: "Verb Usage",
    author: "ReadRight Team",
    duration: "30 minutes",
    status: "Published",
    dateAdded: "2026-11-18",
    description:
      "Discusses how verb tenses indicate when an action takes place.",
  },
  {
    id: "GL-005",
    title: "Active and Passive Voice",
    topic: "Voice of Verbs",
    grade: "Grade 10",
    category: "Verb Usage",
    author: "English Department",
    duration: "25 minutes",
    status: "Archived",
    dateAdded: "2026-11-20",
    description:
      "Explains the difference between active and passive voice and how to use each.",
  },
];

const emptyForm = {
  title: "",
  topic: "",
  grade: "Grade 7",
  category: "Basic Grammar",
  author: "",
  duration: "",
  status: "Draft",
  description: "",
};

function GrammarLessons() {
  const [lessons, setLessons] = useState(initialLessons);
  const [searchTerm, setSearchTerm] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modalType, setModalType] = useState("");
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);

  const filteredLessons = useMemo(() => {
    return lessons.filter((lesson) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        lesson.title.toLowerCase().includes(search) ||
        lesson.topic.toLowerCase().includes(search) ||
        lesson.author.toLowerCase().includes(search) ||
        lesson.id.toLowerCase().includes(search);

      const matchesGrade =
        gradeFilter === "All" || lesson.grade === gradeFilter;

      const matchesCategory =
        categoryFilter === "All" ||
        lesson.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" || lesson.status === statusFilter;

      return (
        matchesSearch &&
        matchesGrade &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [lessons, searchTerm, gradeFilter, categoryFilter, statusFilter]);

  const publishedCount = lessons.filter(
    (lesson) => lesson.status === "Published"
  ).length;

  const draftCount = lessons.filter(
    (lesson) => lesson.status === "Draft"
  ).length;

  const archivedCount = lessons.filter(
    (lesson) => lesson.status === "Archived"
  ).length;

  const openAddModal = () => {
    setFormData(emptyForm);
    setSelectedLesson(null);
    setModalType("add");
  };

  const openEditModal = (lesson) => {
    setSelectedLesson(lesson);

    setFormData({
      title: lesson.title,
      topic: lesson.topic,
      grade: lesson.grade,
      category: lesson.category,
      author: lesson.author,
      duration: lesson.duration,
      status: lesson.status,
      description: lesson.description,
    });

    setModalType("edit");
  };

  const openViewModal = (lesson) => {
    setSelectedLesson(lesson);
    setModalType("view");
  };

  const closeModal = () => {
    setModalType("");
    setSelectedLesson(null);
    setFormData(emptyForm);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.topic.trim() ||
      !formData.author.trim() ||
      !formData.duration.trim()
    ) {
      alert("Please complete all required fields.");
      return;
    }

    if (modalType === "add") {
      const newLesson = {
        ...formData,
        id: `GL-${String(Date.now()).slice(-6)}`,
        dateAdded: new Date().toISOString().split("T")[0],
      };

      setLessons((previous) => [newLesson, ...previous]);
      alert("Grammar lesson added successfully.");
    }

    if (modalType === "edit" && selectedLesson) {
      setLessons((previous) =>
        previous.map((lesson) =>
          lesson.id === selectedLesson.id
            ? { ...lesson, ...formData }
            : lesson
        )
      );

      alert("Grammar lesson updated successfully.");
    }

    closeModal();
  };

  const handleDelete = () => {
    setLessons((previous) =>
      previous.filter((lesson) => lesson.id !== deleteId)
    );

    setDeleteId(null);
    alert("Grammar lesson deleted successfully.");
  };

  const getStatusClass = (status) => {
    if (status === "Published") return "published";
    if (status === "Draft") return "draft";
    return "archived";
  };

  return (
    <div className="admin-grammar-page">
      {/* PAGE HEADER */}
      <div className="admin-grammar-header">
        <div>
          <div className="admin-grammar-breadcrumb">
            Administration / Grammar Lessons
          </div>

          <h1>Grammar Lessons</h1>

          <p>
            Manage English grammar lessons and learning topics for students.
          </p>
        </div>

        <button
          className="admin-grammar-add-btn"
          onClick={openAddModal}
        >
          <Plus size={17} />
          Add Grammar Lesson
        </button>
      </div>

      {/* STATISTICS */}
      <div className="admin-grammar-stats">
        <div className="admin-grammar-stat-card">
          <div className="admin-grammar-stat-icon blue">
            <BookOpen size={22} />
          </div>

          <div>
            <span>Total Lessons</span>
            <h3>{lessons.length}</h3>
          </div>
        </div>

        <div className="admin-grammar-stat-card">
          <div className="admin-grammar-stat-icon green">
            <CheckCircle size={22} />
          </div>

          <div>
            <span>Published</span>
            <h3>{publishedCount}</h3>
          </div>
        </div>

        <div className="admin-grammar-stat-card">
          <div className="admin-grammar-stat-icon orange">
            <Clock size={22} />
          </div>

          <div>
            <span>Drafts</span>
            <h3>{draftCount}</h3>
          </div>
        </div>

        <div className="admin-grammar-stat-card">
          <div className="admin-grammar-stat-icon purple">
            <Archive size={22} />
          </div>

          <div>
            <span>Archived</span>
            <h3>{archivedCount}</h3>
          </div>
        </div>
      </div>

      {/* LESSONS TABLE */}
      <div className="admin-grammar-card">
        <div className="admin-grammar-card-header">
          <div>
            <h2>Grammar Learning Resources</h2>
            <p>
              View and manage grammar lessons available in ReadRight.
            </p>
          </div>

          <span className="admin-grammar-count">
            {filteredLessons.length} lessons
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-grammar-toolbar">
          <div className="admin-grammar-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search lesson, topic, author, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="admin-grammar-filter">
            <Filter size={15} />

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Basic Grammar">Basic Grammar</option>
              <option value="Sentence Structure">
                Sentence Structure
              </option>
              <option value="Verb Usage">Verb Usage</option>
              <option value="Punctuation">Punctuation</option>
              <option value="Vocabulary">Vocabulary</option>
            </select>
          </div>

          <select
            className="admin-grammar-select"
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
          >
            <option value="All">All Grades</option>
            <option value="Grade 7">Grade 7</option>
            <option value="Grade 8">Grade 8</option>
            <option value="Grade 9">Grade 9</option>
            <option value="Grade 10">Grade 10</option>
          </select>

          <select
            className="admin-grammar-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
            <option value="Archived">Archived</option>
          </select>
        </div>

        {/* TABLE */}
        <div className="admin-grammar-table-wrapper">
          <table className="admin-grammar-table">
            <thead>
              <tr>
                <th>Grammar Lesson</th>
                <th>Category</th>
                <th>Grade Level</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Date Added</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredLessons.length > 0 ? (
                filteredLessons.map((lesson) => (
                  <tr key={lesson.id}>
                    <td>
                      <div className="admin-grammar-title-cell">
                        <div className="admin-grammar-file-icon">
                          <FileText size={18} />
                        </div>

                        <div>
                          <strong>{lesson.title}</strong>
                          <span>{lesson.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>{lesson.category}</td>
                    <td>{lesson.grade}</td>
                    <td>{lesson.duration}</td>

                    <td>
                      <span
                        className={`admin-grammar-status ${getStatusClass(
                          lesson.status
                        )}`}
                      >
                        {lesson.status}
                      </span>
                    </td>

                    <td>{lesson.dateAdded}</td>

                    <td>
                      <div className="admin-grammar-actions">
                        <button
                          title="View"
                          onClick={() => openViewModal(lesson)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEditModal(lesson)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete"
                          onClick={() => setDeleteId(lesson.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="admin-grammar-empty">
                      <GraduationCap size={32} />
                      <h3>No grammar lessons found</h3>
                      <p>
                        Try changing your search or filter settings.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD AND EDIT MODAL */}
      {(modalType === "add" || modalType === "edit") && (
        <div className="admin-grammar-modal-overlay">
          <div className="admin-grammar-modal">
            <div className="admin-grammar-modal-header">
              <div>
                <h2>
                  {modalType === "add"
                    ? "Add Grammar Lesson"
                    : "Edit Grammar Lesson"}
                </h2>

                <p>Enter the details of the grammar lesson.</p>
              </div>

              <button onClick={closeModal}>
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-grammar-modal-body">
                <div className="admin-grammar-form-group">
                  <label>Lesson Title *</label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter lesson title"
                    required
                  />
                </div>

                <div className="admin-grammar-form-group">
                  <label>Grammar Topic *</label>

                  <input
                    type="text"
                    name="topic"
                    value={formData.topic}
                    onChange={handleInputChange}
                    placeholder="Enter grammar topic"
                    required
                  />
                </div>

                <div className="admin-grammar-form-row">
                  <div className="admin-grammar-form-group">
                    <label>Grade Level *</label>

                    <select
                      name="grade"
                      value={formData.grade}
                      onChange={handleInputChange}
                    >
                      <option value="Grade 7">Grade 7</option>
                      <option value="Grade 8">Grade 8</option>
                      <option value="Grade 9">Grade 9</option>
                      <option value="Grade 10">Grade 10</option>
                    </select>
                  </div>

                  <div className="admin-grammar-form-group">
                    <label>Category *</label>

                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                    >
                      <option value="Basic Grammar">
                        Basic Grammar
                      </option>
                      <option value="Sentence Structure">
                        Sentence Structure
                      </option>
                      <option value="Verb Usage">Verb Usage</option>
                      <option value="Punctuation">Punctuation</option>
                      <option value="Vocabulary">Vocabulary</option>
                    </select>
                  </div>
                </div>

                <div className="admin-grammar-form-row">
                  <div className="admin-grammar-form-group">
                    <label>Author / Contributor *</label>

                    <input
                      type="text"
                      name="author"
                      value={formData.author}
                      onChange={handleInputChange}
                      placeholder="Enter author name"
                      required
                    />
                  </div>

                  <div className="admin-grammar-form-group">
                    <label>Estimated Duration *</label>

                    <input
                      type="text"
                      name="duration"
                      value={formData.duration}
                      onChange={handleInputChange}
                      placeholder="e.g. 20 minutes"
                      required
                    />
                  </div>
                </div>

                <div className="admin-grammar-form-group">
                  <label>Status</label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                    <option value="Archived">Archived</option>
                  </select>
                </div>

                <div className="admin-grammar-form-group">
                  <label>Description</label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Write a short description of this grammar lesson..."
                    rows="4"
                  />
                </div>
              </div>

              <div className="admin-grammar-modal-footer">
                <button
                  type="button"
                  className="admin-grammar-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-grammar-save-btn"
                >
                  {modalType === "add"
                    ? "Add Lesson"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      {modalType === "view" && selectedLesson && (
        <div className="admin-grammar-modal-overlay">
          <div className="admin-grammar-modal admin-grammar-view-modal">
            <div className="admin-grammar-modal-header">
              <div>
                <h2>Grammar Lesson Details</h2>
                <p>View grammar lesson information.</p>
              </div>

              <button onClick={closeModal}>
                <X size={21} />
              </button>
            </div>

            <div className="admin-grammar-modal-body">
              <div className="admin-grammar-view-icon">
                <GraduationCap size={30} />
              </div>

              <h3 className="admin-grammar-view-title">
                {selectedLesson.title}
              </h3>

              <p className="admin-grammar-view-id">
                {selectedLesson.id}
              </p>

              <div className="admin-grammar-details-grid">
                <div>
                  <span>Grammar Topic</span>
                  <strong>{selectedLesson.topic}</strong>
                </div>

                <div>
                  <span>Category</span>
                  <strong>{selectedLesson.category}</strong>
                </div>

                <div>
                  <span>Grade Level</span>
                  <strong>{selectedLesson.grade}</strong>
                </div>

                <div>
                  <span>Author</span>
                  <strong>{selectedLesson.author}</strong>
                </div>

                <div>
                  <span>Duration</span>
                  <strong>{selectedLesson.duration}</strong>
                </div>

                <div>
                  <span>Status</span>
                  <strong>{selectedLesson.status}</strong>
                </div>

                <div>
                  <span>Date Added</span>
                  <strong>{selectedLesson.dateAdded}</strong>
                </div>
              </div>

              <div className="admin-grammar-description">
                <span>Description</span>
                <p>
                  {selectedLesson.description ||
                    "No description provided."}
                </p>
              </div>
            </div>

            <div className="admin-grammar-modal-footer">
              <button
                className="admin-grammar-cancel-btn"
                onClick={closeModal}
              >
                Close
              </button>

              <button
                className="admin-grammar-save-btn"
                onClick={() => openEditModal(selectedLesson)}
              >
                <Pencil size={15} />
                Edit Lesson
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteId && (
        <div className="admin-grammar-modal-overlay">
          <div className="admin-grammar-confirm-modal">
            <div className="admin-grammar-delete-icon">
              <Trash2 size={25} />
            </div>

            <h3>Delete Grammar Lesson?</h3>

            <p>
              Are you sure you want to delete this grammar lesson?
              This action cannot be undone.
            </p>

            <div className="admin-grammar-confirm-actions">
              <button
                className="admin-grammar-cancel-btn"
                onClick={() => setDeleteId(null)}
              >
                Cancel
              </button>

              <button
                className="admin-grammar-delete-btn"
                onClick={handleDelete}
              >
                Delete Lesson
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GrammarLessons;
