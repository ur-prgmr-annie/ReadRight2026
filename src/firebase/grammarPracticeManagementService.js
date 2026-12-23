
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  setDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";

import { auth, db } from "./firebase";

const PRACTICE_COLLECTION = "grammarPractices";

// =====================================
// TEACHER VERIFICATION
// =====================================

const verifyTeacher = async () => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("You must be logged in.");
  }

  const userRef = doc(db, "users", currentUser.uid);
  const userSnapshot = await getDoc(userRef);

  if (!userSnapshot.exists()) {
    throw new Error("Teacher account not found.");
  }

  const userData = userSnapshot.data();

  if (
    userData.role !== "teacher" ||
    userData.status !== "active"
  ) {
    throw new Error("Only active teachers can manage grammar practices.");
  }

  return currentUser;
};

// =====================================
// STUDENT VERIFICATION
// =====================================

const verifyStudent = async () => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("You must be logged in.");
  }

  const userRef = doc(db, "users", currentUser.uid);
  const userSnapshot = await getDoc(userRef);

  if (!userSnapshot.exists()) {
    throw new Error("Student account not found.");
  }

  const userData = userSnapshot.data();

  if (
    userData.role !== "student" ||
    userData.status !== "active"
  ) {
    throw new Error("Only active students can access grammar practices.");
  }

  if (
    typeof userData.gradeLevel !== "string" ||
    !userData.gradeLevel.trim()
  ) {
    throw new Error(
      "Your grade level is not set. Please contact your teacher or administrator."
    );
  }

  return {
    currentUser,
    userData,
  };
};

// =====================================
// NORMALIZE GRADE LEVEL
// =====================================

const normalizeGradeLevel = (gradeLevel) => {
  if (!gradeLevel) return "";

  const match = String(gradeLevel).match(/\d+/);

  return match ? match[0] : "";
};

// =====================================
// VALIDATE PRACTICE DATA
// =====================================

const validatePracticeData = (data) => {
  if (!data.title?.trim()) {
    throw new Error("Practice title is required.");
  }

  if (!data.category?.trim()) {
    throw new Error("Practice category is required.");
  }

  if (!data.gradeLevel) {
    throw new Error("Grade level is required.");
  }

  if (!normalizeGradeLevel(data.gradeLevel)) {
    throw new Error("Invalid grade level.");
  }

  if (!data.difficulty) {
    throw new Error("Difficulty level is required.");
  }

  if (
    !Number.isFinite(Number(data.duration)) ||
    Number(data.duration) <= 0
  ) {
    throw new Error("Enter a valid practice duration.");
  }

  if (
    !Array.isArray(data.questions) ||
    data.questions.length === 0
  ) {
    throw new Error("At least one question is required.");
  }

  if (data.questions.length > 100) {
    throw new Error(
      "A practice can contain a maximum of 100 questions."
    );
  }

  data.questions.forEach((question, index) => {
    if (!question.question?.trim()) {
      throw new Error(`Question ${index + 1} is required.`);
    }

    if (
      !Array.isArray(question.options) ||
      question.options.length < 2 ||
      question.options.some(
        (option) =>
          typeof option !== "string" ||
          !option.trim()
      )
    ) {
      throw new Error(
        `Question ${index + 1} must have at least two valid options.`
      );
    }

    if (
      typeof question.correctAnswer !== "string" ||
      !question.correctAnswer.trim()
    ) {
      throw new Error(
        `Question ${index + 1} must have a correct answer.`
      );
    }

    if (!question.options.includes(question.correctAnswer)) {
      throw new Error(
        `The correct answer for question ${index + 1} must match one of its options.`
      );
    }
  });
};

// =====================================
// CREATE GRAMMAR PRACTICE
// =====================================

