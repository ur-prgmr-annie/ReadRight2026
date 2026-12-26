
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  runTransaction,
  updateDoc,
  serverTimestamp
} from "firebase/firestore";

import { auth, db } from "./firebase";
import { apiFetch } from "../apiClient";

const CLASSES_COLLECTION = "classes";
const CLASS_CODES_COLLECTION = "classCodes";
const ENROLLMENTS_COLLECTION = "classEnrollments";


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
// GENERATE ENROLLMENT CODE
// =====================================

const generateEnrollmentCode = () => {
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  return Array.from(
    { length: 6 },
    () => characters[Math.floor(Math.random() * characters.length)]
  ).join("");
};

// =====================================
// CREATE CLASS
// =====================================

export const createClass = async (teacherId, classData) => {
  getAuthenticatedUser(teacherId);

  if (!classData) {
    throw new Error("Class information is required.");
  }

  const { className, gradeLevel, section, schoolYear } = classData;

  if (
    !className?.trim() ||
    !gradeLevel ||
    !section?.trim() ||
    !schoolYear
  ) {
    throw new Error("Please complete all required class information.");
  }

  const teacherRef = doc(db, "users", teacherId);
  const teacherSnapshot = await getDoc(teacherRef);

  if (
    !teacherSnapshot.exists() ||
    teacherSnapshot.data().role !== "teacher" ||
    teacherSnapshot.data().status !== "active"
  ) {
    throw new Error("Only approved teachers can create classes.");
  }

  const classRef = doc(collection(db, CLASSES_COLLECTION));

  for (let attempt = 0; attempt < 5; attempt++) {
    const enrollmentCode = generateEnrollmentCode();

    const codeRef = doc(
      db,
      CLASS_CODES_COLLECTION,
      enrollmentCode
    );

    try {
      await runTransaction(db, async (transaction) => {
        const codeSnapshot = await transaction.get(codeRef);

        if (codeSnapshot.exists()) {
          throw new Error("CODE_ALREADY_EXISTS");
        }

        transaction.set(classRef, {
          teacherId,
          className: className.trim(),
          gradeLevel,
          section: section.trim(),
          schoolYear,
          enrollmentCode,
          status: "active",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });

        transaction.set(codeRef, {
          classId: classRef.id,
          teacherId,
          createdAt: serverTimestamp()
        });
      });

      return {
        id: classRef.id,
        className: className.trim(),
        gradeLevel,
        section: section.trim(),
        schoolYear,
        enrollmentCode
      };

    } catch (error) {
      if (error.message === "CODE_ALREADY_EXISTS") {
        continue;
      }

      throw error;
    }
  }

  throw new Error(
    "Unable to generate a unique class code. Please try again."
  );
};

// =====================================
// GET TEACHER CLASSES
// =====================================

export const getTeacherClasses = async (teacherId) => {
  getAuthenticatedUser(teacherId);

  const classesQuery = query(
    collection(db, CLASSES_COLLECTION),
    where("teacherId", "==", teacherId)
  );

  const snapshot = await getDocs(classesQuery);

  return snapshot.docs.map((classDoc) => ({
    id: classDoc.id,
    ...classDoc.data()
  }));
};

// =====================================
// UPDATE CLASS DETAILS
// =====================================

export const updateClassDetails = async (teacherId, classId, classData) => {
  getAuthenticatedUser(teacherId);

  const className = classData?.className?.trim();
  const section = classData?.section?.trim();
  const gradeLevel = classData?.gradeLevel;
  const schoolYear = classData?.schoolYear?.trim();

  if (!classId || !className || !gradeLevel || !section || !schoolYear) {
    throw new Error("Please complete all required class information.");
  }

  const classRef = doc(db, CLASSES_COLLECTION, classId);
  const classSnapshot = await getDoc(classRef);

  if (!classSnapshot.exists() || classSnapshot.data().teacherId !== teacherId) {
    throw new Error("You cannot edit this class.");
  }

  await updateDoc(classRef, {
    className,
    gradeLevel,
    section,
    schoolYear,
    updatedAt: serverTimestamp()
  });

  return { id: classId, ...classSnapshot.data(), className, gradeLevel, section, schoolYear };
};

// =====================================
// ENROLL STUDENT USING CLASS CODE
// =====================================

