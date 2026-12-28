
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  runTransaction,
} from "firebase/firestore";

import { auth, db } from "./firebase";
import { apiFetch } from "../apiClient";

const PRACTICE_COLLECTION = "grammarPracticeAttempts";

const fetchPracticeLeaderboard = async (path, userId = null) => {
  if (!auth.currentUser || (userId && auth.currentUser.uid !== userId)) {
    throw new Error("You are not authorized to view this ranking.");
  }
  const token = await auth.currentUser.getIdToken();
  const response = await apiFetch(path, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 404) {
    throw new Error("The grammar practice ranking route is not deployed on the API server yet.");
  }
  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to load the grammar practice ranking.");
  }
  return result;
};

export const getStudentGrammarPracticeLeaderboard = () =>
  fetchPracticeLeaderboard("/api/student/grammar-practice/leaderboard");

export const getTeacherGrammarPracticeLeaderboard = (teacherId) =>
  fetchPracticeLeaderboard("/api/teacher/grammar-practice/leaderboard", teacherId);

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
  if (!attemptData || typeof attemptData !== "object") throw new Error("Invalid practice data.");
  const { practiceId, practiceTitle, category, difficulty, totalQuestions, correctAnswers, incorrectAnswers, score, answers } = attemptData;
  if (!practiceId || typeof practiceId !== "string") throw new Error("A valid practice is required.");
  if (!category || typeof category !== "string") throw new Error("Practice category is required.");
  if (!Number.isInteger(totalQuestions) || totalQuestions <= 0) throw new Error("Invalid total number of questions.");
  if (!Number.isInteger(correctAnswers) || correctAnswers < 0 || correctAnswers > totalQuestions) throw new Error("Invalid number of correct answers.");
  if (incorrectAnswers !== totalQuestions - correctAnswers) throw new Error("Practice answer totals do not match.");
  const calculatedScore = Math.round((correctAnswers / totalQuestions) * 100);
  if (score !== calculatedScore) throw new Error("Invalid practice score.");

  const attemptsQuery = query(collection(db, PRACTICE_COLLECTION), where("studentId", "==", currentUser.uid));
  const priorAttemptsSnapshot = await getDocs(attemptsQuery);
  const priorAttempts = priorAttemptsSnapshot.docs
    .map((attemptDoc) => ({ id: attemptDoc.id, ...attemptDoc.data() }))
    .filter((attempt) => attempt.practiceId === practiceId);
  const priorBest = priorAttempts.reduce((best, attempt) => !best || Number(attempt.score) > Number(best.score) ? attempt : best, null);
  const attemptRef = doc(collection(db, PRACTICE_COLLECTION));
  const progressRef = doc(db, "grammarPracticeProgress", `${currentUser.uid}_${practiceId}`);

  return runTransaction(db, async (transaction) => {
    const progressSnapshot = await transaction.get(progressRef);
    const savedProgress = progressSnapshot.exists() ? progressSnapshot.data() : null;
    const attemptCount = savedProgress?.attemptCount ?? priorAttempts.length;
    if (attemptCount >= 3) throw new Error("You have used all 3 attempts for this practice.");

    const previousBestId = savedProgress?.bestAttemptId || priorBest?.id || "";
    const previousBestScore = savedProgress?.bestScore ?? Number(priorBest?.score ?? -1);
    const isBest = calculatedScore > previousBestScore;
    const previousBestRef = previousBestId && isBest ? doc(db, PRACTICE_COLLECTION, previousBestId) : null;
    if (previousBestRef) await transaction.get(previousBestRef);

    const attemptNumber = attemptCount + 1;
    const practiceAttempt = {
      studentId: currentUser.uid,
      practiceId,
      practiceTitle: practiceTitle || category,
      category,
      difficulty: difficulty || "Beginner",
      totalQuestions,
      correctAnswers,
      incorrectAnswers,
      score: calculatedScore,
      answers: Array.isArray(answers) ? answers : [],
      attemptNumber,
      isBest,
      status: "completed",
      completedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    };

    if (previousBestRef && isBest) transaction.update(previousBestRef, { isBest: false });
    transaction.set(attemptRef, practiceAttempt);
    transaction.set(progressRef, {
      studentId: currentUser.uid,
      practiceId,
      attemptCount: attemptNumber,
      bestScore: isBest ? calculatedScore : previousBestScore,
      bestAttemptId: isBest ? attemptRef.id : previousBestId,
      updatedAt: serverTimestamp(),
    });
    return { id: attemptRef.id, ...practiceAttempt, bestScore: isBest ? calculatedScore : previousBestScore };
  });
};
// =====================================
// GET STUDENT PRACTICE HISTORY
// =====================================

export const getTeacherGrammarPracticeAttempts = async (teacherId, studentIds = []) => {
  if (!auth.currentUser || auth.currentUser.uid !== teacherId) {
    throw new Error("You are not authorized to view these practice results.");
  }

  const teacherSnapshot = await getDoc(doc(db, "users", teacherId));
  const teacher = teacherSnapshot.exists() ? teacherSnapshot.data() : null;
  if (teacher?.role !== "teacher" || teacher.status !== "active") {
    throw new Error("Only active teachers can view practice results.");
  }

  const ids = [...new Set(studentIds.filter((studentId) => typeof studentId === "string" && studentId))];
  const batches = [];
  for (let index = 0; index < ids.length; index += 30) {
    batches.push(ids.slice(index, index + 30));
  }
  const snapshots = await Promise.all(batches.map((batch) =>
    getDocs(query(collection(db, PRACTICE_COLLECTION), where("studentId", "in", batch)))
  ));

  return snapshots.flatMap((snapshot) => snapshot.docs.map((practiceDoc) => ({
    id: practiceDoc.id,
    ...practiceDoc.data()
  })));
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

  const bestAttemptByPractice = new Map();
  const countsByPractice = new Map();
  attempts.forEach((attempt) => {
    const key = attempt.practiceId || attempt.practiceTitle || attempt.category;
    countsByPractice.set(key, (countsByPractice.get(key) || 0) + 1);
    const currentBest = bestAttemptByPractice.get(key);
    if (!currentBest || Number(attempt.score) >= Number(currentBest.score)) {
      bestAttemptByPractice.set(key, attempt);
    }
  });

  const seenByPractice = new Map();
  return attempts.map((attempt) => {
    const key = attempt.practiceId || attempt.practiceTitle || attempt.category;
    const seen = seenByPractice.get(key) || 0;
    seenByPractice.set(key, seen + 1);
    return {
      ...attempt,
      attemptNumber: attempt.attemptNumber || countsByPractice.get(key) - seen,
      isBest: bestAttemptByPractice.get(key)?.id === attempt.id
    };
  });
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
