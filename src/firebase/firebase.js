
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

// Firebase Project Configuration
const firebaseConfig = {
  apiKey: "AIzaSyA9SElIl4u5s9SWSy4YyRH9bwHtWKHbXaw",
  authDomain: "readright-48e85.firebaseapp.com",
  projectId: "readright-48e85",
  storageBucket: "readright-48e85.firebasestorage.app",
  messagingSenderId: "631756664131",
  appId: "1:631756664131:web:bfc0f7c34641a6684b53f6",
  measurementId: "G-SBSDB11GWT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);

// Export Firebase App
export default app;
