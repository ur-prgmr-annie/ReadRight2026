
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  Archive,
  Send,
  X,
  ClipboardList,
  Clock,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import {
  createGrammarPractice,
  getTeacherGrammarPractices,
  updateGrammarPractice,
  publishGrammarPractice,
  archiveGrammarPractice,
  deleteGrammarPractice,
} from "../../firebase/grammarPracticeManagementService";

import "./GrammarPracticeManagement.css";
import GrammarPracticeSubmissions from "./GrammarPracticeSubmissions";

const initialForm = {
  title: "",
  category: "Grammar Fundamentals",
  gradeLevel: "Grade 7",
  difficulty: "beginner",
  duration: 15,
  description: "",
  instructions: "",
  questions: [
    {
      question: "",
      options: ["", "", "", ""],
      correctAnswer: "",
      explanation: "",
    },
  ],
};

function GrammarPracticeManagement() {
  const [practices, setPractices] = useState([]);
  const [filteredPractices, setFilteredPractices] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [gradeFilter, setGradeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editingPractice, setEditingPractice] = useState(null);
  const [selectedPractice, setSelectedPractice] = useState(null);

  const [formData, setFormData] = useState(initialForm);
  const [expandedQuestions, setExpandedQuestions] = useState([0]);

  useEffect(() => {
    loadPractices();
  }, []);

  useEffect(() => {
    filterPractices();
  }, [practices, searchTerm, gradeFilter, statusFilter]);

  const loadPractices = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getTeacherGrammarPractices();
      setPractices(data);
    } catch (err) {
      console.error("Load grammar practices error:", err);
      setError(err.message || "Unable to load grammar practices.");
    } finally {
      setLoading(false);
    }
  };

  const filterPractices = () => {
    let result = [...practices];

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();

      result = result.filter(
        (practice) =>
          practice.title?.toLowerCase().includes(search) ||
          practice.category?.toLowerCase().includes(search)
      );
    }

    if (gradeFilter !== "All") {
      result = result.filter(
        (practice) => practice.gradeLevel === gradeFilter
      );
    }

    if (statusFilter !== "All") {
      result = result.filter(
        (practice) => practice.status === statusFilter.toLowerCase()
      );
    }

    setFilteredPractices(result);
  };

  const showMessage = (message) => {
    setSuccess(message);
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const openCreateModal = () => {
    setEditingPractice(null);
    setFormData({
      ...initialForm,
      questions: [
        {
          question: "",
          options: ["", "", "", ""],
          correctAnswer: "",
          explanation: "",
        },
      ],
    });
    setExpandedQuestions([0]);
    setShowModal(true);
    setError("");
    setSuccess("");
  };

  const openEditModal = (practice) => {
    setEditingPractice(practice);

    setFormData({
      title: practice.title || "",
      category: practice.category || "Grammar Fundamentals",
      gradeLevel: practice.gradeLevel || "Grade 7",
      difficulty: practice.difficulty || "beginner",
      duration: practice.duration || 15,
      description: practice.description || "",
      instructions: practice.instructions || "",
      questions: practice.questions?.length
        ? practice.questions.map((question) => ({
            question: question.question || "",
            options: question.options || ["", "", "", ""],
            correctAnswer: question.correctAnswer || "",
            explanation: question.explanation || "",
          }))
        : initialForm.questions,
    });

    setExpandedQuestions([0]);
    setShowModal(true);
    setError("");
    setSuccess("");
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingPractice(null);
    setFormData(initialForm);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleQuestionChange = (questionIndex, field, value) => {
    setFormData((previous) => {
      const questions = [...previous.questions];

      questions[questionIndex] = {
        ...questions[questionIndex],
        [field]: value,
      };

      return {
        ...previous,
        questions,
      };
    });
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    setFormData((previous) => {
      const questions = [...previous.questions];
      const options = [...questions[questionIndex].options];

      options[optionIndex] = value;

      questions[questionIndex] = {
        ...questions[questionIndex],
        options,
        correctAnswer:
          questions[questionIndex].correctAnswer ===
          questions[questionIndex].options[optionIndex]
            ? ""
            : questions[questionIndex].correctAnswer,
      };

      return {
        ...previous,
        questions,
      };
    });
  };

  const addQuestion = () => {
    if (formData.questions.length >= 100) {
      setError("A practice can contain a maximum of 100 questions.");
      return;
    }

    const newIndex = formData.questions.length;

    setFormData((previous) => ({
      ...previous,
      questions: [
        ...previous.questions,
        {
          question: "",
          options: ["", "", "", ""],
          correctAnswer: "",
          explanation: "",
        },
      ],
    }));

    setExpandedQuestions((previous) => [...previous, newIndex]);
  };

  const removeQuestion = (questionIndex) => {
    if (formData.questions.length === 1) {
      setError("A practice must have at least one question.");
      return;
    }

    setFormData((previous) => ({
      ...previous,
      questions: previous.questions.filter(
        (_, index) => index !== questionIndex
      ),
    }));

    setExpandedQuestions([]);
    setError("");
  };

  const toggleQuestion = (index) => {
    setExpandedQuestions((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    );
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      throw new Error("Practice title is required.");
    }

    if (!formData.category.trim()) {
      throw new Error("Practice category is required.");
    }

    if (!formData.duration || Number(formData.duration) <= 0) {
      throw new Error("Enter a valid duration.");
    }

    if (formData.questions.length === 0) {
      throw new Error("Add at least one question.");
    }

    for (let index = 0; index < formData.questions.length; index++) {
      const question = formData.questions[index];

      if (!question.question.trim()) {
        throw new Error(`Please enter Question ${index + 1}.`);
      }

      if (
        question.options.length < 2 ||
        question.options.some((option) => !option.trim())
      ) {
        throw new Error(
          `Please complete all answer choices for Question ${index + 1}.`
        );
      }

      if (!question.correctAnswer) {
        throw new Error(
          `Please select the correct answer for Question ${index + 1}.`
        );
      }
    }
  };

  const handleSave = async (status = "draft") => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      validateForm();

      const practiceData = {
        ...formData,
        title: formData.title.trim(),
        category: formData.category.trim(),
        duration: Number(formData.duration),
        status,
        questions: formData.questions.map((question) => ({
          question: question.question.trim(),
          options: question.options.map((option) => option.trim()),
          correctAnswer: question.correctAnswer,
          explanation: question.explanation?.trim() || "",
        })),
      };

      if (editingPractice) {
        await updateGrammarPractice(editingPractice.id, practiceData);
        showMessage("Grammar practice updated successfully.");
      } else {
        await createGrammarPractice(practiceData);
        showMessage(
          status === "published"
            ? "Grammar practice published successfully."
            : "Grammar practice saved as draft."
        );
      }

      closeModal();
      await loadPractices();
    } catch (err) {
      console.error("Save grammar practice error:", err);
      setError(err.message || "Unable to save grammar practice.");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async (practice) => {
    const confirmed = window.confirm(
      `Publish "${practice.title}"? Students will be able to access this practice.`
    );

    if (!confirmed) return;

    try {
      setError("");
      await publishGrammarPractice(practice.id);
      showMessage("Grammar practice published successfully.");
      await loadPractices();
    } catch (err) {
      setError(err.message || "Unable to publish grammar practice.");
    }
  };

  const handleArchive = async (practice) => {
    const confirmed = window.confirm(
      `Archive "${practice.title}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      await archiveGrammarPractice(practice.id);
      showMessage("Grammar practice archived successfully.");
      await loadPractices();
    } catch (err) {
      setError(err.message || "Unable to archive grammar practice.");
    }
  };

  const handleDelete = async (practice) => {
    const confirmed = window.confirm(
      `Delete "${practice.title}" permanently? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteGrammarPractice(practice.id);
      showMessage("Grammar practice deleted successfully.");
      await loadPractices();
    } catch (err) {
      setError(err.message || "Unable to delete grammar practice.");
    }
  };

  const openPreview = (practice) => {
    setSelectedPractice(practice);
    setShowPreview(true);
  };

  const totalPublished = practices.filter(
    (practice) => practice.status === "published"
  ).length;

  const totalDrafts = practices.filter(
    (practice) => practice.status === "draft"
  ).length;

  const totalQuestions = practices.reduce(
    (total, practice) => total + (practice.totalQuestions || 0),
    0
  );

  const formatDate = (timestamp) => {
    if (!timestamp) return "—";

    const date = timestamp.toDate
      ? timestamp.toDate()
      : new Date(timestamp);

    return date.toLocaleDateString("en-PH", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="grammar-practice-management">
      <div className="grammar-practice-header">
        <div>
          <span className="grammar-practice-eyebrow">
            LEARNING MANAGEMENT
          </span>

          <h1>Grammar Practice</h1>

          <p>
            Create and manage grammar exercises for your students.
          </p>
        </div>

        <button
          className="grammar-practice-primary-btn"
          onClick={openCreateModal}
        >
          <Plus size={18} />
          Create Practice
        </button>
      </div>

      {success && (
        <div className="grammar-practice-alert success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={17} />
          </button>
        </div>
      )}

      {error && (
        <div className="grammar-practice-alert error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={17} />
          </button>
        </div>
      )}

      <div className="grammar-practice-stats">
        <div className="grammar-practice-stat-card">
          <div className="grammar-practice-stat-icon blue">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Practices</span>
            <h2>{practices.length}</h2>
          </div>
        </div>

        <div className="grammar-practice-stat-card">
          <div className="grammar-practice-stat-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Published</span>
            <h2>{totalPublished}</h2>
          </div>
        </div>

        <div className="grammar-practice-stat-card">
          <div className="grammar-practice-stat-icon orange">
            <BookOpen size={21} />
          </div>
          <div>
            <span>Drafts</span>
            <h2>{totalDrafts}</h2>
          </div>
        </div>

        <div className="grammar-practice-stat-card">
          <div className="grammar-practice-stat-icon purple">
            <Clock size={21} />
          </div>
          <div>
            <span>Total Questions</span>
            <h2>{totalQuestions}</h2>
          </div>
        </div>
      </div>

      <div className="grammar-practice-list-card">
        <div className="grammar-practice-list-heading">
          <div>
            <h2>Practice Activities</h2>
            <p>Manage your created grammar practice activities.</p>
          </div>
        </div>

        <div className="grammar-practice-filters">
          <div className="grammar-practice-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search practices..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            value={gradeFilter}
            onChange={(event) => setGradeFilter(event.target.value)}
          >
            <option value="All">All Grade Levels</option>
            <option value="Grade 7">Grade 7</option>
            <option value="Grade 8">Grade 8</option>
            <option value="Grade 9">Grade 9</option>
            <option value="Grade 10">Grade 10</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
            <option value="Archived">Archived</option>
          </select>
        </div>

        {loading ? (
          <div className="grammar-practice-empty">
            Loading grammar practices...
          </div>
        ) : filteredPractices.length === 0 ? (
          <div className="grammar-practice-empty">
            <ClipboardList size={38} />
            <h3>No grammar practices found</h3>
            <p>
              Create your first grammar practice activity to get started.
            </p>
          </div>
        ) : (
          <div className="grammar-practice-table-wrapper">
            <table className="grammar-practice-table">
              <thead>
                <tr>
                  <th>Practice</th>
                  <th>Grade Level</th>
                  <th>Questions</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Date Created</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPractices.map((practice) => (
                  <tr key={practice.id}>
                    <td>
                      <div className="grammar-practice-title-cell">
                        <strong>{practice.title}</strong>
                        <span>{practice.category}</span>
                      </div>
                    </td>

                    <td>{practice.gradeLevel}</td>

                    <td>{practice.totalQuestions || 0}</td>

                    <td>{practice.duration} min</td>

                    <td>
                      <span
                        className={`grammar-practice-status ${practice.status}`}
                      >
                        {practice.status}
                      </span>
                    </td>

                    <td>{formatDate(practice.createdAt)}</td>

                    <td>
                      <div className="grammar-practice-actions">
                        <button
                          title="Preview"
                          onClick={() => openPreview(practice)}
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          title="Edit"
                          onClick={() => openEditModal(practice)}
                        >
                          <Pencil size={17} />
                        </button>

                        {practice.status === "draft" && (
                          <button
                            title="Publish"
                            onClick={() => handlePublish(practice)}
                          >
                            <Send size={17} />
                          </button>
                        )}

                        {practice.status !== "archived" && (
                          <button
                            title="Archive"
                            onClick={() => handleArchive(practice)}
                          >
                            <Archive size={17} />
                          </button>
                        )}

                        <button
                          className="delete"
                          title="Delete"
                          onClick={() => handleDelete(practice)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <GrammarPracticeSubmissions embedded rankingOnly />

      {showModal && (
        <div className="grammar-practice-modal-overlay">
          <div className="grammar-practice-modal">
            <div className="grammar-practice-modal-header">
              <div>
                <h2>
                  {editingPractice ? "Edit Practice" : "Create Grammar Practice"}
                </h2>
                <p>
                  Set up the activity details and add your questions.
                </p>
              </div>

              <button onClick={closeModal}>
                <X size={21} />
              </button>
            </div>

            <div className="grammar-practice-modal-body">
              <div className="grammar-practice-form-section">
                <h3>Practice Information</h3>

                <div className="grammar-practice-form-grid">
                  <div className="grammar-practice-field full">
                    <label>Practice Title *</label>
                    <input
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g. Identifying Parts of Speech"
                    />
                  </div>

                  <div className="grammar-practice-field">
                    <label>Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                    >
                      <option>Grammar Fundamentals</option>
                      <option>Parts of Speech</option>
                      <option>Sentence Structure</option>
                      <option>Verb Tenses</option>
                      <option>Subject-Verb Agreement</option>
                      <option>Punctuation</option>
                      <option>Vocabulary and Usage</option>
                      <option>Other</option>
                    </select>
                  </div>

                  <div className="grammar-practice-field">
                    <label>Grade Level *</label>
                    <select
                      name="gradeLevel"
                      value={formData.gradeLevel}
                      onChange={handleInputChange}
                    >
                      <option>Grade 7</option>
                      <option>Grade 8</option>
                      <option>Grade 9</option>
                      <option>Grade 10</option>
                    </select>
                  </div>

                  <div className="grammar-practice-field">
                    <label>Difficulty *</label>
                    <select
                      name="difficulty"
                      value={formData.difficulty}
                      onChange={handleInputChange}
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>

                  <div className="grammar-practice-field">
                    <label>Duration (minutes) *</label>
                    <input
                      type="number"
                      name="duration"
                      min="1"
                      value={formData.duration}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="grammar-practice-field full">
                    <label>Description</label>
                    <textarea
                      name="description"
                      rows="2"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Describe what students will learn..."
                    />
                  </div>

                  <div className="grammar-practice-field full">
                    <label>Instructions for Students</label>
                    <textarea
                      name="instructions"
                      rows="3"
                      value={formData.instructions}
                      onChange={handleInputChange}
                      placeholder="Write the instructions students should follow..."
                    />
                  </div>
                </div>
              </div>

              <div className="grammar-practice-form-section">
                <div className="grammar-practice-question-heading">
                  <div>
                    <h3>Practice Questions</h3>
                    <p>
                      {formData.questions.length} question(s) added
                    </p>
                  </div>

                  <button
                    className="grammar-practice-add-question"
                    onClick={addQuestion}
                    type="button"
                  >
                    <Plus size={16} />
                    Add Question
                  </button>
                </div>

                {formData.questions.map((question, questionIndex) => (
                  <div
                    className="grammar-practice-question-card"
                    key={questionIndex}
                  >
                    <div className="grammar-practice-question-card-heading">
                      <button
                        type="button"
                        onClick={() => toggleQuestion(questionIndex)}
                      >
                        <span>
                          Question {questionIndex + 1}
                        </span>

                        {expandedQuestions.includes(questionIndex) ? (
                          <ChevronUp size={19} />
                        ) : (
                          <ChevronDown size={19} />
                        )}
                      </button>

                      <button
                        className="grammar-practice-remove-question"
                        type="button"
                        onClick={() => removeQuestion(questionIndex)}
                        title="Remove question"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    {expandedQuestions.includes(questionIndex) && (
                      <div className="grammar-practice-question-content">
                        <div className="grammar-practice-field">
                          <label>Question *</label>
                          <textarea
                            rows="2"
                            value={question.question}
                            onChange={(event) =>
                              handleQuestionChange(
                                questionIndex,
                                "question",
                                event.target.value
                              )
                            }
                            placeholder="Enter your question..."
                          />
                        </div>

                        <label className="grammar-practice-options-label">
                          Answer Choices *
                        </label>

                        <div className="grammar-practice-options">
                          {question.options.map((option, optionIndex) => (
                            <div
                              className="grammar-practice-option-row"
                              key={optionIndex}
                            >
                              <span className="grammar-practice-option-letter">
                                {String.fromCharCode(65 + optionIndex)}
                              </span>

                              <input
                                value={option}
                                onChange={(event) =>
                                  handleOptionChange(
                                    questionIndex,
                                    optionIndex,
                                    event.target.value
                                  )
                                }
                                placeholder={`Option ${optionIndex + 1}`}
                              />

                              <label className="grammar-practice-correct-option">
                                <input
                                  type="radio"
                                  name={`correct-${questionIndex}`}
                                  checked={
                                    question.correctAnswer === option &&
                                    option !== ""
                                  }
                                  disabled={!option.trim()}
                                  onChange={() =>
                                    handleQuestionChange(
                                      questionIndex,
                                      "correctAnswer",
                                      option
                                    )
                                  }
                                />
                                Correct
                              </label>
                            </div>
                          ))}
                        </div>

                        <div className="grammar-practice-field">
                          <label>Explanation (Optional)</label>
                          <textarea
                            rows="2"
                            value={question.explanation}
                            onChange={(event) =>
                              handleQuestionChange(
                                questionIndex,
                                "explanation",
                                event.target.value
                              )
                            }
                            placeholder="Explain why the answer is correct..."
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="grammar-practice-modal-footer">
              <button
                className="grammar-practice-cancel-btn"
                onClick={closeModal}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                className="grammar-practice-draft-btn"
                onClick={() => handleSave("draft")}
                disabled={saving}
              >
                Save as Draft
              </button>

              <button
                className="grammar-practice-primary-btn"
                onClick={() => handleSave("published")}
                disabled={saving}
              >
                <Send size={16} />
                {saving
                  ? "Saving..."
                  : editingPractice
                    ? "Update & Publish"
                    : "Publish Practice"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showPreview && selectedPractice && (
        <div className="grammar-practice-modal-overlay">
          <div className="grammar-practice-modal grammar-practice-preview-modal">
            <div className="grammar-practice-modal-header">
              <div>
                <span className="grammar-practice-eyebrow">
                  PRACTICE PREVIEW
                </span>
                <h2>{selectedPractice.title}</h2>
                <p>{selectedPractice.description}</p>
              </div>

              <button onClick={() => setShowPreview(false)}>
                <X size={21} />
              </button>
            </div>

            <div className="grammar-practice-preview-details">
              <span>{selectedPractice.gradeLevel}</span>
              <span>{selectedPractice.difficulty}</span>
              <span>{selectedPractice.duration} minutes</span>
              <span>
                {selectedPractice.totalQuestions} questions
              </span>
            </div>

            <div className="grammar-practice-preview-instructions">
              <strong>Instructions</strong>
              <p>
                {selectedPractice.instructions ||
                  "No instructions provided."}
              </p>
            </div>

            <div className="grammar-practice-preview-questions">
              {selectedPractice.questions?.map((question, index) => (
                <div
                  className="grammar-practice-preview-question"
                  key={index}
                >
                  <strong>
                    {index + 1}. {question.question}
                  </strong>

                  {question.options?.map((option, optionIndex) => (
                    <div
                      className="grammar-practice-preview-option"
                      key={optionIndex}
                    >
                      <span>{String.fromCharCode(65 + optionIndex)}.</span>
                      {option}
                    </div>
                  ))}

                  <div className="grammar-practice-preview-answer">
                    Correct Answer: {question.correctAnswer}
                  </div>

                  {question.explanation && (
                    <p className="grammar-practice-preview-explanation">
                      Explanation: {question.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="grammar-practice-modal-footer">
              <button
                className="grammar-practice-primary-btn"
                onClick={() => setShowPreview(false)}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default GrammarPracticeManagement;
