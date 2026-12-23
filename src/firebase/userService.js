
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp
} from "firebase/firestore";

import { db } from "./firebase";

// ========================================
// CREATE STUDENT PROFILE
// ========================================
export const createStudentProfile = async (uid, profileData) => {
  try {
    const userRef = doc(db, "users", uid);

    const userData = {
      firstName: profileData.firstName,
      lastName: profileData.lastName,
      email: profileData.email,
      role: "student",
      gradeLevel: profileData.gradeLevel || "",
      section: profileData.section || "",
      status: "active",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    await setDoc(userRef, userData);

    return userData;
  } catch (error) {
    console.error("Error creating student profile:", error);
    throw error;
  }
};

// ========================================
// CREATE TEACHER PROFILE
// ========================================
export const createTeacherProfile = async (uid, profileData) => {
  try {
    const userRef = doc(db, "users", uid);

    const userData = {
      firstName: profileData.firstName,
      lastName: profileData.lastName,
      email: profileData.email,
      role: "teacher",
      schoolName: profileData.schoolName,
      position: profileData.position,
      status: "pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    await setDoc(userRef, userData);

    return userData;
  } catch (error) {
    console.error("Error creating teacher profile:", error);
    throw error;
  }
};

// ========================================
// GET USER PROFILE
// ========================================
export const getUserProfile = async (uid) => {
  try {
    const userRef = doc(db, "users", uid);
    const userSnapshot = await getDoc(userRef);

    if (userSnapshot.exists()) {
      return {
        id: userSnapshot.id,
        ...userSnapshot.data()
      };
    }

    return null;
  } catch (error) {
    console.error("Error retrieving user profile:", error);
    throw error;
  }
};

// ========================================
// UPDATE USER PROFILE
// ========================================
export const updateUserProfile = async (uid, profileData) => {
  try {
    if (!uid || !profileData) {
      throw new Error("User ID and profile data are required.");
    }

    const userRef = doc(db, "users", uid);

    const allowedFields = [
      "firstName",
      "lastName",
      "phone",
      "birthday",
      "address",
      "bio",
      "profilePicture"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (profileData[field] !== undefined) {
        updates[field] = profileData[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      throw new Error("No valid profile fields provided.");
    }

    updates.updatedAt = serverTimestamp();

    await updateDoc(userRef, updates);

    return true;
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
};

// ========================================
// CHECK USER ROLE
// ========================================
export const getUserRole = async (uid) => {
  try {
    const userProfile = await getUserProfile(uid);

    return userProfile?.role || null;
  } catch (error) {
    console.error("Error retrieving user role:", error);
    throw error;
  }
};
