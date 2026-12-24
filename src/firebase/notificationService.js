
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  onSnapshot,
  updateDoc,
  writeBatch,
  serverTimestamp
} from "firebase/firestore";

import { auth, db } from "./firebase";
import { apiFetch } from "../apiClient";

const NOTIFICATIONS_COLLECTION = "notifications";
export const TEACHER_NOTIFICATIONS_UPDATED_EVENT = "teacher-notifications-updated";

// =====================================
// VERIFY AUTHENTICATED STUDENT
// =====================================

const verifyStudent = (studentId) => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("You must be logged in.");
  }

  if (currentUser.uid !== studentId) {
    throw new Error("You are not authorized to access these notifications.");
  }

  return currentUser;
};

// =====================================
// SUBSCRIBE TO STUDENT NOTIFICATIONS
// =====================================

export const subscribeToStudentNotifications = (
  studentId,
  onUpdate,
  onError
) => {
  verifyStudent(studentId);

  const notificationsQuery = query(
    collection(db, NOTIFICATIONS_COLLECTION),
    where("studentId", "==", studentId)
  );

  return onSnapshot(
    notificationsQuery,
    (snapshot) => {
      const notifications = snapshot.docs.map((notificationDoc) => ({
        id: notificationDoc.id,
        ...notificationDoc.data()
      }));

      notifications.sort((a, b) => {
        const dateA = a.createdAt?.toMillis?.() || 0;
        const dateB = b.createdAt?.toMillis?.() || 0;

        return dateB - dateA;
      });

      onUpdate(notifications);
    },
    (error) => {
      console.error("Notification subscription error:", error);

      if (onError) {
        onError(error);
      }
    }
  );
};

// =====================================
// MARK ONE NOTIFICATION AS READ
// =====================================

export const markNotificationAsRead = async (
  studentId,
  notificationId
) => {
  verifyStudent(studentId);

  if (!notificationId) {
    throw new Error("A valid notification ID is required.");
  }

  const notificationRef = doc(
    db,
    NOTIFICATIONS_COLLECTION,
    notificationId
  );

  const notificationSnapshot = await getDoc(notificationRef);

  if (!notificationSnapshot.exists()) {
    throw new Error("Notification not found.");
  }

  const notification = notificationSnapshot.data();

  if (notification.studentId !== studentId) {
    throw new Error("You are not authorized to update this notification.");
  }

  if (notification.isRead) {
    return true;
  }

  await updateDoc(notificationRef, {
    isRead: true,
    readAt: serverTimestamp()
  });

  return true;
};

// =====================================
// MARK ALL NOTIFICATIONS AS READ
// =====================================

export const markAllNotificationsAsRead = async (studentId) => {
  verifyStudent(studentId);

  const notificationsQuery = query(
    collection(db, NOTIFICATIONS_COLLECTION),
    where("studentId", "==", studentId)
  );

  const snapshot = await getDocs(notificationsQuery);

  const unreadNotifications = snapshot.docs.filter(
    (notificationDoc) => notificationDoc.data().isRead !== true
  );

  if (unreadNotifications.length === 0) {
    return true;
  }

  const batch = writeBatch(db);

  unreadNotifications.forEach((notificationDoc) => {
    batch.update(notificationDoc.ref, {
      isRead: true,
      readAt: serverTimestamp()
    });
  });

  await batch.commit();

  return true;
};

// =====================================
// TEACHER NOTIFICATIONS
// =====================================

const requestTeacherNotifications = async (teacherId, path, method = "GET") => {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error("You must be logged in.");
  if (currentUser.uid !== teacherId) {
    throw new Error("You are not authorized to access these notifications.");
  }

  const token = await currentUser.getIdToken();
  const response = await apiFetch(`/api${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}` },
  });
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to process teacher notifications.");
  }

  return result;
};

export const getTeacherNotifications = async (teacherId) => {
  const result = await requestTeacherNotifications(teacherId, "/teacher/notifications");
  return result.notifications || [];
};

export const markTeacherNotificationAsRead = async (teacherId, notificationId) => {
  if (!notificationId) throw new Error("A valid notification ID is required.");
  await requestTeacherNotifications(
    teacherId,
    `/teacher/notifications/${encodeURIComponent(notificationId)}/read`,
    "PATCH"
  );
  window.dispatchEvent(new Event(TEACHER_NOTIFICATIONS_UPDATED_EVENT));
};

export const markAllTeacherNotificationsAsRead = async (teacherId) => {
  await requestTeacherNotifications(
    teacherId,
    "/teacher/notifications/read-all",
    "POST"
  );
  window.dispatchEvent(new Event(TEACHER_NOTIFICATIONS_UPDATED_EVENT));
};

export const deleteTeacherNotification = async (teacherId, notificationId) => {
  if (!notificationId) throw new Error("A valid notification ID is required.");
  await requestTeacherNotifications(
    teacherId,
    `/teacher/notifications/${encodeURIComponent(notificationId)}`,
    "DELETE"
  );
  window.dispatchEvent(new Event(TEACHER_NOTIFICATIONS_UPDATED_EVENT));
};

export const createTeacherSubmissionNotification = async (studentId, activityId) => {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error("You must be logged in.");
  if (currentUser.uid !== studentId) {
    throw new Error("You are not authorized to report this submission.");
  }

  const token = await currentUser.getIdToken();
  const response = await apiFetch("/api/student/notifications/submission", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ activityId }),
  });
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to notify the teacher.");
  }

  return true;
};