export const joinClassByCode = async (studentId, inputCode) => {
  getAuthenticatedUser(studentId);

  if (!inputCode || typeof inputCode !== "string") {
    throw new Error("Please enter a valid class code.");
  }

  const enrollmentCode = inputCode.trim().toUpperCase();

  if (!enrollmentCode) {
    throw new Error("Please enter a class code.");
  }

  const studentRef = doc(db, "users", studentId);

  const codeRef = doc(
    db,
    CLASS_CODES_COLLECTION,
    enrollmentCode
  );

  const existingStudentEnrollments = await getDocs(query(
    collection(db, ENROLLMENTS_COLLECTION),
    where("studentId", "==", studentId)
  ));
  const existingClassIds = new Set(
    existingStudentEnrollments.docs
      .map((enrollmentDoc) => enrollmentDoc.data().classId)
      .filter(Boolean)
  );

  return runTransaction(db, async (transaction) => {
    const studentSnapshot = await transaction.get(studentRef);
    const codeSnapshot = await transaction.get(codeRef);

    if (
      !studentSnapshot.exists() ||
      studentSnapshot.data().role !== "student" ||
      studentSnapshot.data().status !== "active"
    ) {
      throw new Error(
        "Only active student accounts can join classes."
      );
    }

    if (!codeSnapshot.exists()) {
      throw new Error("Invalid class code.");
    }

    const { classId, teacherId } = codeSnapshot.data();

    const classRef = doc(db, CLASSES_COLLECTION, classId);

    const enrollmentRef = doc(
      db,
      ENROLLMENTS_COLLECTION,
      `${classId}_${studentId}`
    );

    const classSnapshot = await transaction.get(classRef);
    const enrollmentSnapshot = await transaction.get(enrollmentRef);

    if (
      !classSnapshot.exists() ||
      classSnapshot.data().status !== "active"
    ) {
      throw new Error("This class is no longer available.");
    }

    if (classSnapshot.data().teacherId !== teacherId) {
      throw new Error("Invalid class enrollment code.");
    }

    if (enrollmentSnapshot.exists() || existingClassIds.has(classId)) {
      throw new Error("This account is already registered in this class.");
    }

    transaction.set(enrollmentRef, {
      classId,
      studentId,
      teacherId,
      enrollmentMethod: "class_code",
      status: "active",
      enrolledAt: serverTimestamp()
    });

    return {
      classId,
      className: classSnapshot.data().className,
      teacherId
    };
  });
};

// =====================================
// MANUALLY ASSIGN STUDENT TO CLASS
// SECURE BACKEND REQUEST
// =====================================

export const assignStudentToClass = async (
  teacherId,
  classId,
  studentId
) => {
  const currentUser = getAuthenticatedUser(teacherId);

  if (!classId || !studentId) {
    throw new Error("Missing class or student information.");
  }

  if (teacherId === studentId) {
    throw new Error("Invalid student selection.");
  }

  const token = await currentUser.getIdToken();

  const response = await apiFetch(
    "/api/teacher/manual-enrollment",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        classId,
        studentId
      })
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Unable to assign student to class."
    );
  }

  return result.enrollment;
};

// =====================================
// GET STUDENTS ENROLLED IN A CLASS
// =====================================

export const getClassEnrollments = async (
  classId,
  teacherId
) => {
  getAuthenticatedUser(teacherId);

  if (!classId) {
    throw new Error("Class ID is required.");
  }

  const classRef = doc(db, CLASSES_COLLECTION, classId);
  const classSnapshot = await getDoc(classRef);

  if (
    !classSnapshot.exists() ||
    classSnapshot.data().teacherId !== teacherId
  ) {
    throw new Error("You cannot access this class.");
  }

  const enrollmentsQuery = query(
    collection(db, ENROLLMENTS_COLLECTION),
    where("classId", "==", classId),
    where("teacherId", "==", teacherId),
    where("status", "==", "active")
  );

  const snapshot = await getDocs(enrollmentsQuery);

  return snapshot.docs.map((enrollmentDoc) => ({
    id: enrollmentDoc.id,
    ...enrollmentDoc.data()
  }));
};

// =====================================
// GET CLASS ROSTER
// SECURE BACKEND REQUEST
// =====================================

