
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
  deleteDoc,
} from "firebase/firestore";

import { auth, db } from "./firebase";

const LESSONS_COLLECTION = "grammarLessons";

const VALID_GRADES = [
  "Grade 7",
  "Grade 8",
  "Grade 9",
  "Grade 10",
];

const VALID_DIFFICULTIES = [
  "beginner",
  "intermediate",
  "advanced",
];

const VALID_STATUSES = [
  "draft",
  "published",
  "archived",
];

// =====================================
// AUTHENTICATION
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
// GET USER PROFILE
// =====================================

const getUserProfile = async (userId) => {
  const userRef = doc(db, "users", userId);
  const userSnapshot = await getDoc(userRef);

  if (!userSnapshot.exists()) {
    throw new Error("User account not found.");
  }

  return userSnapshot.data();
};

// =====================================
// VERIFY ACTIVE STUDENT
// =====================================

const verifyStudent = async () => {
  const currentUser = getAuthenticatedUser();

  const userData = await getUserProfile(currentUser.uid);

  if (
    userData.role !== "student" ||
    userData.status !== "active"
  ) {
    throw new Error("Only active students can access grammar lessons.");
  }

  if (!VALID_GRADES.includes(userData.gradeLevel)) {
    throw new Error("Your account does not have a valid grade level.");
  }

  return {
    currentUser,
    userData,
  };
};

// =====================================
// VERIFY ACTIVE TEACHER
// =====================================

const verifyTeacher = async (teacherId) => {
  getAuthenticatedUser(teacherId);

  const teacher = await getUserProfile(teacherId);

  if (
    teacher.role !== "teacher" ||
    teacher.status !== "active"
  ) {
    throw new Error("Only approved teachers can manage grammar lessons.");
  }

  return teacher;
};

// =====================================
// NORMALIZE LESSON DATA
// =====================================

const normalizeLessonData = (data) => {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid lesson information.");
  }

  if (typeof data.title !== "string" || !data.title.trim()) {
    throw new Error("Lesson title is required.");
  }

  if (
    typeof data.description !== "string" ||
    !data.description.trim()
  ) {
    throw new Error("Lesson description is required.");
  }

  if (
    typeof data.content !== "string" ||
    !data.content.trim()
  ) {
    throw new Error("Lesson content is required.");
  }

  if (typeof data.category !== "string" || !data.category.trim()) {
    throw new Error("Lesson category is required.");
  }

  if (!VALID_GRADES.includes(data.gradeLevel)) {
    throw new Error("Please select a valid grade level.");
  }

  const difficulty = String(data.difficulty || "").toLowerCase();

  if (!VALID_DIFFICULTIES.includes(difficulty)) {
    throw new Error("Invalid difficulty level.");
  }

  const duration = Number(data.duration);

  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error("Please enter a valid lesson duration.");
  }

  return {
    title: data.title.trim(),
    category: data.category.trim(),
    gradeLevel: data.gradeLevel,
    difficulty,
    duration,
    description: data.description.trim(),
    content: data.content.trim(),
  };
};

// =====================================
// FORMAT LESSON
// =====================================

const formatLesson = (lessonDoc) => ({
  id: lessonDoc.id,
  ...lessonDoc.data(),
});

// =====================================
// CREATE GRAMMAR LESSON
// =====================================