export const createGrammarPractice = async (practiceData) => {
  const currentUser = await verifyTeacher();

  if (!practiceData || typeof practiceData !== "object") {
    throw new Error("Invalid grammar practice data.");
  }

  validatePracticeData(practiceData);

  const practiceId = doc(
    collection(db, PRACTICE_COLLECTION)
  ).id;

  const practiceRef = doc(
    db,
    PRACTICE_COLLECTION,
    practiceId
  );

  const newPractice = {
    title: practiceData.title.trim(),
    category: practiceData.category.trim(),
    gradeLevel: practiceData.gradeLevel,
    difficulty: practiceData.difficulty,
    duration: Number(practiceData.duration),
    description: practiceData.description?.trim() || "",
    instructions: practiceData.instructions?.trim() || "",
    questions: practiceData.questions,
    totalQuestions: practiceData.questions.length,
    status:
      practiceData.status === "published"
        ? "published"
        : "draft",
    createdBy: currentUser.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(practiceRef, newPractice);

  return {
    id: practiceId,
    ...newPractice,
  };
};

// =====================================
// GET TEACHER'S GRAMMAR PRACTICES
// =====================================

export const getTeacherGrammarPractices = async () => {
  const currentUser = await verifyTeacher();

  const practiceQuery = query(
    collection(db, PRACTICE_COLLECTION),
    where("createdBy", "==", currentUser.uid)
  );

  const snapshot = await getDocs(practiceQuery);

  return snapshot.docs.map((practiceDoc) => ({
    id: practiceDoc.id,
    ...practiceDoc.data(),
  }));
};

// =====================================
// GET PUBLISHED PRACTICES FOR STUDENTS
// FILTER DIRECTLY BY STUDENT GRADE LEVEL
// =====================================

export const getPublishedGrammarPractices = async () => {
  const { userData } = await verifyStudent();

  // Use the exact gradeLevel stored in the student's profile.
  // This must match the gradeLevel field in grammarPractices
  // and the grade-level condition in Firestore security rules.
  const studentGradeLevel = userData.gradeLevel;

  if (!studentGradeLevel || !studentGradeLevel.trim()) {
    throw new Error("Invalid student grade level.");
  }

  // Firestore query must include BOTH conditions.
  // Do not retrieve all published practices and filter afterward.
  const practiceQuery = query(
    collection(db, PRACTICE_COLLECTION),
    where("status", "==", "published"),
    where("gradeLevel", "==", studentGradeLevel)
  );

  const snapshot = await getDocs(practiceQuery);

  return snapshot.docs.map((practiceDoc) => ({
    id: practiceDoc.id,
    ...practiceDoc.data(),
  }));
};

// =====================================
// GET SPECIFIC GRAMMAR PRACTICE
// =====================================

export const getGrammarPracticeById = async (practiceId) => {
  if (!practiceId) {
    throw new Error("A valid grammar practice ID is required.");
  }

  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("You must be logged in.");
  }

  const userRef = doc(db, "users", currentUser.uid);
  const userSnapshot = await getDoc(userRef);

  if (!userSnapshot.exists()) {
    throw new Error("User account not found.");
  }

  const userData = userSnapshot.data();

  if (
    userData.status !== "active" ||
    !["student", "teacher", "admin"].includes(userData.role)
  ) {
    throw new Error(
      "You are not authorized to access this practice."
    );
  }

  const practiceRef = doc(
    db,
    PRACTICE_COLLECTION,
    practiceId
  );

  const practiceSnapshot = await getDoc(practiceRef);

  if (!practiceSnapshot.exists()) {
    throw new Error("Grammar practice not found.");
  }

  const practiceData = practiceSnapshot.data();

  // Students can only access published practices
  // assigned to their own grade level.
  if (userData.role === "student") {
    if (practiceData.status !== "published") {
      throw new Error(
        "This grammar practice is not available."
      );
    }

    const studentGrade = normalizeGradeLevel(
      userData.gradeLevel
    );

    const practiceGrade = normalizeGradeLevel(
      practiceData.gradeLevel
    );

    if (
      !studentGrade ||
      studentGrade !== practiceGrade
    ) {
      throw new Error(
        "This practice is not assigned to your grade level."
      );
    }
  }

  if (
    userData.role === "teacher" &&
    practiceData.createdBy !== currentUser.uid
  ) {
    throw new Error(
      "You are not authorized to view this practice."
    );
  }

  return {
    id: practiceSnapshot.id,
    ...practiceData,
  };
};

