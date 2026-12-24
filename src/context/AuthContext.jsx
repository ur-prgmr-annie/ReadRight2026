
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";

import { auth, db } from "../firebase/firebase";
import { getUserProfile } from "../firebase/userService";

// Create authentication context
const AuthContext = createContext(null);

// Authentication provider
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const refreshUserProfile = async () => {
    if (!currentUser?.uid) return null;
    const profile = await getUserProfile(currentUser.uid);
    setUserProfile(profile);
    return profile;
  };

  useEffect(() => {
    let active = true;
    let unsubscribeProfile = null;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (!active) return;

        unsubscribeProfile?.();
        unsubscribeProfile = null;

        setLoading(true);
        setAuthError("");

        if (!user) {
          setCurrentUser(null);
          setUserProfile(null);
          setLoading(false);
          return;
        }

        setCurrentUser(user);
        unsubscribeProfile = onSnapshot(
          doc(db, "users", user.uid),
          (profileSnapshot) => {
            if (!active) return;
            setUserProfile(profileSnapshot.exists()
              ? { id: profileSnapshot.id, ...profileSnapshot.data() }
              : null);
            setAuthError("");
            setLoading(false);
          },
          (error) => {
            console.error("Error loading authenticated user profile:", error);
            if (!active) return;
            setUserProfile(null);
            setAuthError("Unable to load your account profile. Check your connection and retry.");
            setLoading(false);
          }
        );
      });

    return () => {
      active = false;
      unsubscribe();
      unsubscribeProfile?.();
    };
  }, []);

  const value = {
    currentUser,
    userProfile,
    loading,
    authError,
    refreshUserProfile,
    isAuthenticated: !!currentUser,
    role: userProfile?.role || null
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom authentication hook
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider."
    );
  }

  return context;
}
