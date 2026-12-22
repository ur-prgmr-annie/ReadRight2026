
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
  deleteDoc
} from "firebase/firestore";

import { auth, db } from "./firebase";

const MATERIALS_COLLECTION = "readingMaterials";

const VALID_DIFFICULTIES = [
  "beginner",
  "intermediate",
  "advanced"
];

const VALID_MATERIAL_STATUSES = [
  "draft",
  "published",
  "archived"
];

const VALID_FILE_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png"
];

const MAX_FILE_SIZE = 15 * 1024 * 1024;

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
// VERIFY ACTIVE TEACHER
// =====================================

const verifyTeacher = async (teacherId) => {
  getAuthenticatedUser(teacherId);

  const teacherRef = doc(db, "users", teacherId);
  const teacherSnapshot = await getDoc(teacherRef);

  if (
    !teacherSnapshot.exists() ||
    teacherSnapshot.data().role !== "teacher" ||
    teacherSnapshot.data().status !== "active"
  ) {
    throw new Error("Only approved teachers can manage reading materials.");
  }

  return teacherSnapshot.data();
};

// =====================================
// VALIDATE CLOUDINARY FILE DATA
// =====================================

const validateUploadedFile = (materialData) => {
  const {
    fileUrl,
    filePublicId,
    fileName,
    fileType,
    fileSize,
    resourceType
  } = materialData;

  const hasFile = Boolean(fileUrl || filePublicId || fileName || fileType);

  if (!hasFile) {
    return;
  }

  if (
    !fileUrl ||
    !filePublicId ||
    !fileName ||
    !fileType ||
    !Number.isFinite(Number(fileSize)) ||
    Number(fileSize) <= 0
  ) {
    throw new Error("Uploaded file information is incomplete.");
  }

  if (!VALID_FILE_TYPES.includes(fileType)) {
    throw new Error("Unsupported reading material file type.");
  }

  if (Number(fileSize) > MAX_FILE_SIZE) {
    throw new Error("File size must not exceed 15 MB.");
  }

  if (!["image", "raw"].includes(resourceType)) {
    throw new Error("Invalid uploaded file resource type.");
  }
};

// =====================================
// VALIDATE MATERIAL DATA
// =====================================

const validateMaterial = (materialData) => {
  const {
    title,
    description,
    content,
    gradeLevel,
    difficulty
  } = materialData;

  if (!title?.trim()) {
    throw new Error("Material title is required.");
  }

  if (!description?.trim()) {
    throw new Error("Material description is required.");
  }

  if (!content?.trim()) {
    throw new Error("Reading material content is required.");
  }

  if (!gradeLevel) {
    throw new Error("Please select a grade level.");
  }

  if (!["Grade 7", "Grade 8", "Grade 9", "Grade 10"].includes(gradeLevel)) {
    throw new Error("Invalid grade level.");
  }

  if (!VALID_DIFFICULTIES.includes(difficulty)) {
    throw new Error("Invalid difficulty level.");
  }

  validateUploadedFile(materialData);
};

// =====================================
// FORMAT MATERIAL DATA
// =====================================

const formatMaterial = (materialDoc) => ({
  id: materialDoc.id,
  ...materialDoc.data()
});

// =====================================
// CREATE READING MATERIAL
// =====================================

