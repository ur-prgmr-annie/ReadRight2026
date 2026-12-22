const cloudinary = require("./cloudinary.cjs");
const multer = require("multer");
const path = require("path");
const { randomUUID } = require("crypto");
const { Readable } = require("stream");
const express = require("express");
const cors = require("cors");
const serviceAccount = require("./serviceAccountKey.json");

const {
  initializeApp,
  applicationDefault
} = require("firebase-admin/app");

const { getAuth } = require("firebase-admin/auth");

const {
  getFirestore,
  FieldValue
} = require("firebase-admin/firestore");

const app = express();
const PORT = 3000;

// ========================================
// FIREBASE ADMIN INITIALIZATION
// ========================================

initializeApp({
  credential: require("firebase-admin/app").cert(serviceAccount),
  projectId: "readright-48e85"
});
const auth = getAuth();
const db = getFirestore();

// ========================================
// MIDDLEWARE
// ========================================

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json({ limit: "10kb" }));
// ========================================
// CLOUDINARY FILE UPLOAD CONFIGURATION
// ========================================

const allowedFiles = {
  ".pdf": ["application/pdf"],
  ".doc": ["application/msword"],
  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ],
  ".jpg": ["image/jpeg"],
  ".jpeg": ["image/jpeg"],
  ".png": ["image/png"]
};

const materialStorage = multer.memoryStorage();

const materialUpload = multer({
  storage: materialStorage,
  limits: {
    fileSize: 15 * 1024 * 1024
  },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const allowedMimeTypes = allowedFiles[extension];

    if (
      !allowedMimeTypes ||
      !allowedMimeTypes.includes(file.mimetype)
    ) {
      return callback(
        new Error("Unsupported file. Upload PDF, DOC, DOCX, JPG, or PNG.")
      );
    }

    callback(null, true);
  }
});

// Handle Multer errors
const uploadMaterialFile = (req, res, next) => {
  materialUpload.single("file")(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const message = error.code === "LIMIT_FILE_SIZE"
        ? "File size must not exceed 15 MB."
        : error.message;

      return res.status(400).json({
        success: false,
        message
      });
    }

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    next();
  });
};
// ========================================
// ADMIN AUTHENTICATION MIDDLEWARE
// ========================================

const verifyAdmin = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required."
      });
    }

    const token = authorization.split(" ")[1];
    const decodedToken = await auth.verifyIdToken(token, true);

    if (decodedToken.admin !== true) {
      return res.status(403).json({
        success: false,
        message: "Administrator access is required."
      });
    }

    const adminDoc = await db
      .collection("users")
      .doc(decodedToken.uid)
      .get();

    if (
      !adminDoc.exists ||
      adminDoc.data().role !== "admin" ||
      adminDoc.data().status !== "active"
    ) {
      return res.status(403).json({
        success: false,
        message: "Your administrator account is not active."
      });
    }

    req.admin = decodedToken;

    next();

  } catch (error) {
    console.error("Admin verification failed:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication session."
    });
  }
};

// ========================================
// APPROVED TEACHER AUTHENTICATION
// ========================================

const verifyTeacher = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required."
      });
    }

    const token = authorization.split(" ")[1];
    const decodedToken = await auth.verifyIdToken(token, true);

    const teacherDoc = await db
      .collection("users")
      .doc(decodedToken.uid)
      .get();

    if (!teacherDoc.exists) {
      return res.status(403).json({
        success: false,
        message: "Teacher profile not found."
      });
    }

    const teacher = teacherDoc.data();

    if (
      teacher.role !== "teacher" ||
      teacher.status !== "active"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only approved and active teachers can perform this action."
      });
    }

    req.teacher = {
      uid: decodedToken.uid
    };

    next();

  } catch (error) {
    console.error("Teacher verification failed:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired authentication session."
    });
  }
};

// ========================================
// SERVER STATUS
// ========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ReadRight API is running.",
    version: "1.1.0"
  });
});

// ========================================
// GET TEACHER APPLICATIONS
// ========================================

