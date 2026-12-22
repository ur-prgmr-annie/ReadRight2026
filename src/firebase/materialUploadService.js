
import { auth } from "./firebase";

const API_BASE_URL = "http://localhost:3000";

const ALLOWED_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg",
  "image/png"
];

const MAX_FILE_SIZE = 15 * 1024 * 1024;

export const uploadReadingMaterialFile = async (file) => {
  if (!file) {
    throw new Error("Please select a file.");
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Only PDF, DOC, DOCX, JPG, and PNG files are allowed.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File size must not exceed 15 MB.");
  }

  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("You must be logged in to upload a file.");
  }

  const token = await currentUser.getIdToken();

  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/api/teacher/materials/upload`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`
      },
      body: formData
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Failed to upload reading material."
    );
  }

  return result.file;
};
