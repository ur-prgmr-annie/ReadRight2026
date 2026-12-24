import { auth } from "./firebase";
import { apiFetch } from "../apiClient";
import {
  getStudentActivities,
  getStudentSubmissions,
} from "./activityService";
import {
  getStudentGrammarPracticeHistory,
} from "./grammarPracticeService";
import {
  getStudentGrammarProgress,
} from "./grammarProgressService";


const toDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value.toDate === "function") return value.toDate();
  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  return null;
};

const toPercent = (score, total) => {
  const numericScore = Number(score);
  const numericTotal = Number(total);
  if (!Number.isFinite(numericScore) || !Number.isFinite(numericTotal) || numericTotal <= 0) {
    return null;
  }
  return Math.max(0, Math.min(100, Math.round((numericScore / numericTotal) * 100)));
};

export const getStudentAchievementData = async (studentId) => {
  const [attempts, lessonProgress, submissions, activities] = await Promise.all([
    getStudentGrammarPracticeHistory(),
    getStudentGrammarProgress(),
    getStudentSubmissions(studentId),
    getStudentActivities(studentId),
  ]);

  const activityById = new Map(activities.map((activity) => [activity.id, activity]));
  const learningEvents = [];

  attempts
    .filter((attempt) => attempt.status === "completed")
    .forEach((attempt) => {
      const date = toDate(attempt.completedAt || attempt.createdAt);
      if (!date) return;
      learningEvents.push({
        id: `grammar-${attempt.id}`,
        type: "grammar-practice",
        date,
        score: Number.isFinite(Number(attempt.score)) ? Number(attempt.score) : null,
      });
    });

  lessonProgress
    .filter((progress) => progress.status === "completed")
    .forEach((progress) => {
      const date = toDate(progress.completedAt || progress.lastAccessedAt);
      if (!date) return;
      learningEvents.push({
        id: `lesson-${progress.id}`,
        type: "grammar-lesson",
        date,
        score: null,
      });
    });

  submissions
    .filter((submission) => ["submitted", "graded"].includes(submission.status))
    .forEach((submission) => {
      const date = toDate(submission.submittedAt || submission.updatedAt);
      if (!date) return;

      const activity = activityById.get(submission.activityId);
      const activityType = activity?.activityType || "";
      const score = submission.status === "graded"
        ? toPercent(submission.score, activity?.totalPoints)
        : null;
      const type = activityType === "grammar"
        ? "grammar-activity"
        : ["reading", "summarization"].includes(activityType)
          ? "reading"
          : activityType === "writing"
            ? "writing"
            : "activity";

      learningEvents.push({
        id: `submission-${submission.id}`,
        type,
        date,
        score,
      });
    });

  learningEvents.sort((a, b) => b.date.getTime() - a.date.getTime());

  const scoreGroups = {
    Grammar: learningEvents
      .filter((event) => ["grammar-practice", "grammar-activity"].includes(event.type))
      .map((event) => event.score)
      .filter((score) => score !== null),
    Reading: learningEvents
      .filter((event) => event.type === "reading")
      .map((event) => event.score)
      .filter((score) => score !== null),
    Writing: learningEvents
      .filter((event) => event.type === "writing")
      .map((event) => event.score)
      .filter((score) => score !== null),
  };

  const skills = Object.entries(scoreGroups).map(([name, scores]) => ({
    name,
    score: scores.length
      ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
      : null,
    count: scores.length,
  }));

  const activeDays = [...new Set(
    learningEvents.map((event) => event.date.toISOString().slice(0, 10))
  )].sort();
  let longestStreak = 0;
  let currentStreak = 0;
  let previousDay = null;

  activeDays.forEach((day) => {
    const dayDate = new Date(`${day}T00:00:00.000Z`);
    const isConsecutive = previousDay && dayDate.getTime() - previousDay.getTime() === 86400000;
    currentStreak = isConsecutive ? currentStreak + 1 : 1;
    longestStreak = Math.max(longestStreak, currentStreak);
    previousDay = dayDate;
  });

  const today = new Date();
  const todayKey = today.toISOString().slice(0, 10);
  const yesterday = new Date(today.getTime() - 86400000).toISOString().slice(0, 10);
  const lastActiveDay = activeDays.at(-1);
  if (![todayKey, yesterday].includes(lastActiveDay)) currentStreak = 0;

  const gradedScores = learningEvents
    .map((event) => event.score)
    .filter((score) => score !== null);
  const averageScore = gradedScores.length
    ? Math.round(gradedScores.reduce((sum, score) => sum + score, 0) / gradedScores.length)
    : null;

  const completedSubmissions = submissions.filter((submission) =>
    ["submitted", "graded"].includes(submission.status)
  );
  const completedAttempts = attempts.filter((attempt) => attempt.status === "completed");
  const completedLessons = lessonProgress.filter((progress) => progress.status === "completed");
  const learningPoints = completedAttempts.reduce(
    (points, attempt) => points + 10 + Math.round((Number(attempt.score) || 0) / 10),
    0
  ) + completedLessons.length * 10 + completedSubmissions.length * 5;
  return {
    learningEvents,
    skills,
    completedAttempts: completedAttempts.length,
    completedLessons: completedLessons.length,
    completedActivities: completedSubmissions.length,
    perfectScores: gradedScores.filter((score) => score === 100).length,
    averageScore,
    scoreCount: gradedScores.length,
    activeDays: activeDays.length,
    currentStreak,
    longestStreak,
    learningPoints,
  };
};

export const getStudentAchievementLeaderboard = async () => {
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error("You must be logged in.");

  const token = await currentUser.getIdToken();
  const response = await apiFetch("/api/student/achievements/leaderboard", {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to load the leaderboard.");
  }

  return result;
};
