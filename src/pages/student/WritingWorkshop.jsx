
import { useMemo, useState } from "react";
import {
  PenTool,
  Clock,
  BookOpen,
  Search,
  ArrowRight,
  FileText,
  Save,
  Send,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  X,
  Lightbulb,
  CalendarDays
} from "lucide-react";


import "./StudentDashboard.css";
import "./WritingWorkshop.css";

const assignments = [
  {
    id: 1,
    title: "My Reading Reflection",
    type: "Reflection",
    subject: "Reading Comprehension",
    description: "Write a reflection about the story you recently read.",
    prompt:
      "What lesson did you learn from the story? Explain how you can apply this lesson in your everyday life. Support your reflection with examples.",
    dueDate: "December 18, 2026",
    status: "Pending",
    minWords: 150,
    maxWords: 300
  },
  {
    id: 2,
    title: "The Importance of Education",
    type: "Essay",
    subject: "Writing",
    description: "Express your thoughts about the value of education.",
    prompt:
      "Write an essay explaining why education is important to young people. Discuss at least two benefits and provide examples.",
    dueDate: "December 20, 2026",
    status: "In Progress",
    minWords: 200,
    maxWords: 400
  },
  {
    id: 3,
    title: "Summarizing a Reading Passage",
    type: "Summary",
    subject: "Reading and Writing",
    description: "Practice identifying and explaining the main ideas.",
    prompt:
      "Write a short summary of the passage you studied. Include its main idea and the most important supporting details using your own words.",
    dueDate: "December 22, 2026",
    status: "Pending",
    minWords: 100,
    maxWords: 200
  }
];

