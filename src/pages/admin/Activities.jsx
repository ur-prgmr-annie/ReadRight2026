
import { useMemo, useState } from "react";
import {
  ClipboardList,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  CheckCircle,
  Clock,
  Archive,
  Filter,
  FileText,
  Target,
} from "lucide-react";
import "./Activities.css";

const initialActivities = [
  {
    id: "ACT-001",
    title: "Reading Comprehension Quiz",
    type: "Quiz",
    category: "Reading",
    grade: "Grade 7",
    points: 20,
    dueDate: "2026-12-20",
    status: "Published",
    dateAdded: "2026-11-10",
    description:
      "A reading comprehension assessment that measures students' understanding of a reading passage.",
  },
  {
    id: "ACT-002",
    title: "Parts of Speech Exercise",
    type: "Exercise",
    category: "Grammar",
    grade: "Grade 8",
    points: 15,
    dueDate: "2026-12-22",
    status: "Published",
    dateAdded: "2026-11-12",
    description:
      "An activity that helps students identify and classify the parts of speech.",
  },
  {
    id: "ACT-003",
    title: "Short Story Analysis",
    type: "Assignment",
    category: "Reading",
    grade: "Grade 9",
    points: 30,
    dueDate: "2026-12-25",
    status: "Draft",
    dateAdded: "2026-11-15",
    description:
      "Students analyze a short story by identifying its characters, setting, conflict, and theme.",
  },
  {
    id: "ACT-004",
    title: "Verb Tenses Assessment",
    type: "Quiz",
    category: "Grammar",
    grade: "Grade 10",
    points: 25,
    dueDate: "2026-12-28",
    status: "Published",
    dateAdded: "2026-11-18",
    description:
      "An assessment covering past, present, and future verb tenses.",
  },
  {
    id: "ACT-005",
    title: "Vocabulary Development",
    type: "Exercise",
    category: "Vocabulary",
    grade: "Grade 7",
    points: 10,
    dueDate: "2026-12-15",
    status: "Archived",
    dateAdded: "2026-11-20",
    description:
      "An activity designed to improve students' vocabulary through word identification and contextual clues.",
  },
];

const emptyForm = {
  title: "",
  type: "Quiz",
  category: "Reading",
  grade: "Grade 7",
  points: "",
  dueDate: "",
  status: "Draft",
  description: "",
};