// =====================================
// UPDATE GRAMMAR PRACTICE
// =====================================

export const updateGrammarPractice = async (
  practiceId,
  updates
) => {
  const currentUser = await verifyTeacher();

  if (!practiceId) {
    throw new Error("A valid grammar practice ID is required.");
  }

  if (!updates || typeof updates !== "object") {
    throw new Error("Invalid update data.");
  }

  const practiceRef = doc(
    db,
    PRACTICE_COLLECTION,
    practiceId
  );

  const practiceSnapshot = await getDoc(practiceRef);

  if (!practiceSnapshot.exists()) {
    throw new Error("Grammar practice not found.");
  }

  const existingData = practiceSnapshot.data();

  if (existingData.createdBy !== currentUser.uid) {
    throw new Error(
      "You are not authorized to update this practice."
    );
  }

  const updatedData = {
    ...existingData,
    ...updates,
  };

  validatePracticeData(updatedData);

  const allowedUpdates = {
    title: updatedData.title.trim(),
    category: updatedData.category.trim(),
    gradeLevel: updatedData.gradeLevel,
    difficulty: updatedData.difficulty,
    duration: Number(updatedData.duration),
    description: updatedData.description?.trim() || "",
    instructions: updatedData.instructions?.trim() || "",
    questions: updatedData.questions,
    totalQuestions: updatedData.questions.length,
    status: updatedData.status,
    updatedAt: serverTimestamp(),
  };

  if (
    !["draft", "published", "archived"].includes(
      allowedUpdates.status
    )
  ) {
    throw new Error("Invalid grammar practice status.");
  }

  await updateDoc(practiceRef, allowedUpdates);

  return {
    id: practiceId,
    ...updatedData,
  };
};

// =====================================
// PUBLISH GRAMMAR PRACTICE
// =====================================

export const publishGrammarPractice = async (practiceId) => {
  const currentUser = await verifyTeacher();

  if (!practiceId) {
    throw new Error("A valid grammar practice ID is required.");
  }

  const practiceRef = doc(
    db,
    PRACTICE_COLLECTION,
    practiceId
  );

  const practiceSnapshot = await getDoc(practiceRef);

  if (!practiceSnapshot.exists()) {
    throw new Error("Grammar practice not found.");
  }

  if (practiceSnapshot.data().createdBy !== currentUser.uid) {
    throw new Error(
      "You are not authorized to publish this practice."
    );
  }

  validatePracticeData(practiceSnapshot.data());

  await updateDoc(practiceRef, {
    status: "published",
    updatedAt: serverTimestamp(),
  });

  return true;
};

// =====================================
// ARCHIVE GRAMMAR PRACTICE
// =====================================

export const archiveGrammarPractice = async (practiceId) => {
  const currentUser = await verifyTeacher();

  if (!practiceId) {
    throw new Error("A valid grammar practice ID is required.");
  }

  const practiceRef = doc(
    db,
    PRACTICE_COLLECTION,
    practiceId
  );

  const practiceSnapshot = await getDoc(practiceRef);

  if (!practiceSnapshot.exists()) {
    throw new Error("Grammar practice not found.");
  }

  if (practiceSnapshot.data().createdBy !== currentUser.uid) {
    throw new Error(
      "You are not authorized to archive this practice."
    );
  }

  await updateDoc(practiceRef, {
    status: "archived",
    updatedAt: serverTimestamp(),
  });

  return true;
};

// =====================================
// DELETE GRAMMAR PRACTICE
// =====================================

export const deleteGrammarPractice = async (practiceId) => {
  const currentUser = await verifyTeacher();

  if (!practiceId) {
    throw new Error("A valid grammar practice ID is required.");
  }

  const practiceRef = doc(
    db,
    PRACTICE_COLLECTION,
    practiceId
  );

  const practiceSnapshot = await getDoc(practiceRef);

  if (!practiceSnapshot.exists()) {
    throw new Error("Grammar practice not found.");
  }

  if (practiceSnapshot.data().createdBy !== currentUser.uid) {
    throw new Error(
      "You are not authorized to delete this practice."
    );
  }

  await deleteDoc(practiceRef);

  return true;
};
