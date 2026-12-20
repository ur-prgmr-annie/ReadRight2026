
const express = require("express");
const cors = require("cors");

const { initializeApp, applicationDefault } = require("firebase-admin/app");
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
  credential: applicationDefault()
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

    // Also verify the administrator's Firestore profile.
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
// SERVER STATUS
// ========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ReadRight Admin API is running.",
    version: "1.0.0"
  });
});

// ========================================
// GET TEACHER APPLICATIONS
// ========================================

app.get("/api/admin/teacher-applications", verifyAdmin, async (req, res) => {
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

    // Sort newest first without requiring a Firestore index.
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
});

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
        TEACHER_NOT_FOUND: [404, "Teacher application not found."],
        INVALID_ACCOUNT_TYPE: [400, "The selected account is not a teacher."],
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
  console.log("READRIGHT ADMIN API");
  console.log("-----------------------------------");
  console.log(`Server running at http://localhost:${PORT}`);
  console.log("Administrator authentication enabled.");
  console.log("-----------------------------------");
});
