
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
} from "firebase/firestore";

import { auth, db } from "./firebase";

const PROGRESS_COLLECTION = "grammarProgress";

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
    throw new Error("Only active students can save learning progress.");
  }

  return currentUser;
};

// =====================================
// GET STUDENT LESSON PROGRESS
// =====================================

export const getGrammarLessonProgress = async (lessonId) => {
  const currentUser = await verifyStudent();

  if (!lessonId) {
    throw new Error("A valid lesson ID is required.");
  }

  const progressId = `${currentUser.uid}_${lessonId}`;

  const progressRef = doc(
    db,
    PROGRESS_COLLECTION,
    progressId
  );

  const progressSnapshot = await getDoc(progressRef);

  if (!progressSnapshot.exists()) {
    return null;
  }

  return {
    id: progressSnapshot.id,
    ...progressSnapshot.data(),
  };
};

// =====================================
// START GRAMMAR LESSON
// =====================================

export const startGrammarLesson = async (lessonId) => {
  const currentUser = await verifyStudent();

  if (!lessonId) {
    throw new Error("A valid lesson ID is required.");
  }

  const lessonRef = doc(db, "grammarLessons", lessonId);
  const lessonSnapshot = await getDoc(lessonRef);

  if (
    !lessonSnapshot.exists() ||
    lessonSnapshot.data().status !== "published"
  ) {
    throw new Error("This grammar lesson is unavailable.");
  }

  const progressId = `${currentUser.uid}_${lessonId}`;

  const progressRef = doc(
    db,
    PROGRESS_COLLECTION,
    progressId
  );

  const progressSnapshot = await getDoc(progressRef);

  if (progressSnapshot.exists()) {
    const existingProgress = progressSnapshot.data();

    if (existingProgress.status === "completed") {
      return existingProgress;
    }

    await updateDoc(progressRef, {
      status: "in-progress",
      lastAccessedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      ...existingProgress,
      status: "in-progress",
    };
  }

  const newProgress = {
    studentId: currentUser.uid,
    lessonId,
    status: "in-progress",
    progress: 0,
    startedAt: serverTimestamp(),
    lastAccessedAt: serverTimestamp(),
    completedAt: null,
    updatedAt: serverTimestamp(),
  };

  await setDoc(progressRef, newProgress);

  return {
    id: progressId,
    ...newProgress,
  };
};

// =====================================
// COMPLETE GRAMMAR LESSON
// =====================================

export const completeGrammarLesson = async (lessonId) => {
  const currentUser = await verifyStudent();

  if (!lessonId) {
    throw new Error("A valid lesson ID is required.");
  }

  const progressId = `${currentUser.uid}_${lessonId}`;

  const progressRef = doc(
    db,
    PROGRESS_COLLECTION,
    progressId
  );

  const progressSnapshot = await getDoc(progressRef);

  if (!progressSnapshot.exists()) {
    throw new Error("Please start the lesson before completing it.");
  }

  const existingProgress = progressSnapshot.data();

  if (existingProgress.studentId !== currentUser.uid) {
    throw new Error("You are not authorized to update this progress.");
  }

  await updateDoc(progressRef, {
    status: "completed",
    progress: 100,
    completedAt: serverTimestamp(),
    lastAccessedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return true;
};

// =====================================
// GET ALL STUDENT GRAMMAR PROGRESS
// =====================================

export const getStudentGrammarProgress = async () => {
  const currentUser = await verifyStudent();

  const progressQuery = query(
    collection(db, PROGRESS_COLLECTION),
    where("studentId", "==", currentUser.uid)
  );

  const snapshot = await getDocs(progressQuery);

  return snapshot.docs.map((progressDoc) => ({
    id: progressDoc.id,
    ...progressDoc.data(),
  }));
};
