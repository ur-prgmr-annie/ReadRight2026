import { collection, getDocs } from "firebase/firestore";
import { auth, db } from "./firebase";

const asDate = (value) => value?.toDate ? value.toDate() : value instanceof Date ? value : null;

export const getAdminDashboardData = async () => {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error("You must be logged in to view the admin dashboard.");
  const token = await currentUser.getIdTokenResult(true);
  if (token.claims.admin !== true) throw new Error("Administrator access is required.");

  const collections = ["users", "classes", "readingMaterials", "grammarLessons", "activities", "activitySubmissions"];
  const snapshots = await Promise.all(collections.map((name) => getDocs(collection(db, name))));
  const [userSnapshot, classSnapshot, materialSnapshot, lessonSnapshot, activitySnapshot, submissionSnapshot] = snapshots;
  const users = userSnapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
  const people = new Map(users.map((user) => [user.id, `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email || "User"]));
  const activities = [];

  submissionSnapshot.docs.forEach((item) => {
    const submission = item.data();
    activities.push({
      id: `submission-${item.id}`,
      user: people.get(submission.studentId) || "Student",
      role: "Student",
      action: `${submission.status === "graded" ? "Received feedback on" : "Submitted"} ${submission.activityTitle || "a class activity"}`,
      date: asDate(submission.submittedAt || submission.updatedAt),
      type: "student",
    });
  });

  [
    [materialSnapshot, "Teacher", "Added a reading material", "teacher"],
    [lessonSnapshot, "Teacher", "Added a grammar lesson", "teacher"],
    [activitySnapshot, "Teacher", "Created a class activity", "teacher"],
  ].forEach(([snapshot, role, action, type]) => snapshot.docs.forEach((item) => {
    const data = item.data();
    activities.push({ id: `${type}-${item.id}`, user: people.get(data.createdBy || data.teacherId) || role, role, action: data.title ? `${action}: ${data.title}` : action, date: asDate(data.createdAt), type });
  }));

  userSnapshot.docs.forEach((item) => {
    const user = item.data();
    const date = asDate(user.createdAt);
    if (date) activities.push({ id: `user-${item.id}`, user: people.get(item.id) || "User", role: user.role || "User", action: "Registered a ReadRight account", date, type: user.role === "teacher" ? "teacher" : "student" });
  });

  activities.sort((a, b) => (b.date?.getTime() || 0) - (a.date?.getTime() || 0));
  return {
    students: users.filter((user) => user.role === "student").length,
    teachers: users.filter((user) => user.role === "teacher").length,
    classes: classSnapshot.size,
    materials: materialSnapshot.docs.filter((item) => item.data().status === "published").length,
    activities: activitySnapshot.docs.filter((item) => item.data().status === "published").length,
    pendingApprovals: users.filter((user) => user.role === "teacher" && user.status === "pending").length,
    recentActivities: activities.filter((item) => item.date).slice(0, 6),
  };
};