function Activities() {
  const [activities, setActivities] = useState(initialActivities);

  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modalType, setModalType] = useState("");
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState(null);

  const filteredActivities = useMemo(() => {
    return activities.filter((activity) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        activity.title.toLowerCase().includes(search) ||
        activity.id.toLowerCase().includes(search) ||
        activity.type.toLowerCase().includes(search) ||
        activity.category.toLowerCase().includes(search);

      const matchesType =
        typeFilter === "All" || activity.type === typeFilter;

      const matchesCategory =
        categoryFilter === "All" ||
        activity.category === categoryFilter;

      const matchesGrade =
        gradeFilter === "All" || activity.grade === gradeFilter;

      const matchesStatus =
        statusFilter === "All" || activity.status === statusFilter;

      return (
        matchesSearch &&
        matchesType &&
        matchesCategory &&
        matchesGrade &&
        matchesStatus
      );
    });
  }, [
    activities,
    searchTerm,
    typeFilter,
    categoryFilter,
    gradeFilter,
    statusFilter,
  ]);

  const publishedCount = activities.filter(
    (activity) => activity.status === "Published"
  ).length;

  const draftCount = activities.filter(
    (activity) => activity.status === "Draft"
  ).length;

  const archivedCount = activities.filter(
    (activity) => activity.status === "Archived"
  ).length;

  const totalPoints = activities.reduce(
    (total, activity) => total + Number(activity.points || 0),
    0
  );

  const openAddModal = () => {
    setFormData(emptyForm);
    setSelectedActivity(null);
    setModalType("add");
  };

  const openEditModal = (activity) => {
    setSelectedActivity(activity);

    setFormData({
      title: activity.title,
      type: activity.type,
      category: activity.category,
      grade: activity.grade,
      points: String(activity.points),
      dueDate: activity.dueDate,
      status: activity.status,
      description: activity.description,
    });

    setModalType("edit");
  };

  const openViewModal = (activity) => {
    setSelectedActivity(activity);
    setModalType("view");
  };

  const closeModal = () => {
    setModalType("");
    setSelectedActivity(null);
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
      !formData.points ||
      Number(formData.points) <= 0 ||
      !formData.dueDate
    ) {
      alert("Please provide a title, valid points, and due date.");
      return;
    }

    const activityData = {
      ...formData,
      points: Number(formData.points),
    };

    if (modalType === "add") {
      const newActivity = {
        ...activityData,
        id: `ACT-${String(Date.now()).slice(-6)}`,
        dateAdded: new Date().toISOString().split("T")[0],
      };

      setActivities((previous) => [newActivity, ...previous]);
      alert("Activity added successfully.");
    }

    if (modalType === "edit" && selectedActivity) {
      setActivities((previous) =>
        previous.map((activity) =>
          activity.id === selectedActivity.id
            ? { ...activity, ...activityData }
            : activity
        )
      );

      alert("Activity updated successfully.");
    }

    closeModal();
  };

  const handleDelete = () => {
    setActivities((previous) =>
      previous.filter((activity) => activity.id !== deleteId)
    );

    setDeleteId(null);
    alert("Activity deleted successfully.");
  };

  const getStatusClass = (status) => {
    if (status === "Published") return "published";
    if (status === "Draft") return "draft";
    return "archived";
  };

  const getTypeClass = (type) => {
    if (type === "Quiz") return "quiz";
    if (type === "Exercise") return "exercise";
    return "assignment";
  };

  return (
    <div className="admin-activities-page">
      {/* PAGE HEADER */}
      <div className="admin-activities-header">
        <div>
          <div className="admin-activities-breadcrumb">
            Administration / Activities & Assessments
          </div>

          <h1>Activities & Assessments</h1>

          <p>
            Manage quizzes, exercises, assignments, and student assessments.
          </p>
        </div>

        <button
          className="admin-activities-add-btn"
          onClick={openAddModal}
        >
          <Plus size={17} />
          Add Activity
        </button>
      </div>

      {/* STATISTICS */}
      <div className="admin-activities-stats">
        <div className="admin-activities-stat-card">
          <div className="admin-activities-stat-icon blue">
            <ClipboardList size={22} />
          </div>

          <div>
            <span>Total Activities</span>
            <h3>{activities.length}</h3>
          </div>
        </div>

        <div className="admin-activities-stat-card">
          <div className="admin-activities-stat-icon green">
            <CheckCircle size={22} />
          </div>

          <div>
            <span>Published</span>
            <h3>{publishedCount}</h3>
          </div>
        </div>

        <div className="admin-activities-stat-card">
          <div className="admin-activities-stat-icon orange">
            <Clock size={22} />
          </div>

          <div>
            <span>Drafts</span>
            <h3>{draftCount}</h3>
          </div>
        </div>

        <div className="admin-activities-stat-card">
          <div className="admin-activities-stat-icon purple">
            <Target size={22} />
          </div>

          <div>
            <span>Total Available Points</span>
            <h3>{totalPoints}</h3>
          </div>
        </div>
      </div>

      {/* ACTIVITIES TABLE */}
      <div className="admin-activities-card">
        <div className="admin-activities-card-header">
          <div>
            <h2>Learning Activities</h2>
            <p>
              View and manage all activities and assessments in ReadRight.
            </p>
          </div>

          <span className="admin-activities-count">
            {filteredActivities.length} activities
          </span>
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="admin-activities-toolbar">
          <div className="admin-activities-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search activity, category, type, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="admin-activities-filter">
            <Filter size={15} />

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All Types</option>
              <option value="Quiz">Quiz</option>
              <option value="Exercise">Exercise</option>
              <option value="Assignment">Assignment</option>
            </select>
          </div>

          <select
            className="admin-activities-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Reading">Reading</option>
            <option value="Grammar">Grammar</option>
            <option value="Vocabulary">Vocabulary</option>
            <option value="Writing">Writing</option>
          </select>

          <select
            className="admin-activities-select"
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
            className="admin-activities-select"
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
        <div className="admin-activities-table-wrapper">
          <table className="admin-activities-table">
            <thead>
              <tr>
                <th>Activity</th>
                <th>Type</th>
                <th>Category</th>
                <th>Grade Level</th>
                <th>Points</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredActivities.length > 0 ? (
                filteredActivities.map((activity) => (
                  <tr key={activity.id}>
                    <td>
                      <div className="admin-activities-title-cell">
                        <div className="admin-activities-file-icon">
                          <FileText size={18} />
                        </div>

                        <div>
                          <strong>{activity.title}</strong>
                          <span>{activity.id}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`admin-activities-type ${getTypeClass(
                          activity.type
                        )}`}
                      >
                        {activity.type}
                      </span>
                    </td>

                    <td>{activity.category}</td>
                    <td>{activity.grade}</td>
                    <td>{activity.points} pts</td>
                    <td>{activity.dueDate}</td>

                    <td>
                      <span
                        className={`admin-activities-status ${getStatusClass(
                          activity.status
                        )}`}
                      >
                        {activity.status}
                      </span>
                    </td>

                    <td>
                      <div className="admin-activities-actions">
                        <button
                          title="View"
                          onClick={() => openViewModal(activity)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEditModal(activity)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          title="Delete"
                          onClick={() => setDeleteId(activity.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">
                    <div className="admin-activities-empty">
                      <ClipboardList size={32} />
                      <h3>No activities found</h3>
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
        <div className="admin-activities-modal-overlay">
          <div className="admin-activities-modal">
            <div className="admin-activities-modal-header">
              <div>
                <h2>
                  {modalType === "add"
                    ? "Add Activity"
                    : "Edit Activity"}
                </h2>

                <p>Enter the details of the learning activity.</p>
              </div>

              <button onClick={closeModal}>
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="admin-activities-modal-body">
                <div className="admin-activities-form-group">
                  <label>Activity Title *</label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Enter activity title"
                    required
                  />
                </div>

                <div className="admin-activities-form-row">
                  <div className="admin-activities-form-group">
                    <label>Activity Type *</label>

                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
                    >
                      <option value="Quiz">Quiz</option>
                      <option value="Exercise">Exercise</option>
                      <option value="Assignment">Assignment</option>
                    </select>
                  </div>

                  <div className="admin-activities-form-group">
                    <label>Category *</label>

                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                    >
                      <option value="Reading">Reading</option>
                      <option value="Grammar">Grammar</option>
                      <option value="Vocabulary">Vocabulary</option>
                      <option value="Writing">Writing</option>
                    </select>
                  </div>
                </div>

                <div className="admin-activities-form-row">
                  <div className="admin-activities-form-group">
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

                  <div className="admin-activities-form-group">
                    <label>Total Points *</label>

                    <input
                      type="number"
                      name="points"
                      min="1"
                      value={formData.points}
                      onChange={handleInputChange}
                      placeholder="Enter total points"
                      required
                    />
                  </div>
                </div>

                <div className="admin-activities-form-row">
                  <div className="admin-activities-form-group">
                    <label>Due Date *</label>

                    <input
                      type="date"
                      name="dueDate"
                      value={formData.dueDate}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="admin-activities-form-group">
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
                </div>

                <div className="admin-activities-form-group">
                  <label>Description</label>

                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Write a short description of the activity..."
                    rows="4"
                  />
                </div>
              </div>

              <div className="admin-activities-modal-footer">
                <button
                  type="button"
                  className="admin-activities-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-activities-save-btn"
                >
                  {modalType === "add"
                    ? "Add Activity"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      {modalType === "view" && selectedActivity && (
        <div className="admin-activities-modal-overlay">
          <div className="admin-activities-modal admin-activities-view-modal">
            <div className="admin-activities-modal-header">
              <div>
                <h2>Activity Details</h2>
                <p>View activity information.</p>
              </div>

              <button onClick={closeModal}>
                <X size={21} />
              </button>
            </div>

            <div className="admin-activities-modal-body">
              <div className="admin-activities-view-icon">
                <ClipboardList size={30} />
              </div>

              <h3 className="admin-activities-view-title">
                {selectedActivity.title}
              </h3>

              <p className="admin-activities-view-id">
                {selectedActivity.id}
              </p>

              <div className="admin-activities-details-grid">
                <div>
                  <span>Activity Type</span>
                  <strong>{selectedActivity.type}</strong>
                </div>

                <div>
                  <span>Category</span>
                  <strong>{selectedActivity.category}</strong>
                </div>

                <div>
                  <span>Grade Level</span>
                  <strong>{selectedActivity.grade}</strong>
                </div>

                <div>
                  <span>Total Points</span>
                  <strong>{selectedActivity.points} points</strong>
                </div>

                <div>
                  <span>Due Date</span>
                  <strong>{selectedActivity.dueDate}</strong>
                </div>

                <div>
                  <span>Status</span>
                  <strong>{selectedActivity.status}</strong>
                </div>

                <div>
                  <span>Date Added</span>
                  <strong>{selectedActivity.dateAdded}</strong>
                </div>
              </div>

              <div className="admin-activities-description">
                <span>Description</span>
                <p>
                  {selectedActivity.description ||
                    "No description provided."}
                </p>
              </div>
            </div>

            <div className="admin-activities-modal-footer">
              <button
                className="admin-activities-cancel-btn"
                onClick={closeModal}
              >
                Close
              </button>

              <button
                className="admin-activities-save-btn"
                onClick={() => openEditModal(selectedActivity)}
              >
                <Pencil size={15} />
                Edit Activity
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteId && (
        <div className="admin-activities-modal-overlay">
          <div className="admin-activities-confirm-modal">
            <div className="admin-activities-delete-icon">
              <Trash2 size={25} />
            </div>

            <h3>Delete Activity?</h3>

            <p>
              Are you sure you want to delete this activity?
              This action cannot be undone.
            </p>

            <div className="admin-activities-confirm-actions">
              <button
                className="admin-activities-cancel-btn"
                onClick={() => setDeleteId(null)}
              >
                Cancel
              </button>

              <button
                className="admin-activities-delete-btn"
                onClick={handleDelete}
              >
                Delete Activity
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Activities;