export const createGrammarLesson = async (
  teacherId,
  lessonData
) => {
  await verifyTeacher(teacherId);

  const normalizedData = normalizeLessonData(lessonData);

  const status = String(lessonData.status || "draft").toLowerCase();

  if (!VALID_STATUSES.includes(status)) {
    throw new Error("Invalid lesson status.");
  }

  const lessonRef = doc(collection(db, LESSONS_COLLECTION));

  const newLesson = {
    ...normalizedData,
    status,
    createdBy: teacherId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(lessonRef, newLesson);

  const savedSnapshot = await getDoc(lessonRef);

  return formatLesson(savedSnapshot);
};

// =====================================
// GET TEACHER GRAMMAR LESSONS
// =====================================

export const getTeacherGrammarLessons = async (teacherId) => {
  await verifyTeacher(teacherId);

  const lessonsQuery = query(
    collection(db, LESSONS_COLLECTION),
    where("createdBy", "==", teacherId),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(lessonsQuery);

  return snapshot.docs.map(formatLesson);
};

// =====================================
// GET PUBLISHED GRAMMAR LESSONS
// STUDENTS ONLY SEE THEIR OWN GRADE
// =====================================

export const getPublishedGrammarLessons = async () => {
  const { userData } = await verifyStudent();

  const studentGrade = userData.gradeLevel;

  const lessonsQuery = query(
    collection(db, LESSONS_COLLECTION),
    where("status", "==", "published"),
    where("gradeLevel", "==", studentGrade),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(lessonsQuery);

  return snapshot.docs.map(formatLesson);
};

// =====================================
// GET GRAMMAR LESSON BY ID
// =====================================

export const getGrammarLessonById = async (lessonId) => {
  const currentUser = getAuthenticatedUser();

  if (!lessonId || typeof lessonId !== "string") {
    throw new Error("A valid lesson ID is required.");
  }

  const lessonRef = doc(db, LESSONS_COLLECTION, lessonId);
  const lessonSnapshot = await getDoc(lessonRef);

  if (!lessonSnapshot.exists()) {
    throw new Error("Grammar lesson not found.");
  }

  const lesson = formatLesson(lessonSnapshot);
  const userData = await getUserProfile(currentUser.uid);

  // Student access: active account and matching grade only.
  if (userData.role === "student") {
    if (userData.status !== "active") {
      throw new Error("Your student account is not active.");
    }

    if (lesson.status !== "published") {
      throw new Error("This lesson is not available.");
    }

    if (lesson.gradeLevel !== userData.gradeLevel) {
      throw new Error("This lesson is not intended for your grade level.");
    }

    return lesson;
  }

  // Teacher access: own lessons or published lessons.
  if (userData.role === "teacher") {
    if (userData.status !== "active") {
      throw new Error("Your teacher account is not active.");
    }

    if (
      lesson.status !== "published" &&
      lesson.createdBy !== currentUser.uid
    ) {
      throw new Error("You are not authorized to view this lesson.");
    }

    return lesson;
  }

  // Admin access.
  if (userData.role === "admin") {
    return lesson;
  }

  throw new Error("You are not authorized to view this lesson.");
};

// =====================================
// UPDATE GRAMMAR LESSON
// =====================================

export const updateGrammarLesson = async (
  teacherId,
  lessonId,
  updates
) => {
  await verifyTeacher(teacherId);

  if (!lessonId || typeof lessonId !== "string") {
    throw new Error("A valid lesson ID is required.");
  }

  if (!updates || typeof updates !== "object") {
    throw new Error("Lesson updates are required.");
  }

  const lessonRef = doc(db, LESSONS_COLLECTION, lessonId);
  const lessonSnapshot = await getDoc(lessonRef);

  if (!lessonSnapshot.exists()) {
    throw new Error("Grammar lesson not found.");
  }

  const existingLesson = lessonSnapshot.data();

  if (existingLesson.createdBy !== teacherId) {
    throw new Error("You are not authorized to edit this lesson.");
  }

  const allowedFields = [
    "title",
    "category",
    "gradeLevel",
    "difficulty",
    "duration",
    "description",
    "content",
    "status",
  ];

  const requestedFields = Object.keys(updates).filter((key) =>
    allowedFields.includes(key)
  );

  if (requestedFields.length === 0) {
    throw new Error("No valid lesson updates provided.");
  }

  const mergedData = {
    ...existingLesson,
    ...updates,
  };

  const normalizedData = normalizeLessonData(mergedData);

  const status = String(mergedData.status || "").toLowerCase();

  if (!VALID_STATUSES.includes(status)) {
    throw new Error("Invalid lesson status.");
  }

  const safeUpdates = {};

  requestedFields.forEach((field) => {
    safeUpdates[field] =
      field === "status"
        ? status
        : normalizedData[field];
  });

  safeUpdates.updatedAt = serverTimestamp();

  await updateDoc(lessonRef, safeUpdates);

  return true;
};

// =====================================
// PUBLISH GRAMMAR LESSON
// =====================================

export const publishGrammarLesson = async (
  teacherId,
  lessonId
) => {
  return updateGrammarLesson(teacherId, lessonId, {
    status: "published",
  });
};

// =====================================
// ARCHIVE GRAMMAR LESSON
// =====================================

export const archiveGrammarLesson = async (
  teacherId,
  lessonId
) => {
  return updateGrammarLesson(teacherId, lessonId, {
    status: "archived",
  });
};

// =====================================
// DELETE GRAMMAR LESSON
// =====================================

export const deleteGrammarLesson = async (
  teacherId,
  lessonId
) => {
  await verifyTeacher(teacherId);

  if (!lessonId || typeof lessonId !== "string") {
    throw new Error("A valid lesson ID is required.");
  }

  const lessonRef = doc(db, LESSONS_COLLECTION, lessonId);
  const lessonSnapshot = await getDoc(lessonRef);

  if (!lessonSnapshot.exists()) {
    throw new Error("Grammar lesson not found.");
  }

  if (lessonSnapshot.data().createdBy !== teacherId) {
    throw new Error("You are not authorized to delete this lesson.");
  }

  await deleteDoc(lessonRef);

  return true;
};
