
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


export const authenticateUser = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    const user = userCredential.user;

    const profile = await getUserProfile(user.uid);

    if (!profile) {
      await signOut(auth);

      throw new Error(
        "Your account profile could not be found. Please contact the administrator."
      );
    }

    const allowedRoles = ["student", "teacher", "admin"];

    if (!allowedRoles.includes(profile.role)) {
      await signOut(auth);

      throw new Error(
        "Your account has an invalid role. Please contact the administrator."
      );
    }

    if (profile.status === "pending") {
      await signOut(auth);

      const error = new Error(
        "Your teacher registration is awaiting administrator approval."
      );

      error.code = "auth/account-pending";
      throw error;
    }

    if (profile.status === "rejected") {
      await signOut(auth);

      const error = new Error(
        "Your registration was not approved. Please contact the administrator."
      );

      error.code = "auth/account-rejected";
      throw error;
    }

    if (profile.status === "suspended") {
      await signOut(auth);

      const error = new Error(
        "Your account has been suspended. Please contact the administrator."
      );

      error.code = "auth/account-suspended";
      throw error;
    }

    if (profile.status !== "active") {
      await signOut(auth);

      throw new Error(
        "Your account status is invalid. Please contact the administrator."
      );
    }

    return {
      user,
      profile,
      role: profile.role
    };

  } catch (error) {
    console.error("Authentication error:", error);
    throw error;
  }
};

// Keep this function for compatibility with existing components.
export const loginStudent = async (email, password) => {
  const result = await authenticateUser(email, password);

  if (result.role !== "student") {
    await signOut(auth);

    throw new Error(
      "This account is not registered as a Student account."
    );
  }

  return {
    user: result.user,
    profile: result.profile
  };
};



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

export const registerTeacher = async (teacherData) => {
  let userCredential = null;

  try {
    userCredential = await createUserWithEmailAndPassword(
      auth,
      teacherData.email.trim(),
      teacherData.password
    );

    const user = userCredential.user;

    await createTeacherProfile(user.uid, {
      firstName: teacherData.firstName,
      lastName: teacherData.lastName,
      email: teacherData.email.trim(),
      schoolName: teacherData.schoolName,
      position: teacherData.position
    });

    // Registration is pending, so do not leave the teacher signed in.
    await signOut(auth);

    return {
      uid: user.uid,
      email: user.email,
      status: "pending"
    };
  } catch (error) {
    console.error("Teacher registration failed:", error);

    // Remove the newly created Authentication account if
    // the Firestore profile could not be created.
    if (userCredential?.user) {
      try {
        await deleteUser(userCredential.user);
      } catch (cleanupError) {
        console.error("Unable to clean up incomplete account:", cleanupError);

        try {
          await signOut(auth);
        } catch (signOutError) {
          console.error("Unable to sign out after registration error:", signOutError);
        }
      }
    }

    throw error;
  }
};
