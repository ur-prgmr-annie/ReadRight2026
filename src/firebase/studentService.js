
import {
  collection,
  doc,
  getDocs,
  query,
  where,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "./firebase";

// ========================================
// ADMIN ACCESS VALIDATION
// ========================================

const verifyAdminAccess = async () => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("You must be logged in to perform this action.");
  }

  const tokenResult = await currentUser.getIdTokenResult(true);

  if (tokenResult.claims.admin !== true) {
    throw new Error("Administrator access is required.");
  }

  return currentUser;
};

// ========================================
// GET ALL REGISTERED STUDENTS
// ========================================

export const getAdminStudents = async () => {
  try {
    await verifyAdminAccess();

    const studentsQuery = query(
      collection(db, "users"),
      where("role", "==", "student")
    );

    const snapshot = await getDocs(studentsQuery);

    const students = snapshot.docs.map((studentDoc) => {
      const data = studentDoc.data();

      const enrollmentDate = data.createdAt?.toDate
        ? data.createdAt.toDate()
        : null;

      return {
        id: studentDoc.id,
        firstName: data.firstName || "",
        lastName: data.lastName || "",
        name: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
        email: data.email || "",
        gradeLevel: data.gradeLevel || "",
        section: data.section || "",
        status: data.status || "active",
        enrollmentDate,
        createdAt: data.createdAt || null,
        updatedAt: data.updatedAt || null,
        phone: data.phone || "",
        address: data.address || "",
        profilePicture: data.profilePicture || "",
      };
    });

    // Sort newest registrations first.
    students.sort((a, b) => {
      const dateA = a.enrollmentDate?.getTime() || 0;
      const dateB = b.enrollmentDate?.getTime() || 0;

      return dateB - dateA;
    });

    return students;
  } catch (error) {
    console.error("Error retrieving students:", error);
    throw error;
  }
};

// ========================================
// UPDATE STUDENT ACCOUNT STATUS
// ========================================

export const updateStudentStatus = async (studentId, status) => {
  try {
    await verifyAdminAccess();

    const allowedStatuses = ["active", "suspended"];

    if (!allowedStatuses.includes(status)) {
      throw new Error("Invalid student account status.");
    }

    if (!studentId) {
      throw new Error("Student ID is required.");
    }

    const studentRef = doc(db, "users", studentId);

    await updateDoc(studentRef, {
      status,
      updatedAt: serverTimestamp(),
    });

    return true;
  } catch (error) {
    console.error("Error updating student status:", error);
    throw error;
  }
};

// ========================================
// UPDATE STUDENT PROFILE
// ========================================

export const updateStudentProfile = async (studentId, profileData) => {
  try {
    await verifyAdminAccess();

    if (!studentId) {
      throw new Error("Student ID is required.");
    }

    const allowedFields = [
      "firstName",
      "lastName",
      "gradeLevel",
      "section",
      "phone",
      "address",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (profileData[field] !== undefined) {
        updates[field] = profileData[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      throw new Error("No valid student information was provided.");
    }

    updates.updatedAt = serverTimestamp();

    const studentRef = doc(db, "users", studentId);

    await updateDoc(studentRef, updates);

    return true;
  } catch (error) {
    console.error("Error updating student profile:", error);
    throw error;
  }
};