function WritingWorkshop() {
  const [selectedAssignment, setSelectedAssignment] = useState(assignments[0]);
  const [drafts, setDrafts] = useState({});
  const [statuses, setStatuses] = useState({});
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const currentText = drafts[selectedAssignment.id] || "";

  const wordCount = useMemo(() => {
    return currentText.trim()
      ? currentText.trim().split(/\s+/).length
      : 0;
  }, [currentText]);

  const filteredAssignments = assignments.filter((item) => {
    const status = statuses[item.id] || item.status;
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      activeFilter === "All" ||
      status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  const updateDraft = (value) => {
    setDrafts((previous) => ({
      ...previous,
      [selectedAssignment.id]: value
    }));
  };

  const saveDraft = () => {
    setStatuses((previous) => ({
      ...previous,
      [selectedAssignment.id]: "In Progress"
    }));

    alert("Your draft has been saved locally.");
  };

  const submitAssignment = () => {
    setStatuses((previous) => ({
      ...previous,
      [selectedAssignment.id]: "Submitted"
    }));

    setShowSubmitModal(false);
    alert("Your assignment has been submitted locally.");
  };

  const selectAssignment = (assignment) => {
    setSelectedAssignment(assignment);
    setShowFeedback(false);
  };

  const currentStatus =
    statuses[selectedAssignment.id] || selectedAssignment.status;

  return (
    <div className="student-page">

        <div className="writing-content">

          <div className="writing-breadcrumb">
            Student Portal <span>/</span> My Learning <span>/</span>
            <strong>Writing Workshop</strong>
          </div>

          <section className="writing-page-heading">
            <div>
              <span className="writing-eyebrow">MY LEARNING</span>
              <h1>Writing Workshop</h1>
              <p>
                Express your ideas, develop your writing skills,
                and turn what you learn into meaningful work.
              </p>
            </div>

            <div className="writing-heading-icon">
              <PenTool size={27} />
            </div>
          </section>

          <section className="writing-summary">
            <div>
              <FileText size={21} />
              <span>Assigned Tasks</span>
              <strong>{assignments.length}</strong>
            </div>
            <div>
              <Save size={21} />
              <span>In Progress</span>
              <strong>
                {assignments.filter(
                  (item) => (statuses[item.id] || item.status) === "In Progress"
                ).length}
              </strong>
            </div>
            <div>
              <CheckCircle2 size={21} />
              <span>Submitted</span>
              <strong>
                {assignments.filter(
                  (item) => statuses[item.id] === "Submitted"
                ).length}
              </strong>
            </div>
          </section>

          <section className="writing-workspace">

            {/* ASSIGNMENT LIST */}

            <aside className="writing-assignment-panel">
              <div className="assignment-panel-heading">
                <div>
                  <h2>My Assignments</h2>
                  <p>Select an assignment to begin.</p>
                </div>
                <span>{filteredAssignments.length}</span>
              </div>

              <div className="writing-search">
                <Search size={16} />
                <input
                  placeholder="Search assignments..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="writing-filters">
                {["All", "Pending", "In Progress", "Submitted"].map((filter) => (
                  <button
                    type="button"
                    key={filter}
                    className={activeFilter === filter ? "active" : ""}
                    onClick={() => setActiveFilter(filter)}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="assignment-list">
                {filteredAssignments.map((assignment) => {
                  const status = statuses[assignment.id] || assignment.status;

                  return (
                    <button
                      type="button"
                      key={assignment.id}
                      className={`assignment-list-item ${
                        selectedAssignment.id === assignment.id ? "selected" : ""
                      }`}
                      onClick={() => selectAssignment(assignment)}
                    >
                      <div className="assignment-list-top">
                        <span>{assignment.type}</span>
                        <span className={`writing-status ${status.toLowerCase().replace(" ", "-")}`}>
                          {status}
                        </span>
                      </div>

                      <strong>{assignment.title}</strong>
                      <p>{assignment.description}</p>

                      <div className="assignment-list-footer">
                        <span>
                          <CalendarDays size={13} />
                          {assignment.dueDate}
                        </span>
                        <ArrowRight size={15} />
                      </div>
                    </button>
                  );
                })}

                {filteredAssignments.length === 0 && (
                  <div className="writing-empty">
                    No assignments found.
                  </div>
                )}
              </div>
            </aside>

            {/* EDITOR */}

            <section className="writing-editor-panel">
              <div className="editor-heading">
                <div>
                  <span className="editor-category">
                    {selectedAssignment.type.toUpperCase()}
                  </span>
                  <h2>{selectedAssignment.title}</h2>
                  <p>{selectedAssignment.subject}</p>
                </div>

                <span className={`writing-status ${currentStatus.toLowerCase().replace(" ", "-")}`}>
                  {currentStatus}
                </span>
              </div>

              <div className="assignment-instructions">
                <div className="instruction-title">
                  <BookOpen size={18} />
                  <strong>Assignment Instructions</strong>
                </div>

                <p>{selectedAssignment.description}</p>

                <div className="writing-prompt">
                  <strong>Writing Prompt</strong>
                  <p>{selectedAssignment.prompt}</p>
                </div>

                <div className="writing-requirements">
                  <span>
                    <FileText size={14} />
                    {selectedAssignment.minWords}–{selectedAssignment.maxWords} words
                  </span>
                  <span>
                    <Clock size={14} />
                    Due: {selectedAssignment.dueDate}
                  </span>
                </div>
              </div>

              <div className="editor-toolbar">
                <span>YOUR RESPONSE</span>
                <span>Plain Text Editor</span>
              </div>

              <textarea
                className="writing-textarea"
                value={currentText}
                onChange={(e) => updateDraft(e.target.value)}
                placeholder="Start writing your response here..."
                disabled={currentStatus === "Submitted"}
              />

              <div className="writing-editor-footer">
                <span>
                  Word count: <strong>{wordCount}</strong> / {selectedAssignment.maxWords}
                </span>
                <span>
                  Minimum: {selectedAssignment.minWords} words
                </span>
              </div>

              <div className="writing-word-progress">
                <div
                  style={{
                    width: `${Math.min(
                      (wordCount / selectedAssignment.maxWords) * 100,
                      100
                    )}%`
                  }}
                />
              </div>

              <div className="writing-editor-actions">
                <button
                  type="button"
                  className="save-draft-button"
                  onClick={saveDraft}
                  disabled={currentStatus === "Submitted"}
                >
                  <Save size={16} />
                  Save Draft
                </button>

                <button
                  type="button"
                  className="submit-writing-button"
                  disabled={
                    wordCount < selectedAssignment.minWords ||
                    currentStatus === "Submitted"
                  }
                  onClick={() => setShowSubmitModal(true)}
                >
                  <Send size={16} />
                  Submit Work
                </button>
              </div>

              {currentStatus === "Submitted" && (
                <div className="submitted-notice">
                  <CheckCircle2 size={18} />
                  Your work has been submitted in this local preview.
                </div>
              )}

              <div className="writing-feedback-toggle">
                <button
                  type="button"
                  onClick={() => setShowFeedback(!showFeedback)}
                >
                  <MessageSquare size={17} />
                  Teacher Feedback
                  <span>{showFeedback ? "Hide" : "View"}</span>
                </button>

                {showFeedback && (
                  <div className="teacher-feedback">
                    <strong>No feedback yet</strong>
                    <p>
                      Your teacher's comments and evaluation will appear here
                      after your work has been reviewed.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* WRITING GUIDANCE */}

            <aside className="writing-guidance-panel">
              <div className="guidance-card">
                <div className="guidance-icon">
                  <Lightbulb size={21} />
                </div>

                <h3>Writing Tips</h3>

                <ul>
                  <li>Understand the writing prompt first.</li>
                  <li>Organize your ideas before writing.</li>
                  <li>Use clear and complete sentences.</li>
                  <li>Check your grammar and spelling.</li>
                  <li>Review your work before submitting.</li>
                </ul>
              </div>

              <div className="guidance-card ai-writing-card">
                <div className="guidance-icon">
                  <PenTool size={20} />
                </div>

                <h3>AI Writing Assistant</h3>
                <p>
                  Get learning suggestions to help improve clarity,
                  organization, and grammar in your writing.
                </p>

                <button type="button" disabled>
                  Coming Soon
                </button>
              </div>

              <div className="guidance-card writing-reminder">
                <AlertCircle size={19} />
                <div>
                  <strong>Before submitting</strong>
                  <p>
                    Make sure your response meets the required word count
                    and answers the writing prompt.
                  </p>
                </div>
              </div>
            </aside>

          </section>

          <footer className="dashboard-footer">
            © 2026 ReadRight. READ. UNDERSTAND. WRITE. IMPROVE.
          </footer>

        </div>

        {showSubmitModal && (
          <div className="writing-modal-overlay">
            <div className="writing-modal">
              <button
                type="button"
                className="writing-modal-close"
                onClick={() => setShowSubmitModal(false)}
                aria-label="Close"
              >
                <X size={19} />
              </button>

              <div className="writing-modal-icon">
                <Send size={24} />
              </div>

              <h2>Submit Your Work?</h2>
              <p>
                Are you sure you want to submit
                <strong> {selectedAssignment.title}</strong>?
                You won't be able to edit it after submission.
              </p>

              <div className="writing-modal-count">
                Word count: <strong>{wordCount}</strong>
              </div>

              <div className="writing-modal-actions">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                >
                  Continue Editing
                </button>

                <button
                  type="button"
                  onClick={submitAssignment}
                >
                  Confirm Submission
                </button>
              </div>
            </div>
          </div>
        )}

    </div>
  );
}

export default WritingWorkshop;