app.get(
  "/api/admin/teacher-applications",
  verifyAdmin,
  async (req, res) => {
    try {
      const status = req.query.status || "pending";

      const allowedStatuses = [
        "pending",
        "active",
        "rejected"
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid application status."
        });
      }

      const snapshot = await db
        .collection("users")
        .where("role", "==", "teacher")
        .where("status", "==", status)
        .get();

      const applications = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data()
      }));

      applications.sort((a, b) => {
        const dateA = a.createdAt?.toMillis?.() || 0;
        const dateB = b.createdAt?.toMillis?.() || 0;

        return dateB - dateA;
      });

      return res.status(200).json({
        success: true,
        count: applications.length,
        applications
      });

    } catch (error) {
      console.error("Error retrieving teacher applications:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to retrieve teacher applications."
      });
    }
  }
);

// ========================================
// APPROVE OR REJECT TEACHER APPLICATION
// ========================================

app.patch(
  "/api/admin/teacher-applications/:uid",
  verifyAdmin,
  async (req, res) => {
    try {
      const { uid } = req.params;
      const { action, reason } = req.body;

      if (!uid || !["approve", "reject"].includes(action)) {
        return res.status(400).json({
          success: false,
          message: "A valid teacher UID and action are required."
        });
      }

      if (
        action === "reject" &&
        (typeof reason !== "string" || !reason.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide a rejection reason."
        });
      }

      if (action === "reject" && reason.trim().length > 500) {
        return res.status(400).json({
          success: false,
          message: "Rejection reason must not exceed 500 characters."
        });
      }

      const teacherRef = db.collection("users").doc(uid);

      const result = await db.runTransaction(async (transaction) => {
        const teacherDoc = await transaction.get(teacherRef);

        if (!teacherDoc.exists) {
          throw new Error("TEACHER_NOT_FOUND");
        }

        const teacher = teacherDoc.data();

        if (teacher.role !== "teacher") {
          throw new Error("INVALID_ACCOUNT_TYPE");
        }

        if (teacher.status !== "pending") {
          throw new Error("APPLICATION_ALREADY_PROCESSED");
        }

        const newStatus = action === "approve"
          ? "active"
          : "rejected";

        const updates = {
          status: newStatus,
          updatedAt: FieldValue.serverTimestamp(),
          reviewedAt: FieldValue.serverTimestamp(),
          reviewedBy: req.admin.uid
        };

        if (action === "reject") {
          updates.rejectionReason = reason.trim();
        }

        transaction.update(teacherRef, updates);

        return {
          uid,
          email: teacher.email,
          status: newStatus
        };
      });

      return res.status(200).json({
        success: true,
        message: action === "approve"
          ? "Teacher application approved successfully."
          : "Teacher application rejected successfully.",
        teacher: result
      });

    } catch (error) {
      console.error("Teacher application processing error:", error);

      const knownErrors = {
        TEACHER_NOT_FOUND: [
          404,
          "Teacher application not found."
        ],
        INVALID_ACCOUNT_TYPE: [
          400,
          "The selected account is not a teacher."
        ],
        APPLICATION_ALREADY_PROCESSED: [
          409,
          "This application has already been processed."
        ]
      };

      if (knownErrors[error.message]) {
        const [statusCode, message] = knownErrors[error.message];

        return res.status(statusCode).json({
          success: false,
          message
        });
      }

      return res.status(500).json({
        success: false,
        message: "Unable to process teacher application."
      });
    }
  }
);

// ========================================
// MANUAL STUDENT ENROLLMENT
// ========================================

