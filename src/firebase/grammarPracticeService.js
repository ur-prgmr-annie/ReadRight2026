
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { auth, db } from "./firebase";

const PRACTICE_COLLECTION = "grammarPracticeAttempts";

// =====================================
// VERIFY AUTHENTICATED STUDENT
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
    throw new Error("Only active students can access practice results.");
  }

  return currentUser;
};

// =====================================
// SAVE GRAMMAR PRACTICE ATTEMPT
// =====================================

export const saveGrammarPracticeAttempt = async (attemptData) => {
  const currentUser = await verifyStudent();

  if (!attemptData || typeof attemptData !== "object") {
    throw new Error("Invalid practice data.");
  }

  const {
    practiceId,
    practiceTitle,
    category,
    difficulty,
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    score,
    answers,
  } = attemptData;

  if (!category || typeof category !== "string") {
    throw new Error("Practice category is required.");
  }

  if (
    !Number.isInteger(totalQuestions) ||
    totalQuestions <= 0
  ) {
    throw new Error("Invalid total number of questions.");
  }

  if (
    !Number.isInteger(correctAnswers) ||
    correctAnswers < 0 ||
    correctAnswers > totalQuestions
  ) {
    throw new Error("Invalid number of correct answers.");
  }

  if (incorrectAnswers !== totalQuestions - correctAnswers) {
    throw new Error("Practice answer totals do not match.");
  }

  const calculatedScore = Math.round(
    (correctAnswers / totalQuestions) * 100
  );

  if (score !== calculatedScore) {
    throw new Error("Invalid practice score.");
  }

  const attemptId = doc(
    collection(db, PRACTICE_COLLECTION)
  ).id;

  const attemptRef = doc(
    db,
    PRACTICE_COLLECTION,
    attemptId
  );

  const practiceAttempt = {
    studentId: currentUser.uid,

    // Practice information
    practiceId: practiceId || "",
    practiceTitle: practiceTitle || category,
    category,
    difficulty: difficulty || "Beginner",

    // Results
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    score: calculatedScore,
    answers: Array.isArray(answers) ? answers : [],

    // Status and timestamps
    status: "completed",
    completedAt: serverTimestamp(),
    createdAt: serverTimestamp(),
  };

  await setDoc(attemptRef, practiceAttempt);

  return {
    id: attemptId,
    ...practiceAttempt,
  };
};

// =====================================
// GET STUDENT PRACTICE HISTORY
// =====================================

export const getStudentGrammarPracticeHistory = async () => {
  const currentUser = await verifyStudent();

  const practiceQuery = query(
    collection(db, PRACTICE_COLLECTION),
    where("studentId", "==", currentUser.uid)
  );

  const snapshot = await getDocs(practiceQuery);

  const attempts = snapshot.docs.map((practiceDoc) => ({
    id: practiceDoc.id,
    ...practiceDoc.data(),
  }));

  // Sort newest attempts first
  attempts.sort((a, b) => {
    const dateA = a.completedAt?.toMillis?.() || 0;
    const dateB = b.completedAt?.toMillis?.() || 0;

    return dateB - dateA;
  });

  return attempts;
};

// =====================================
// GET SINGLE PRACTICE ATTEMPT
// =====================================

export const getGrammarPracticeAttempt = async (attemptId) => {
  const currentUser = await verifyStudent();

  if (!attemptId) {
    throw new Error("A valid practice attempt ID is required.");
  }

  const attemptRef = doc(
    db,
    PRACTICE_COLLECTION,
    attemptId
  );

  const attemptSnapshot = await getDoc(attemptRef);

  if (!attemptSnapshot.exists()) {
    throw new Error("Practice attempt not found.");
  }

  const attemptData = attemptSnapshot.data();

  if (attemptData.studentId !== currentUser.uid) {
    throw new Error("You are not authorized to view this attempt.");
  }

  return {
    id: attemptSnapshot.id,
    ...attemptData,
  };
};
