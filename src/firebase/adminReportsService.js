import { collection, getDocs } from "firebase/firestore";
import { auth, db } from "./firebase";

const asDate = (value) => value?.toDate ? value.toDate() : value instanceof Date ? value : null;
const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);

export const getAdminReportsData = async () => {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error("You must be logged in to view reports.");
  const token = await currentUser.getIdTokenResult(true);
  if (token.claims.admin !== true) throw new Error("Administrator access is required.");

  const names = ["users", "classes", "readingMaterials", "grammarLessons", "activities", "activitySubmissions"];
  const snapshots = await Promise.all(names.map((name) => getDocs(collection(db, name))));
  const [usersSnap, classesSnap, materialsSnap, lessonsSnap, activitiesSnap, submissionsSnap] = snapshots;
  const users = usersSnap.docs.map((item) => ({ id: item.id, ...item.data() }));
  const activityMap = new Map(activitiesSnap.docs.map((item) => [item.id, { id: item.id, ...item.data() }]));
  const submissionsByStudent = new Map();
  const createdResourcesByUser = new Map();
  const scoresByStudent = new Map();
  const trendMap = new Map();
  const bump = (date, key, amount = 1) => {
    if (!date) return;
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const row = trendMap.get(monthKey) || { monthKey, registrations: 0, activities: 0, completions: 0 };
    row[key] += amount;
    trendMap.set(monthKey, row);
  };

  users.forEach((user) => bump(asDate(user.createdAt), "registrations"));
  [materialsSnap, lessonsSnap, activitiesSnap].forEach((snapshot) => snapshot.docs.forEach((item) => {
    const resource = item.data();
    const ownerId = resource.createdBy || resource.teacherId;
    if (ownerId) createdResourcesByUser.set(ownerId, (createdResourcesByUser.get(ownerId) || 0) + 1);
    bump(asDate(resource.createdAt), "activities");
  }));

  submissionsSnap.docs.forEach((item) => {
    const submission = item.data();
    const studentId = submission.studentId;
    if (studentId) submissionsByStudent.set(studentId, (submissionsByStudent.get(studentId) || 0) + 1);
    const date = asDate(submission.submittedAt || submission.createdAt || submission.updatedAt);
    if (["submitted", "graded", "completed"].includes(submission.status)) bump(date, "completions");
    const activity = activityMap.get(submission.activityId);
    if (studentId && submission.status === "graded" && Number(activity?.totalPoints) > 0) {
      const percent = Math.max(0, Math.min(100, Number(submission.score) / Number(activity.totalPoints) * 100));
      const scores = scoresByStudent.get(studentId) || [];
      scores.push(percent);
      scoresByStudent.set(studentId, scores);
    }
  });

  const enrollmentCounts = new Map();
  classesSnap.docs.forEach((classDoc) => {
    const data = classDoc.data();
    if (data.teacherId) enrollmentCounts.set(data.teacherId, (enrollmentCounts.get(data.teacherId) || 0) + 1);
  });

  const accounts = users.map((user) => {
    const role = String(user.role || "unknown").toLowerCase();
    const scores = scoresByStudent.get(user.id) || [];
    const grade = user.gradeLevel || "—";
    return {
      id: user.id,
      name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email || "Unnamed account",
      email: user.email || "",
      role,
      status: String(user.status || "unknown").toLowerCase(),
      grade,
      section: user.section || "—",
      createdAt: asDate(user.createdAt),
      activitiesCompleted: submissionsByStudent.get(user.id) || 0,
      resourcesManaged: createdResourcesByUser.get(user.id) || 0,
      classesManaged: enrollmentCounts.get(user.id) || 0,
      averageScore: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null,
    };
  }).sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));

  const now = new Date();
  const months = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 11 + index, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return trendMap.get(key) || { monthKey: key, registrations: 0, activities: 0, completions: 0 };
  });
  const grades = ["Grade 7", "Grade 8", "Grade 9", "Grade 10"].map((grade) => {
    const students = accounts.filter((account) => account.role === "student" && account.grade === grade);
    const scores = students.map((student) => student.averageScore).filter((score) => score !== null);
    return { grade, students: students.length, average: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : null };
  });

  return {
    accounts,
    trends: months,
    grades,
    summary: {
      users: accounts.length,
      students: accounts.filter((user) => user.role === "student").length,
      teachers: accounts.filter((user) => user.role === "teacher").length,
      admins: accounts.filter((user) => ["admin", "administrator"].includes(user.role)).length,
      materials: materialsSnap.size,
      activities: activitiesSnap.size,
      completions: submissionsSnap.docs.filter((item) => ["submitted", "graded", "completed"].includes(item.data().status)).length,
    },
  };
};
