
import { useEffect, useState } from "react";
import {
  Users,
  Plus,
  BookOpen,
  GraduationCap,
  School,
  CalendarDays,
  X,
  LoaderCircle,
  RefreshCw
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import {
  getStudentClasses,
  joinClassByCode
} from "../../firebase/classService";

import "./StudentClasses.css";

function StudentClasses() {
  const { currentUser, userProfile } = useAuth();

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [classCode, setClassCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadClasses = async () => {
    if (!currentUser?.uid) return;

    try {
      setLoading(true);
      setError("");

      const result = await getStudentClasses(currentUser.uid);
      setClasses(result);
    } catch (err) {
      console.error("Error loading student classes:", err);
      setError("Unable to load your classes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.uid) {
      loadClasses();
    }
  }, [currentUser?.uid]);

  const handleJoinClass = async (e) => {
    e.preventDefault();

    if (!classCode.trim()) {
      setError("Please enter a class code.");
      return;
    }

    try {
      setJoining(true);
      setError("");
      setSuccess("");

      await joinClassByCode(
        currentUser.uid,
        classCode.trim().toUpperCase()
      );

      setSuccess("You have successfully joined the class!");
      setClassCode("");
      setShowJoinModal(false);

      await loadClasses();
    } catch (err) {
      console.error("Error joining class:", err);

      setError(
        err.message || "Unable to join the class. Please check the code."
      );
    } finally {
      setJoining(false);
    }
  };

  const closeJoinModal = () => {
    setShowJoinModal(false);
    setClassCode("");
    setError("");
  };

  return (
    <div className="student-classes-page">

      {/* PAGE HEADER */}
      <div className="classes-page-header">
        <div>
          <span className="classes-page-label">LEARNING SPACE</span>
          <h1>My Classes</h1>
          <p>
            View your enrolled classes and access your classroom activities.
          </p>
        </div>

        <button
          className="join-class-button"
          onClick={() => {
            setError("");
            setSuccess("");
            setShowJoinModal(true);
          }}
        >
          <Plus size={19} />
          Join a Class
        </button>
      </div>

      {/* NOTIFICATIONS */}
      {success && (
        <div className="classes-alert success">
          {success}
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {error && !showJoinModal && (
        <div className="classes-alert error">
          {error}
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* SUMMARY */}
      <div className="classes-summary">
        <div className="classes-summary-icon">
          <Users size={23} />
        </div>

        <div>
          <span>Enrolled Classes</span>
          <h2>{classes.length}</h2>
        </div>
      </div>

      {/* CLASS LIST */}
      <div className="classes-section-header">
        <div>
          <h2>Your Classrooms</h2>
          <p>All the classes you have joined.</p>
        </div>

        <button
          className="refresh-classes-button"
          onClick={loadClasses}
          disabled={loading}
          title="Refresh classes"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="classes-loading">
          <LoaderCircle className="loading-spinner" size={32} />
          <p>Loading your classes...</p>
        </div>
      ) : classes.length === 0 ? (
        <div className="classes-empty">
          <div className="classes-empty-icon">
            <BookOpen size={38} />
          </div>

          <h3>No Classes Yet</h3>

          <p>
            You are not enrolled in any classes. Ask your teacher for a
            class code to get started.
          </p>

          <button
            className="join-class-button"
            onClick={() => setShowJoinModal(true)}
          >
            <Plus size={18} />
            Join Your First Class
          </button>
        </div>
      ) : (
        <div className="student-classes-grid">
          {classes.map((classItem) => (
            <div className="student-class-card" key={classItem.id}>
              <div className="student-class-card-top">
                <div className="student-class-icon">
                  <School size={25} />
                </div>

                <span className="class-status-badge">
                  Active
                </span>
              </div>

              <div className="student-class-info">
                <h3>{classItem.className}</h3>

                <p className="student-class-teacher">
                  <GraduationCap size={16} />
                  {classItem.teacherName || "Teacher"}
                </p>
              </div>

              <div className="student-class-details">
                <div>
                  <span>Grade Level</span>
                  <strong>{classItem.gradeLevel || "Not specified"}</strong>
                </div>

                <div>
                  <span>Section</span>
                  <strong>{classItem.section || "Not specified"}</strong>
                </div>
              </div>

              <div className="student-class-footer">
                <span>
                  <CalendarDays size={15} />
                  {classItem.schoolYear || "School year not specified"}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* JOIN CLASS MODAL */}
      {showJoinModal && (
        <div
          className="join-class-overlay"
          onClick={closeJoinModal}
        >
          <div
            className="join-class-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="join-modal-header">
              <div>
                <div className="join-modal-icon">
                  <Users size={23} />
                </div>

                <h2>Join a Class</h2>
                <p>
                  Enter the class code provided by your teacher.
                </p>
              </div>

              <button
                className="close-join-modal"
                onClick={closeJoinModal}
                disabled={joining}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleJoinClass}>
              <label htmlFor="classCode">Class Code</label>

              <input
                id="classCode"
                type="text"
                placeholder="Enter class code"
                value={classCode}
                onChange={(e) => {
                  setClassCode(e.target.value.toUpperCase());
                  setError("");
                }}
                maxLength={6}
                autoComplete="off"
                required
              />

              {error && (
                <p className="join-modal-error">{error}</p>
              )}

              <div className="join-modal-actions">
                <button
                  type="button"
                  className="cancel-join-button"
                  onClick={closeJoinModal}
                  disabled={joining}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="confirm-join-button"
                  disabled={joining || !classCode.trim()}
                >
                  {joining ? (
                    <>
                      <LoaderCircle
                        size={17}
                        className="loading-spinner"
                      />
                      Joining...
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      Join Class
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default StudentClasses;
