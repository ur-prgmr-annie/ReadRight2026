
import { useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  FileText,
  BookMarked,
  CheckCircle,
  Clock,
  Filter,
} from "lucide-react";
import "./ReadingMaterials.css";

const initialMaterials = [
  {
    id: "RM-001",
    title: "The Importance of Reading",
    category: "Informational",
    grade: "Grade 7",
    author: "ReadRight Team",
    readingTime: "5 minutes",
    status: "Published",
    dateAdded: "2026-11-10",
    description:
      "An informational passage about the importance of reading and its benefits to students.",
  },
  {
    id: "RM-002",
    title: "The Legend of Maria Makiling",
    category: "Narrative",
    grade: "Grade 8",
    author: "ReadRight Team",
    readingTime: "8 minutes",
    status: "Published",
    dateAdded: "2026-11-12",
    description:
      "A Philippine folktale that introduces students to local culture and traditional storytelling.",
  },
  {
    id: "RM-003",
    title: "Understanding Climate Change",
    category: "Informational",
    grade: "Grade 9",
    author: "English Department",
    readingTime: "7 minutes",
    status: "Draft",
    dateAdded: "2026-11-15",
    description:
      "A reading material discussing climate change, its causes, and its effects on the environment.",
  },
  {
    id: "RM-004",
    title: "A Day in the Life of a Student",
    category: "Descriptive",
    grade: "Grade 7",
    author: "English Department",
    readingTime: "4 minutes",
    status: "Published",
    dateAdded: "2026-11-18",
    description:
      "A descriptive passage that helps students identify details and understand descriptive language.",
  },
  {
    id: "RM-005",
    title: "The Power of Friendship",
    category: "Narrative",
    grade: "Grade 10",
    author: "ReadRight Team",
    readingTime: "6 minutes",
    status: "Archived",
    dateAdded: "2026-11-20",
    description:
      "A short story about friendship, trust, and understanding.",
  },
];

const emptyForm = {
  title: "",
  category: "Narrative",
  grade: "Grade 7",
  author: "",
  readingTime: "",
  status: "Draft",
  description: "",
};

