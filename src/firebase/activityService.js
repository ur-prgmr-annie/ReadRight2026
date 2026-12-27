import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
  setDoc,
  updateDoc,
  Timestamp
} from "firebase/firestore";

import { auth, db } from "./firebase";
import { createTeacherSubmissionNotification } from "./notificationService";
import { apiFetch } from "../apiClient";

const ACTIVITIES_COLLECTION = "activities";
const ENROLLMENTS_COLLECTION = "classEnrollments";
const SUBMISSIONS_COLLECTION = "activitySubmissions";

export const uploadStudentActivityFile = async (file) => {
  if (!file) throw new Error("Please select a file.");
  const allowedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "image/jpeg",
    "image/png"
  ];
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Only PDF, DOC, DOCX, JPG, and PNG files are allowed.");
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("File size must not exceed 15 MB.");
  }
  if (!auth.currentUser) throw new Error("You must be logged in to upload a file.");
  const token = await auth.currentUser.getIdToken();
  const formData = new FormData();
  formData.append("file", file);
  const response = await apiFetch("/api/student/activity-submissions/upload", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData
  });
  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to upload your file.");
  }
  return result.file;
};

const VALID_ACTIVITY_TYPES = [
  "reading",
  "grammar",
  "writing",
  "summarization"
];

const VALID_ACTIVITY_STATUSES = [
  "draft",
  "published",
  "archived"
];

// =====================================
// AUTHENTICATION VALIDATION
// =====================================

const getAuthenticatedUser = (userId) => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("You must be logged in.");
  }

  if (userId && currentUser.uid !== userId) {
    throw new Error("You are not authorized to perform this action.");
  }

  return currentUser;
};

// =====================================
// VERIFY TEACHER AND CLASS OWNERSHIP
// =====================================

const verifyTeacherClass = async (teacherId, classId) => {
  getAuthenticatedUser(teacherId);

  if (!classId || typeof classId !== "string") {
    throw new Error("A valid class is required.");
  }

  const teacherRef = doc(db, "users", teacherId);
  const classRef = doc(db, "classes", classId);

  const [teacherSnapshot, classSnapshot] = await Promise.all([
    getDoc(teacherRef),
    getDoc(classRef)
  ]);

  if (
    !teacherSnapshot.exists() ||
    teacherSnapshot.data().role !== "teacher" ||
    teacherSnapshot.data().status !== "active"
  ) {
    throw new Error("Only approved teachers can manage activities.");
  }

  if (
    !classSnapshot.exists() ||
    classSnapshot.data().teacherId !== teacherId ||
    classSnapshot.data().status !== "active"
  ) {
    throw new Error("You do not have access to this class.");
  }

  return classSnapshot.data();
};

// =====================================
// VALIDATE ACTIVITY DATA
// =====================================

const validateActivity = (activityData) => {
  const {
    title,
    description,
    instructions,
    activityType,
    totalPoints
  } = activityData;

  if (!title?.trim()) {
    throw new Error("Activity title is required.");
  }

  if (!description?.trim()) {
    throw new Error("Activity description is required.");
  }

  if (!instructions?.trim()) {
    throw new Error("Activity instructions are required.");
  }

  if (!VALID_ACTIVITY_TYPES.includes(activityType)) {
    throw new Error("Invalid activity type.");
  }

  if (
    !Number.isInteger(totalPoints) ||
    totalPoints < 1 ||
    totalPoints > 1000
  ) {
    throw new Error("Total points must be between 1 and 1000.");
  }
};

// =====================================
// CREATE ACTIVITY
// =====================================

export const createActivity = async (
  teacherId,
  classId,
  activityData
) => {
  await verifyTeacherClass(teacherId, classId);

  validateActivity(activityData);

  const status = activityData.status || "draft";

  if (!VALID_ACTIVITY_STATUSES.includes(status)) {
    throw new Error("Invalid activity status.");
  }

  const activityRef = doc(
    collection(db, ACTIVITIES_COLLECTION)
  );


const newActivity = {
  teacherId,
  classId,
  title: activityData.title.trim(),
  description: activityData.description.trim(),
  instructions: activityData.instructions.trim(),
  activityType: activityData.activityType,
  totalPoints: activityData.totalPoints,

dueDate: activityData.dueDate
  ? Timestamp.fromDate(
      new Date(`${activityData.dueDate}T00:00:00`)
    )
  : null,

  fileUrl: activityData.fileUrl || "",
  filePublicId: activityData.filePublicId || "",
  fileName: activityData.fileName || "",
  fileType: activityData.fileType || "",
  fileSize: Number(activityData.fileSize) || 0,
  resourceType: activityData.resourceType || "",

  status,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp()
};


  await setDoc(activityRef, newActivity);

  return {
    id: activityRef.id,
    ...newActivity
  };
};

