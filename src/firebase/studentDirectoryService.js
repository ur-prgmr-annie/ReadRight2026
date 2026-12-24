
import { auth } from "./firebase";
import { apiFetch } from "../apiClient";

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

  const response = await apiFetch(
    `/api/teacher/students?search=${encodeURIComponent(search)}`,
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