function ReadingMaterials() {
  const [materials, setMaterials] = useState(initialMaterials);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modalType, setModalType] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);

  const filteredMaterials = useMemo(() => {
    return materials.filter((material) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        material.title.toLowerCase().includes(search) ||
        material.author.toLowerCase().includes(search) ||
        material.id.toLowerCase().includes(search);

      const matchesCategory =
        categoryFilter === "All" ||
        material.category === categoryFilter;

      const matchesGrade =
        gradeFilter === "All" || material.grade === gradeFilter;

      const matchesStatus =
        statusFilter === "All" || material.status === statusFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesGrade &&
        matchesStatus
      );
    });
  }, [materials, searchTerm, categoryFilter, gradeFilter, statusFilter]);

  const publishedCount = materials.filter(
    (item) => item.status === "Published"
  ).length;

  const draftCount = materials.filter(
    (item) => item.status === "Draft"
  ).length;

  const archivedCount = materials.filter(
    (item) => item.status === "Archived"
  ).length;

  const openAddModal = () => {
    setFormData(emptyForm);
    setSelectedMaterial(null);
    setModalType("add");
  };

  const openEditModal = (material) => {
    setSelectedMaterial(material);
    setFormData({
      title: material.title,
      category: material.category,
      grade: material.grade,
      author: material.author,
      readingTime: material.readingTime,
      status: material.status,
      description: material.description,
    });
    setModalType("edit");
  };

  const openViewModal = (material) => {
    setSelectedMaterial(material);
    setModalType("view");
  };

  const closeModal = () => {
    setModalType("");
    setSelectedMaterial(null);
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
      !formData.author.trim() ||
      !formData.readingTime.trim()
    ) {
      alert("Please complete all required fields.");
      return;
    }

    if (modalType === "add") {
      const newMaterial = {
        ...formData,
        id: `RM-${String(Date.now()).slice(-6)}`,
        dateAdded: new Date().toISOString().split("T")[0],
      };

      setMaterials((previous) => [newMaterial, ...previous]);
      alert("Reading material added successfully.");
    }

    if (modalType === "edit" && selectedMaterial) {
      setMaterials((previous) =>
        previous.map((item) =>
          item.id === selectedMaterial.id
            ? { ...item, ...formData }
            : item
        )
      );

      alert("Reading material updated successfully.");
    }

    closeModal();
  };

  const handleDelete = () => {
    setMaterials((previous) =>
      previous.filter((item) => item.id !== deleteId)
    );

    setDeleteId(null);
    alert("Reading material deleted successfully.");
  };

  const getStatusClass = (status) => {
    if (status === "Published") return "published";
    if (status === "Draft") return "draft";
    return "archived";
  };

  return (
    <div className="admin-reading-page">
      {/* PAGE HEADER */}
      <div className="admin-reading-header">
        <div>
          <div className="admin-reading-breadcrumb">
            Administration / Reading Materials
          </div>

          <h1>Reading Materials</h1>
          <p>
            Manage reading passages and learning resources for students.
          </p>
        </div>

        <button
          className="admin-reading-add-btn"
          onClick={openAddModal}
        >
          <Plus size={17} />
          Add Reading Material
        </button>
      </div>

      {/* STATISTICS */}
      <div className="admin-reading-stats">
        <div className="admin-reading-stat-card">
          <div className="admin-reading-stat-icon blue">
            <BookOpen size={22} />
          </div>
          <div>
            <span>Total Materials</span>
            <h3>{materials.length}</h3>
          </div>
        </div>

        <div className="admin-reading-stat-card">
          <div className="admin-reading-stat-icon green">
            <CheckCircle size={22} />
          </div>
          <div>
            <span>Published</span>
            <h3>{publishedCount}</h3>
          </div>
        </div>

        <div className="admin-reading-stat-card">
          <div className="admin-reading-stat-icon orange">
            <Clock size={22} />
          </div>
          <div>
            <span>Drafts</span>
            <h3>{draftCount}</h3>
          </div>
        </div>

        <div className="admin-reading-stat-card">
          <div className="admin-reading-stat-icon purple">
            <BookMarked size={22} />
          </div>
          <div>
            <span>Archived</span>
            <h3>{archivedCount}</h3>
          </div>
        </div>
      </div>

      {/* MATERIALS TABLE */}
      <div className="admin-reading-card">
        <div className="admin-reading-card-header">
          <div>
            <h2>Learning Resources</h2>
            <p>View and manage all reading materials in ReadRight.</p>
          </div>

          <span className="admin-reading-count">
            {filteredMaterials.length} materials
          </span>
        </div>

        {/* FILTERS */}
        <div className="admin-reading-toolbar">
          <div className="admin-reading-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search title, author, or material ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="admin-reading-filter">
            <Filter size={15} />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="All">All Categories</option>
              <option value="Narrative">Narrative</option>
              <option value="Informational">Informational</option>
              <option value="Descriptive">Descriptive</option>
              <option value="Persuasive">Persuasive</option>
              <option value="Expository">Expository</option>
            </select>
          </div>

          <select
            className="admin-reading-select"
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
            className="admin-reading-select"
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
        <div className="admin-reading-table-wrapper">
          <table className="admin-reading-table">
            <thead>
              <tr>
                <th>Reading Material</th>
                <th>Category</th>
                <th>Grade Level</th>
                <th>Reading Time</th>
                <th>Status</th>
                <th>Date Added</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredMaterials.length > 0 ? (
                filteredMaterials.map((material) => (
                  <tr key={material.id}>
                    <td>
                      <div className="admin-reading-title-cell">
                        <div className="admin-reading-file-icon">
                          <FileText size={18} />
                        </div>

                        <div>
                          <strong>{material.title}</strong>
                          <span>{material.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>{material.category}</td>
                    <td>{material.grade}</td>
                    <td>{material.readingTime}</td>

                    <td>
                      <span
                        className={`admin-reading-status ${getStatusClass(
                          material.status
                        )}`}
                      >
                        {material.status}
                      </span>
                    </td>

                    <td>{material.dateAdded}</td>

                    <td>
                      <div className="admin-reading-actions">
                        <button
                          title="View"
                          onClick={() => openViewModal(material)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEditModal(material)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete"
                          onClick={() => setDeleteId(material.id)}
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
                    <div className="admin-reading-empty">
                      <BookOpen size={32} />
                      <h3>No reading materials found</h3>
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
        <div className="admin-reading-modal-overlay">
          <div className="admin-reading-modal">
            <div className="admin-reading-modal-header">
              <div>
                <h2>
                  {modalType === "add"
                    ? "Add Reading Material"
                    : "Edit Reading Material"}
                </h2>
                <p>
                  Enter the details of the reading resource.
                </p>
              </div>

              <button onClick={closeModal}>
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-reading-modal-body">
                <div className="admin-reading-form-group">
                  <label>Material Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter reading material title"
                    required
                  />
                </div>

                <div className="admin-reading-form-row">
                  <div className="admin-reading-form-group">
                    <label>Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                    >
                      <option value="Narrative">Narrative</option>
                      <option value="Informational">Informational</option>
                      <option value="Descriptive">Descriptive</option>
                      <option value="Persuasive">Persuasive</option>
                      <option value="Expository">Expository</option>
                    </select>
                  </div>

                  <div className="admin-reading-form-group">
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
                </div>

                <div className="admin-reading-form-row">
                  <div className="admin-reading-form-group">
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

                  <div className="admin-reading-form-group">
                    <label>Estimated Reading Time *</label>
                    <input
                      type="text"
                      name="readingTime"
                      value={formData.readingTime}
                      onChange={handleInputChange}
                      placeholder="e.g. 5 minutes"
                      required
                    />
                  </div>
                </div>

                <div className="admin-reading-form-group">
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

                <div className="admin-reading-form-group">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Write a short description of the reading material..."
                    rows="4"
                  />
                </div>
              </div>

              <div className="admin-reading-modal-footer">
                <button
                  type="button"
                  className="admin-reading-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-reading-save-btn"
                >
                  {modalType === "add"
                    ? "Add Material"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      {modalType === "view" && selectedMaterial && (
        <div className="admin-reading-modal-overlay">
          <div className="admin-reading-modal admin-reading-view-modal">
            <div className="admin-reading-modal-header">
              <div>
                <h2>Material Details</h2>
                <p>Reading resource information.</p>
              </div>

              <button onClick={closeModal}>
                <X size={21} />
              </button>
            </div>

            <div className="admin-reading-modal-body">
              <div className="admin-reading-view-icon">
                <BookOpen size={30} />
              </div>

              <h3 className="admin-reading-view-title">
                {selectedMaterial.title}
              </h3>

              <p className="admin-reading-view-id">
                {selectedMaterial.id}
              </p>

              <div className="admin-reading-details-grid">
                <div>
                  <span>Category</span>
                  <strong>{selectedMaterial.category}</strong>
                </div>

                <div>
                  <span>Grade Level</span>
                  <strong>{selectedMaterial.grade}</strong>
                </div>

                <div>
                  <span>Author</span>
                  <strong>{selectedMaterial.author}</strong>
                </div>

                <div>
                  <span>Reading Time</span>
                  <strong>{selectedMaterial.readingTime}</strong>
                </div>

                <div>
                  <span>Status</span>
                  <strong>{selectedMaterial.status}</strong>
                </div>

                <div>
                  <span>Date Added</span>
                  <strong>{selectedMaterial.dateAdded}</strong>
                </div>
              </div>

              <div className="admin-reading-description">
                <span>Description</span>
                <p>
                  {selectedMaterial.description ||
                    "No description provided."}
                </p>
              </div>
            </div>

            <div className="admin-reading-modal-footer">
              <button
                className="admin-reading-cancel-btn"
                onClick={closeModal}
              >
                Close
              </button>

              <button
                className="admin-reading-save-btn"
                onClick={() => openEditModal(selectedMaterial)}
              >
                <Pencil size={15} />
                Edit Material
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteId && (
        <div className="admin-reading-modal-overlay">
          <div className="admin-reading-confirm-modal">
            <div className="admin-reading-delete-icon">
              <Trash2 size={25} />
            </div>

            <h3>Delete Reading Material?</h3>

            <p>
              Are you sure you want to delete this reading material?
              This action cannot be undone.
            </p>

            <div className="admin-reading-confirm-actions">
              <button
                className="admin-reading-cancel-btn"
                onClick={() => setDeleteId(null)}
              >
                Cancel
              </button>

              <button
                className="admin-reading-delete-btn"
                onClick={handleDelete}
              >
                Delete Material
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ReadingMaterials;