app.post(
  "/api/teacher/manual-enrollment",
  verifyTeacher,
  async (req, res) => {
    try {
      const teacherId = req.teacher.uid;
      const { classId, studentId } = req.body;

      // Validate request data.
      if (
        typeof classId !== "string" ||
        typeof studentId !== "string" ||
        !classId.trim() ||
        !studentId.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Class ID and student ID are required."
        });
      }

      if (
        classId.length > 150 ||
        studentId.length > 150
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid class or student ID."
        });
      }

      if (teacherId === studentId) {
        return res.status(400).json({
          success: false,
          message: "Invalid student selection."
        });
      }

      const classRef = db
        .collection("classes")
        .doc(classId);

      const studentRef = db
        .collection("users")
        .doc(studentId);

      const teacherRef = db
        .collection("users")
        .doc(teacherId);

      const enrollmentId = `${classId}_${studentId}`;

      const enrollmentRef = db
        .collection("classEnrollments")
        .doc(enrollmentId);

      // Validate and create enrollment atomically.
      const enrollment = await db.runTransaction(async (transaction) => {

        const [
          teacherSnapshot,
          classSnapshot,
          studentSnapshot,
          enrollmentSnapshot
        ] = await Promise.all([
          transaction.get(teacherRef),
          transaction.get(classRef),
          transaction.get(studentRef),
          transaction.get(enrollmentRef)
        ]);

        // Verify teacher.
        if (!teacherSnapshot.exists) {
          throw new Error("TEACHER_NOT_FOUND");
        }

        const teacher = teacherSnapshot.data();

        if (
          teacher.role !== "teacher" ||
          teacher.status !== "active"
        ) {
          throw new Error("TEACHER_NOT_ACTIVE");
        }

        // Verify class.
        if (!classSnapshot.exists) {
          throw new Error("CLASS_NOT_FOUND");
        }

        const classData = classSnapshot.data();

        if (classData.teacherId !== teacherId) {
          throw new Error("CLASS_NOT_OWNED");
        }

        if (classData.status !== "active") {
          throw new Error("CLASS_NOT_ACTIVE");
        }

        // Verify student.
        if (!studentSnapshot.exists) {
          throw new Error("STUDENT_NOT_FOUND");
        }

        const student = studentSnapshot.data();

        if (
          student.role !== "student" ||
          student.status !== "active"
        ) {
          throw new Error("STUDENT_NOT_ACTIVE");
        }

        // Prevent duplicate enrollment.
        if (enrollmentSnapshot.exists) {
          throw new Error("ALREADY_ENROLLED");
        }

        const enrollmentData = {
          classId,
          studentId,
          teacherId,
          enrollmentMethod: "manual",
          status: "active",
          enrolledAt: FieldValue.serverTimestamp()
        };

        transaction.create(enrollmentRef, enrollmentData);

        return {
          id: enrollmentId,
          classId,
          studentId,
          teacherId,
          enrollmentMethod: "manual",
          status: "active"
        };
      });

      return res.status(201).json({
        success: true,
        message: "Student successfully enrolled in the class.",
        enrollment
      });

    } catch (error) {
      console.error("Manual enrollment error:", error);

      const knownErrors = {
        TEACHER_NOT_FOUND: [
          404,
          "Teacher account not found."
        ],
        TEACHER_NOT_ACTIVE: [
          403,
          "Teacher account is not active."
        ],
        CLASS_NOT_FOUND: [
          404,
          "Class not found."
        ],
        CLASS_NOT_OWNED: [
          403,
          "You do not own this class."
        ],
        CLASS_NOT_ACTIVE: [
          400,
          "This class is no longer active."
        ],
        STUDENT_NOT_FOUND: [
          404,
          "Student account not found."
        ],
        STUDENT_NOT_ACTIVE: [
          400,
          "The selected student is not active."
        ],
        ALREADY_ENROLLED: [
          409,
          "This student is already enrolled in the class."
        ]
      };

      if (knownErrors[error.message]) {
        const [statusCode, message] = knownErrors[error.message];

        return res.status(statusCode).json({
          success: false,
          message
        });
      }

      return res.status(500).json({
        success: false,
        message: "An unexpected error occurred during enrollment."
      });
    }
  }
);

// ========================================
// TEACHER STUDENT DIRECTORY
// ========================================