export const createReadingMaterial = async (
  teacherId,
  materialData
) => {
  await verifyTeacher(teacherId);

  validateMaterial(materialData);

  const status = materialData.status || "draft";

  if (!VALID_MATERIAL_STATUSES.includes(status)) {
    throw new Error("Invalid material status.");
  }

  const materialRef = doc(
    collection(db, MATERIALS_COLLECTION)
  );

  const newMaterial = {
    title: materialData.title.trim(),
    author: materialData.author?.trim() || "",
    source: materialData.source?.trim() || "",
    description: materialData.description.trim(),
    content: materialData.content.trim(),

    gradeLevel: materialData.gradeLevel,
    difficulty: materialData.difficulty,
    genre: materialData.genre?.trim() || "",

    competencies: Array.isArray(materialData.competencies)
      ? materialData.competencies
      : [],

    estimatedReadingTime:
      Number(materialData.estimatedReadingTime) || 0,

    imageUrl: materialData.imageUrl || "",

    // CLOUDINARY FILE INFORMATION
    fileUrl: materialData.fileUrl || "",
    filePublicId: materialData.filePublicId || "",
    fileName: materialData.fileName || "",
    fileType: materialData.fileType || "",
    fileSize: Number(materialData.fileSize) || 0,
    resourceType: materialData.resourceType || "",

    status,
    createdBy: teacherId,

    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  await setDoc(materialRef, newMaterial);

  return {
    id: materialRef.id,
    ...newMaterial
  };
};

// =====================================
// GET TEACHER READING MATERIALS
// =====================================

export const getTeacherMaterials = async (teacherId) => {
  await verifyTeacher(teacherId);

  const materialsQuery = query(
    collection(db, MATERIALS_COLLECTION),
    where("createdBy", "==", teacherId),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(materialsQuery);

  return snapshot.docs.map(formatMaterial);
};

// =====================================
// GET ALL PUBLISHED READING MATERIALS
// =====================================

export const getPublishedMaterials = async () => {
  if (!auth.currentUser) {
    throw new Error("You must be logged in.");
  }

  const materialsQuery = query(
    collection(db, MATERIALS_COLLECTION),
    where("status", "==", "published"),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(materialsQuery);

  return snapshot.docs.map(formatMaterial);
};

// =====================================
// GET MATERIAL BY ID
// =====================================

export const getMaterialById = async (materialId) => {
  if (!auth.currentUser) {
    throw new Error("You must be logged in.");
  }

  if (!materialId || typeof materialId !== "string") {
    throw new Error("A valid material ID is required.");
  }

  const materialRef = doc(
    db,
    MATERIALS_COLLECTION,
    materialId
  );

  const materialSnapshot = await getDoc(materialRef);

  if (!materialSnapshot.exists()) {
    throw new Error("Reading material not found.");
  }

  const material = {
    id: materialSnapshot.id,
    ...materialSnapshot.data()
  };

  if (
    material.status !== "published" &&
    material.createdBy !== auth.currentUser.uid
  ) {
    throw new Error("You are not authorized to view this material.");
  }

  return material;
};

// =====================================
// UPDATE READING MATERIAL
// =====================================

export const updateReadingMaterial = async (
  teacherId,
  materialId,
  updates
) => {
  await verifyTeacher(teacherId);

  if (!materialId || typeof materialId !== "string") {
    throw new Error("A valid material ID is required.");
  }

  if (!updates || typeof updates !== "object") {
    throw new Error("Material updates are required.");
  }

  const materialRef = doc(
    db,
    MATERIALS_COLLECTION,
    materialId
  );

  const materialSnapshot = await getDoc(materialRef);

  if (!materialSnapshot.exists()) {
    throw new Error("Reading material not found.");
  }

  const existingMaterial = materialSnapshot.data();

  if (existingMaterial.createdBy !== teacherId) {
    throw new Error("You are not authorized to edit this material.");
  }

  const allowedFields = [
    "title",
    "author",
    "source",
    "description",
    "content",
    "gradeLevel",
    "difficulty",
    "genre",
    "competencies",
    "estimatedReadingTime",
    "imageUrl",
    "status",

    // CLOUDINARY FILE INFORMATION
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
      safeUpdates[key] = updates[key];
    }
  });

  if (Object.keys(safeUpdates).length === 0) {
    throw new Error("No valid material updates provided.");
  }

  const updatedMaterial = {
    ...existingMaterial,
    ...safeUpdates
  };

  validateMaterial(updatedMaterial);

  if (!VALID_MATERIAL_STATUSES.includes(updatedMaterial.status)) {
    throw new Error("Invalid material status.");
  }

  if (!Array.isArray(updatedMaterial.competencies)) {
    throw new Error("Competencies must be a list.");
  }

  safeUpdates.updatedAt = serverTimestamp();

  await updateDoc(materialRef, safeUpdates);

  return true;
};

// =====================================
// PUBLISH READING MATERIAL
// =====================================

export const publishReadingMaterial = async (
  teacherId,
  materialId
) => {
  return updateReadingMaterial(teacherId, materialId, {
    status: "published"
  });
};

// =====================================
// ARCHIVE READING MATERIAL
// =====================================

export const archiveReadingMaterial = async (
  teacherId,
  materialId
) => {
  return updateReadingMaterial(teacherId, materialId, {
    status: "archived"
  });
};

// =====================================
// DELETE READING MATERIAL
// =====================================

export const deleteReadingMaterial = async (
  teacherId,
  materialId
) => {
  await verifyTeacher(teacherId);

  if (!materialId || typeof materialId !== "string") {
    throw new Error("A valid material ID is required.");
  }

  const materialRef = doc(
    db,
    MATERIALS_COLLECTION,
    materialId
  );

  const materialSnapshot = await getDoc(materialRef);

  if (!materialSnapshot.exists()) {
    throw new Error("Reading material not found.");
  }

  if (materialSnapshot.data().createdBy !== teacherId) {
    throw new Error("You are not authorized to delete this material.");
  }

  await deleteDoc(materialRef);

  return true;
};
