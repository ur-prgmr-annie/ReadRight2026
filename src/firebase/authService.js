
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  deleteUser
} from "firebase/auth";

import { auth } from "./firebase";
import {
  createStudentProfile,
  getUserProfile
} from "./userService";

// ========================================
// STUDENT REGISTRATION
// ========================================
export const registerStudent = async (formData) => {
  let userCredential = null;

  try {
    const {
      firstName,
      lastName,
      email,
      password,
      gradeLevel,
      section
    } = formData;

    if (
      !firstName?.trim() ||
      !lastName?.trim() ||
      !email?.trim() ||
      !password ||
      !gradeLevel
    ) {
      throw new Error("Please complete all required fields.");
    }

    if (password.length < 8) {
      throw new Error("Password must contain at least 8 characters.");
    }

    // Create Firebase Authentication account
    userCredential = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    const user = userCredential.user;

    // Create corresponding Firestore profile
    await createStudentProfile(user.uid, {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: user.email,
      gradeLevel,
      section: section || ""
    });

    return {
      uid: user.uid,
      email: user.email,
      role: "student"
    };

  } catch (error) {
    // Remove the newly created Auth account if profile
    // creation fails, avoiding an incomplete registration.
    if (userCredential?.user) {
      try {
        await deleteUser(userCredential.user);
      } catch (cleanupError) {
        console.error("Registration cleanup failed:", cleanupError);
      }
    }

    console.error("Student registration error:", error);
    throw error;
  }
};

// ========================================
// STUDENT LOGIN
// ========================================
export const loginStudent = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    const user = userCredential.user;

    // Retrieve the user's Firestore profile
    const profile = await getUserProfile(user.uid);

    // Check whether a student profile exists
    if (!profile || profile.role !== "student") {
      await signOut(auth);

      throw new Error(
        "This account is not registered as a Student account."
      );
    }

    // Check account status
    if (profile.status !== "active") {
      await signOut(auth);

      throw new Error(
        "Your account is not active. Please contact the administrator."
      );
    }

    return {
      user,
      profile
    };

  } catch (error) {
    console.error("Student login error:", error);
    throw error;
  }
};

// ========================================
// LOGOUT
// ========================================
export const logoutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Logout error:", error);
    throw error;
  }
};

// ========================================
// PASSWORD RESET
// ========================================
export const resetUserPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email.trim());
    return true;
  } catch (error) {
    console.error("Password reset error:", error);
    throw error;
  }
};