app.get(
  "/api/teacher/students",
  verifyTeacher,
  async (req, res) => {
    try {
      const searchTerm = String(req.query.search || "")
        .trim()
        .toLowerCase();

      if (searchTerm.length < 2) {
        return res.status(400).json({
          success: false,
          message: "Please enter at least 2 characters to search."
        });
      }

      // Retrieve only active student accounts.
      const snapshot = await db
        .collection("users")
        .where("role", "==", "student")
        .where("status", "==", "active")
        .select(
          "firstName",
          "lastName",
          "email",
          "gradeLevel",
          "section",
          "role",
          "status"
        )
        .limit(500)
        .get();

      const students = snapshot.docs
        .map((document) => {
          const data = document.data();

          return {
            studentId: document.id,
            firstName: data.firstName || "",
            lastName: data.lastName || "",
            fullName: `${data.firstName || ""} ${data.lastName || ""}`.trim(),
            email: data.email || "",
            gradeLevel: data.gradeLevel || "",
            section: data.section || ""
          };
        })
        .filter((student) => {
          const searchableText = [
            student.firstName,
            student.lastName,
            student.fullName,
            student.email,
            student.gradeLevel,
            student.section
          ]
            .join(" ")
            .toLowerCase();

          return searchableText.includes(searchTerm);
        })
        .sort((a, b) =>
          a.fullName.localeCompare(b.fullName)
        )
        .slice(0, 30);

      return res.status(200).json({
        success: true,
        count: students.length,
        students
      });

    } catch (error) {
      console.error("Student directory error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to retrieve student directory."
      });
    }
  }
);

// ========================================
// GET STUDENTS ENROLLED IN A CLASS
// CLASS ROSTER
// ========================================

app.get(
  "/api/teacher/classes/:classId/roster",
  verifyTeacher,
  async (req, res) => {
    try {
      const teacherId = req.teacher.uid;
      const { classId } = req.params;

      if (
        !classId ||
        typeof classId !== "string" ||
        classId.trim().length > 150
      ) {
        return res.status(400).json({
          success: false,
          message: "A valid class ID is required."
        });
      }

      // Verify that the class exists and belongs to the teacher.
      const classRef = db
        .collection("classes")
        .doc(classId);

      const classSnapshot = await classRef.get();

      if (!classSnapshot.exists) {
        return res.status(404).json({
          success: false,
          message: "Class not found."
        });
      }

      const classData = classSnapshot.data();

      if (classData.teacherId !== teacherId) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized to view this class roster."
        });
      }

      // Retrieve active enrollments for this class.
      const enrollmentSnapshot = await db
        .collection("classEnrollments")
        .where("classId", "==", classId)
        .where("teacherId", "==", teacherId)
        .where("status", "==", "active")
        .get();

      if (enrollmentSnapshot.empty) {
        return res.status(200).json({
          success: true,
          count: 0,
          roster: []
        });
      }

      // Retrieve student profiles.
      const rosterResults = await Promise.all(
        enrollmentSnapshot.docs.map(async (enrollmentDoc) => {
          const enrollment = enrollmentDoc.data();

          if (!enrollment.studentId) {
            return null;
          }

          const studentSnapshot = await db
            .collection("users")
            .doc(enrollment.studentId)
            .get();

          if (!studentSnapshot.exists) {
            return null;
          }

          const student = studentSnapshot.data();

          if (student.role !== "student") {
            return null;
          }

          const fullName = [
            student.firstName || "",
            student.lastName || ""
          ]
            .filter(Boolean)
            .join(" ");

          return {
            enrollmentId: enrollmentDoc.id,
            studentId: studentSnapshot.id,
            firstName: student.firstName || "",
            lastName: student.lastName || "",
            fullName: fullName || "Unnamed Student",
            email: student.email || "",
            gradeLevel: student.gradeLevel || "",
            section: student.section || "",
            studentStatus: student.status || "unknown",
            enrollmentMethod: enrollment.enrollmentMethod || "unknown",
            enrollmentStatus: enrollment.status || "active",
            enrolledAt: enrollment.enrolledAt?.toDate
              ? enrollment.enrolledAt.toDate().toISOString()
              : null
          };
        })
      );

      const roster = rosterResults
        .filter(Boolean)
        .sort((a, b) =>
          a.fullName.localeCompare(b.fullName)
        );

      return res.status(200).json({
        success: true,
        count: roster.length,
        roster
      });

    } catch (error) {
      console.error("Class roster error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to retrieve the class roster."
      });
    }
  }
);

