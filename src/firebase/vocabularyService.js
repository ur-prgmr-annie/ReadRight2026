import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db } from "./firebase";

const COLLECTION = "vocabularyWords";

const requireStudent = async (studentId) => {
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in to use your vocabulary notebook.");
  if (studentId && user.uid !== studentId) throw new Error("You can only access your own vocabulary notebook.");
  const profile = await getDoc(doc(db, "users", user.uid));
  if (!profile.exists() || profile.data().role !== "student" || profile.data().status !== "active") {
    throw new Error("Only active student accounts can use the vocabulary notebook.");
  }
  return user;
};

export const getStudentVocabularyWords = async (studentId) => {
  const user = await requireStudent(studentId);
  const snapshot = await getDocs(query(collection(db, COLLECTION), where("studentId", "==", user.uid)));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() })).sort((a, b) => {
    const dateA = a.createdAt?.toMillis?.() || 0;
    const dateB = b.createdAt?.toMillis?.() || 0;
    return dateB - dateA;
  });
};

export const addStudentVocabularyWord = async (studentId, wordData) => {
  const user = await requireStudent(studentId);
  const word = wordData?.word?.trim();
  const meaning = wordData?.meaning?.trim();
  if (!word || !meaning) throw new Error("A word and meaning are required.");

  const existing = await getDocs(query(collection(db, COLLECTION), where("studentId", "==", user.uid)));
  if (existing.docs.some((item) => String(item.data().word || "").toLocaleLowerCase() === word.toLocaleLowerCase())) {
    throw new Error("This word is already in your notebook.");
  }

  const entry = {
    studentId: user.uid,
    word,
    pronunciation: wordData.pronunciation?.trim() || "",
    type: wordData.type || "Noun",
    meaning,
    example: wordData.example?.trim() || "",
    category: wordData.category || "General",
    learned: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const reference = await addDoc(collection(db, COLLECTION), entry);
  return { id: reference.id, ...entry, createdAt: new Date() };
};

export const setStudentVocabularyLearned = async (studentId, wordId, learned) => {
  const user = await requireStudent(studentId);
  if (!wordId || typeof learned !== "boolean") throw new Error("Valid word details are required.");
  const reference = doc(db, COLLECTION, wordId);
  const snapshot = await getDoc(reference);
  if (!snapshot.exists() || snapshot.data().studentId !== user.uid) throw new Error("Vocabulary word not found in your notebook.");
  await updateDoc(reference, { learned, updatedAt: serverTimestamp() });
  return true;
};

export const deleteStudentVocabularyWord = async (studentId, wordId) => {
  const user = await requireStudent(studentId);
  if (!wordId) throw new Error("A vocabulary word is required.");
  const reference = doc(db, COLLECTION, wordId);
  const snapshot = await getDoc(reference);
  if (!snapshot.exists() || snapshot.data().studentId !== user.uid) throw new Error("Vocabulary word not found in your notebook.");
  await deleteDoc(reference);
  return true;
};
