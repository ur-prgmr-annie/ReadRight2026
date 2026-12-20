
import { auth } from "./firebase";

const API_URL = "http://localhost:3000";

export const searchStudents = async (searchTerm) => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("Please log in to continue.");
  }

  const search = searchTerm.trim();

  if (search.length < 2) {
    return [];
  }

  const token = await currentUser.getIdToken();

  const response = await fetch(
    `${API_URL}/api/teacher/students?search=${encodeURIComponent(search)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Unable to search student records."
    );
  }

  return result.students || [];
};