// ========================================
// TEACHER READING MATERIAL FILE UPLOAD
// CLOUDINARY
// ========================================

app.post(
  "/api/teacher/materials/upload",
  verifyTeacher,
  uploadMaterialFile,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select a file to upload."
        });
      }

      const file = req.file;

      const extension = path
        .extname(file.originalname)
        .toLowerCase();

      const isImage = [".jpg", ".jpeg", ".png"].includes(extension);

      // Images use image resource type.
      // PDF and Word documents use raw resource type.
      const resourceType = isImage ? "image" : "raw";

      const safeFileName = path
        .basename(file.originalname, extension)
        .replace(/[^a-zA-Z0-9_-]/g, "-")
        .slice(0, 80);

      const uniqueId = randomUUID();

      const publicId = isImage
        ? `${uniqueId}-${safeFileName}`
        : `${uniqueId}-${safeFileName}${extension}`;

      // Upload the file buffer to Cloudinary.
      const uploadResult = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "readright/reading-materials",
            resource_type: resourceType,
            public_id: publicId,
            overwrite: false,
            filename_override: file.originalname
          },
          (error, result) => {
            if (error) {
              return reject(error);
            }

            resolve(result);
          }
        );

        Readable
          .from(file.buffer)
          .pipe(uploadStream);
      });

      return res.status(201).json({
        success: true,
        message: "Reading material file uploaded successfully.",
        file: {
          fileUrl: uploadResult.secure_url,
          filePublicId: uploadResult.public_id,
          fileName: file.originalname,
          fileType: file.mimetype,
          fileSize: uploadResult.bytes,
          resourceType: uploadResult.resource_type,
          format: uploadResult.format || extension.replace(".", "")
        }
      });

    } catch (error) {
      console.error("Cloudinary upload error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to upload reading material. Please try again."
      });
    }
  }
);

// ========================================
// TEACHER WRITING WORKSHOP FILE UPLOAD
// CLOUDINARY
// ========================================

app.post(
  "/api/teacher/writing-activities/upload",
  verifyTeacher,
  uploadMaterialFile,
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select a file to upload."
        });
      }

      const file = req.file;
      const extension = path.extname(file.originalname).toLowerCase();

      const allowedDocuments = [
        ".pdf",
        ".doc",
        ".docx"
      ];

      if (!allowedDocuments.includes(extension)) {
        return res.status(400).json({
          success: false,
          message: "Only PDF, DOC, and DOCX files are allowed."
        });
      }

      const safeFileName = path
        .basename(file.originalname, extension)
        .replace(/[^a-zA-Z0-9_-]/g, "-")
        .slice(0, 80);

      const publicId = `${randomUUID()}-${safeFileName}${extension}`;

      const uploadResult = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "readright/writing-workshop",
            resource_type: "raw",
            public_id: publicId,
            overwrite: false,
            filename_override: file.originalname
          },
          (error, result) => {
            if (error) {
              return reject(error);
            }

            resolve(result);
          }
        );

        Readable
          .from(file.buffer)
          .pipe(uploadStream);
      });

      return res.status(201).json({
        success: true,
        message: "Writing assignment file uploaded successfully.",
        file: {
          fileUrl: uploadResult.secure_url,
          filePublicId: uploadResult.public_id,
          fileName: file.originalname,
          fileType: file.mimetype,
          fileSize: uploadResult.bytes,
          resourceType: uploadResult.resource_type
        }
      });

    } catch (error) {
      console.error("Writing Workshop upload error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to upload writing assignment file."
      });
    }
  }
);

// ========================================
// UNKNOWN API ROUTES
// ========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found."
  });
});

// ========================================
// START SERVER
// ========================================

app.listen(PORT, () => {
  console.log("-----------------------------------");
  console.log("READRIGHT API");
  console.log("-----------------------------------");
  console.log(`Server running at http://localhost:${PORT}`);
  console.log("Administrator authentication enabled.");
  console.log("Teacher authentication enabled.");
  console.log("Manual student enrollment enabled.");
  console.log("-----------------------------------");
  console.log("Class roster endpoint enabled.");
  console.log("Cloudinary reading material upload enabled.");
});