// =====================================
// GET TEACHER ACTIVITIES
// =====================================

export const getTeacherActivities = async (teacherId) => {
  getAuthenticatedUser(teacherId);

  const activitiesQuery = query(
    collection(db, ACTIVITIES_COLLECTION),
    where("teacherId", "==", teacherId),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(activitiesQuery);

  return snapshot.docs.map((activityDoc) => ({
    id: activityDoc.id,
    ...activityDoc.data()
  }));
};

// =====================================
// GET CLASS ACTIVITIES
// =====================================

export const getClassActivities = async (classId) => {
  if (!auth.currentUser) {
    throw new Error("You must be logged in.");
  }

  if (!classId || typeof classId !== "string") {
    throw new Error("A valid class ID is required.");
  }

  const activitiesQuery = query(
    collection(db, ACTIVITIES_COLLECTION),
    where("classId", "==", classId),
    where("status", "==", "published"),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(activitiesQuery);

  return snapshot.docs.map((activityDoc) => ({
    id: activityDoc.id,
    ...activityDoc.data()
  }));
};

// =====================================
// GET STUDENT ACTIVITIES
// =====================================

export const getStudentActivities = async (studentId) => {
  getAuthenticatedUser(studentId);

  const enrollmentsQuery = query(
    collection(db, ENROLLMENTS_COLLECTION),
    where("studentId", "==", studentId),
    where("status", "==", "active")
  );

  const enrollmentSnapshot = await getDocs(enrollmentsQuery);

  const classIds = [
    ...new Set(
      enrollmentSnapshot.docs
        .map((enrollmentDoc) => enrollmentDoc.data().classId)
        .filter(Boolean)
    )
  ];

  if (classIds.length === 0) {
    return [];
  }

  const activityResults = await Promise.all(
    classIds.map((classId) => getClassActivities(classId))
  );

  const activities = activityResults.flat();

  activities.sort((a, b) => {
    const dateA = a.createdAt?.toMillis?.() || 0;
    const dateB = b.createdAt?.toMillis?.() || 0;

    return dateB - dateA;
  });

  return activities;
};

// =====================================
// GET STUDENT SUBMISSIONS
// =====================================

export const getStudentSubmissions = async (studentId) => {
  getAuthenticatedUser(studentId);

  const submissionsQuery = query(
    collection(db, SUBMISSIONS_COLLECTION),
    where("studentId", "==", studentId)
  );

  const snapshot = await getDocs(submissionsQuery);

  return snapshot.docs.map((submissionDoc) => ({
    id: submissionDoc.id,
    ...submissionDoc.data()
  }));
};

// =====================================
// GET TEACHER ACTIVITY SUBMISSIONS
// =====================================

export const getTeacherActivitySubmissions = async (
  teacherId,
  activity
) => {
  getAuthenticatedUser(teacherId);

  if (!activity?.id || !activity?.classId) {
    throw new Error("A valid activity is required.");
  }

  await verifyTeacherClass(teacherId, activity.classId);

  const submissionsQuery = query(
    collection(db, SUBMISSIONS_COLLECTION),
    where("activityId", "==", activity.id),
    where("teacherId", "==", teacherId),
    where("classId", "==", activity.classId)
  );

  const snapshot = await getDocs(submissionsQuery);

  const submissions = snapshot.docs.map((submissionDoc) => ({
    id: submissionDoc.id,
    ...submissionDoc.data()
  }));

  const studentIds = [...new Set(submissions.map((submission) => submission.studentId).filter(Boolean))];
  const studentProfiles = await Promise.all(studentIds.map(async (studentId) => {
    const studentSnapshot = await getDoc(doc(db, "users", studentId));
    if (!studentSnapshot.exists()) return [studentId, ""];
    const student = studentSnapshot.data();
    return [studentId, ((student.firstName || "") + " " + (student.lastName || "")).trim()];
  }));
  const studentNames = new Map(studentProfiles);
  const namedSubmissions = submissions.map((submission) => ({
    ...submission,
    studentName: studentNames.get(submission.studentId) || submission.studentName || submission.studentFullName || submission.fullName || "Student"
  }));

  namedSubmissions.sort((a, b) => {
    const dateA = a.submittedAt?.toMillis?.() || 0;
    const dateB = b.submittedAt?.toMillis?.() || 0;

    return dateB - dateA;
  });

  return namedSubmissions;
};

// =====================================
// GET ALL TEACHER SUBMISSIONS
// =====================================

export const getTeacherSubmissions = async (teacherId) => {
  getAuthenticatedUser(teacherId);

  const activities = await getTeacherActivities(teacherId);

  if (activities.length === 0) {
    return [];
  }

  const submissionResults = await Promise.all(
    activities.map(async (activity) => {
      const submissions = await getTeacherActivitySubmissions(
        teacherId,
        activity
      );

      return submissions.map((submission) => ({
        ...submission,
        activityTitle: activity.title,
        totalPoints: activity.totalPoints,
        dueDate: activity.dueDate || null
      }));
    })
  );

  const allSubmissions = submissionResults.flat();

  allSubmissions.sort((a, b) => {
    const dateA = a.submittedAt?.toMillis?.() || 0;
    const dateB = b.submittedAt?.toMillis?.() || 0;

    return dateB - dateA;
  });

  return allSubmissions;
};

// =====================================
// GRADE STUDENT SUBMISSION
// =====================================

export const gradeActivitySubmission = async (
  teacherId,
  submissionId,
  score,
  feedback
) => {
  getAuthenticatedUser(teacherId);

  if (!submissionId || typeof submissionId !== "string") {
    throw new Error("A valid submission ID is required.");
  }

  if (
    score === "" ||
    score === null ||
    score === undefined ||
    !Number.isFinite(Number(score))
  ) {
    throw new Error("Please enter a valid score.");
  }

  const numericScore = Number(score);

  const submissionRef = doc(
    db,
    SUBMISSIONS_COLLECTION,
    submissionId
  );

  const submissionSnapshot = await getDoc(submissionRef);

  if (!submissionSnapshot.exists()) {
    throw new Error("Submission not found.");
  }

  const submission = submissionSnapshot.data();

  if (submission.teacherId !== teacherId) {
    throw new Error("You are not authorized to grade this submission.");
  }

  await verifyTeacherClass(
    teacherId,
    submission.classId
  );

  if (submission.status === "graded") {
    throw new Error("This submission has already been graded.");
  }

  if (submission.status !== "submitted") {
    throw new Error("Only submitted activities can be graded.");
  }

  const activityRef = doc(
    db,
    ACTIVITIES_COLLECTION,
    submission.activityId
  );

  const activitySnapshot = await getDoc(activityRef);

  if (!activitySnapshot.exists()) {
    throw new Error("Related activity not found.");
  }

  const activity = activitySnapshot.data();

  if (activity.teacherId !== teacherId) {
    throw new Error("You cannot grade this activity.");
  }

  if (
    numericScore < 0 ||
    numericScore > activity.totalPoints
  ) {
    throw new Error(
      `Score must be between 0 and ${activity.totalPoints}.`
    );
  }

  if (
    feedback !== undefined &&
    feedback !== null &&
    typeof feedback !== "string"
  ) {
    throw new Error("Feedback must be text.");
  }

  await updateDoc(submissionRef, {
    score: numericScore,
    feedback: (feedback || "").trim(),
    status: "graded",
    gradedAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  return true;
};

// =====================================
// UPDATE ACTIVITY
// =====================================

export const updateActivity = async (
  teacherId,
  activityId,
  updates
) => {
  getAuthenticatedUser(teacherId);

  if (!activityId || typeof activityId !== "string") {
    throw new Error("A valid activity ID is required.");
  }

  if (!updates || typeof updates !== "object") {
    throw new Error("Activity updates are required.");
  }

  const activityRef = doc(
    db,
    ACTIVITIES_COLLECTION,
    activityId
  );

  const activitySnapshot = await getDoc(activityRef);

  if (!activitySnapshot.exists()) {
    throw new Error("Activity not found.");
  }

  const existingActivity = activitySnapshot.data();

  await verifyTeacherClass(
    teacherId,
    existingActivity.classId
  );

 const allowedFields = [
  "title",
  "description",
  "instructions",
  "activityType",
  "totalPoints",
  "dueDate",
  "status",

  // Writing Workshop attachment fields
  "fileUrl",
  "filePublicId",
  "fileName",
  "fileType",
  "fileSize",
  "resourceType"
];

  const safeUpdates = {};

Object.keys(updates).forEach((key) => {
  if (allowedFields.includes(key)) {
    safeUpdates[key] =
      key === "dueDate" && updates[key]
        ? Timestamp.fromDate(
            new Date(`${updates[key]}T00:00:00`)
          )
        : updates[key];
  }
});

  if (Object.keys(safeUpdates).length === 0) {
    throw new Error("No valid activity updates provided.");
  }

  const updatedData = {
    ...existingActivity,
    ...safeUpdates
  };

  validateActivity(updatedData);

  if (!VALID_ACTIVITY_STATUSES.includes(updatedData.status)) {
    throw new Error("Invalid activity status.");
  }

  safeUpdates.updatedAt = serverTimestamp();

  await updateDoc(activityRef, safeUpdates);

  return true;
};

// =====================================
// ARCHIVE ACTIVITY
// =====================================

export const archiveActivity = async (
  teacherId,
  activityId
) => {
  return updateActivity(teacherId, activityId, {
    status: "archived"
  });
};
// =====================================
// SAVE STUDENT ACTIVITY DRAFT
// =====================================

export const saveStudentActivityDraft = async (
  studentId,
  activity,
  answerText
) => {
  try {
    getAuthenticatedUser(studentId);

    if (!studentId || !activity?.id) {
      throw new Error("Missing student or activity information.");
    }

    if (!answerText?.trim()) {
      throw new Error("Please enter an answer before saving.");
    }

    const submissionId = `${activity.id}_${studentId}`;

    const submissionRef = doc(
      db,
      SUBMISSIONS_COLLECTION,
      submissionId
    );

    const existingSubmission = await getDoc(submissionRef);

    if (existingSubmission.exists()) {
      const existingData = existingSubmission.data();

      if (
        existingData.status === "submitted" ||
        existingData.status === "graded"
      ) {
        throw new Error(
          "This activity has already been submitted."
        );
      }

      await updateDoc(submissionRef, {
        answerText: answerText.trim(),
        status: "draft",
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(submissionRef, {
        activityId: activity.id,
        classId: activity.classId,
        studentId,
        teacherId: activity.teacherId,
        answerText: answerText.trim(),
        fileUrl: "",
        fileName: "",
        status: "draft",
        submittedAt: null,
        updatedAt: serverTimestamp()
      });
    }

    return true;

  } catch (error) {
    console.error("Save activity draft error:", error);
    throw error;
  }
};
// =====================================
// SUBMIT STUDENT ACTIVITY
// =====================================

export const submitStudentActivity = async (
  studentId,
  activity,
  answerText,
  attachment = null
) => {
  try {
    getAuthenticatedUser(studentId);

    if (!studentId || !activity?.id) {
      throw new Error("Missing student or activity information.");
    }

    if (!answerText?.trim() && !attachment?.fileUrl) {
      throw new Error("Write an answer or attach a file before submitting.");
    }

    const submissionId = `${activity.id}_${studentId}`;

    const submissionRef = doc(
      db,
      SUBMISSIONS_COLLECTION,
      submissionId
    );

    const submissionData = {
      activityId: activity.id,
      classId: activity.classId,
      studentId,
      teacherId: activity.teacherId,
      answerText: answerText.trim(),
      fileUrl: attachment?.fileUrl || "",
      fileName: attachment?.fileName || "",
      fileType: attachment?.fileType || "",
      fileSize: Number(attachment?.fileSize) || 0,
      status: "submitted",
      submittedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    const existingSubmission = await getDoc(submissionRef);

    if (existingSubmission.exists()) {
      if (existingSubmission.data().status === "graded") {
        throw new Error("This activity has already been graded.");
      }

      await updateDoc(submissionRef, {
        answerText: submissionData.answerText,
        fileUrl: submissionData.fileUrl,
        fileName: submissionData.fileName,
        fileType: submissionData.fileType,
        fileSize: submissionData.fileSize,
        submittedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } else {
      await setDoc(submissionRef, submissionData);
    }

    try {
      await createTeacherSubmissionNotification(studentId, activity.id);
    } catch (notificationError) {
      console.error("Unable to notify teacher about submission:", notificationError);
    }

    return true;

  } catch (error) {
    console.error("Submit activity error:", error);
    throw error;
  }
};

// =====================================
// UPLOAD WRITING WORKSHOP FILE
// =====================================


const VALID_WRITING_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
];

const MAX_WRITING_FILE_SIZE = 15 * 1024 * 1024;

export const uploadWritingActivityFile = async (file) => {
  if (!file) {
    throw new Error("Please select a file.");
  }

  if (!VALID_WRITING_FILE_TYPES.includes(file.type)) {
    throw new Error("Only PDF, DOC, and DOCX files are allowed.");
  }

  if (file.size > MAX_WRITING_FILE_SIZE) {
    throw new Error("File size must not exceed 15 MB.");
  }

  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("You must be logged in to upload a file.");
  }

  const token = await currentUser.getIdToken();

  const formData = new FormData();
  formData.append("file", file);

  const response = await apiFetch(
    "/api/teacher/writing-activities/upload",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to upload writing assignment."
    );
  }

  return result.file;
};