export const getClassRoster = async (teacherId, classId) => {
  const currentUser = getAuthenticatedUser(teacherId);

  if (!classId || typeof classId !== "string") {
    throw new Error("A valid class ID is required.");
  }

  const token = await currentUser.getIdToken();

  const response = await apiFetch(
    `/api/teacher/classes/${encodeURIComponent(classId)}/roster`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Unable to retrieve the class roster."
    );
  }

  return result.roster || [];
};

export const removeStudentFromClass = async (
  teacherId,
  classId,
  enrollmentId
) => {
  const currentUser = getAuthenticatedUser(teacherId);
  if (!classId || typeof classId !== "string" || !enrollmentId || typeof enrollmentId !== "string") {
    throw new Error("A valid class and enrollment are required.");
  }
  const token = await currentUser.getIdToken();
  const response = await apiFetch(
    `/api/teacher/classes/${encodeURIComponent(classId)}/enrollments/${encodeURIComponent(enrollmentId)}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    }
  );
  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to remove the student from this class.");
  }
  return true;
};

// =====================================
// GET STUDENT ENROLLED CLASSES
// =====================================

export const getStudentClasses = async (studentId) => {
  getAuthenticatedUser(studentId);

  const enrollmentsQuery = query(
    collection(db, ENROLLMENTS_COLLECTION),
    where("studentId", "==", studentId)
  );

  const enrollmentSnapshot = await getDocs(enrollmentsQuery);

  const activeEnrollments = enrollmentSnapshot.docs.filter(
    (enrollmentDoc) =>
      enrollmentDoc.data().status === "active"
  );

  const enrolledClasses = await Promise.all(
    activeEnrollments.map(async (enrollmentDoc) => {
      const enrollment = enrollmentDoc.data();

      const classRef = doc(
        db,
        CLASSES_COLLECTION,
        enrollment.classId
      );

      // Only retrieve the class document.
      // Students cannot read private teacher user documents.
      const classSnapshot = await getDoc(classRef);

      if (!classSnapshot.exists()) {
        return null;
      }

      const classData = classSnapshot.data();

      if (
        classData.status !== "active" ||
        classData.teacherId !== enrollment.teacherId
      ) {
        return null;
      }

      return {
        id: classSnapshot.id,
        ...classData,
        teacherName: classData.teacherName || "Teacher",
        enrolledAt: enrollment.enrolledAt || null,
        enrollmentStatus: enrollment.status
      };
    })
  );

  return enrolledClasses
    .filter(Boolean)
    .sort((a, b) => {
      const dateA = a.enrolledAt?.toMillis?.() || 0;
      const dateB = b.enrolledAt?.toMillis?.() || 0;

      return dateB - dateA;
    });
};

// =====================================
// GET ALL STUDENTS UNDER A TEACHER
// COMBINES ROSTERS FROM ALL TEACHER CLASSES
// =====================================

export const getTeacherStudents = async (teacherId) => {
  getAuthenticatedUser(teacherId);

  // Retrieve all classes owned by the teacher.
  const classes = await getTeacherClasses(teacherId);

  if (classes.length === 0) {
    return [];
  }

  // Retrieve the roster of every class.
  const rosterResults = await Promise.all(
    classes.map(async (classItem) => {
      const roster = await getClassRoster(
        teacherId,
        classItem.id
      );

      return roster.map((student) => ({
        ...student,
        classId: classItem.id,
        className: classItem.className,
        classGradeLevel: classItem.gradeLevel,
        classSection: classItem.section
      }));
    })
  );

  const allStudents = rosterResults.flat();

  // Remove duplicate students enrolled in multiple classes.
  const uniqueStudents = new Map();

  allStudents.forEach((student) => {
    const existingStudent = uniqueStudents.get(
      student.studentId
    );

    if (existingStudent) {
      existingStudent.classes.push({
        classId: student.classId,
        className: student.className,
        gradeLevel: student.classGradeLevel,
        section: student.classSection
      });
    } else {
      uniqueStudents.set(student.studentId, {
        ...student,
        classes: [
          {
            classId: student.classId,
            className: student.className,
            gradeLevel: student.classGradeLevel,
            section: student.classSection
          }
        ]
      });
    }
  });

  return Array.from(uniqueStudents.values()).sort(
    (a, b) => a.fullName.localeCompare(b.fullName)
  );
};
