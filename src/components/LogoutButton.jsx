
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, LoaderCircle } from "lucide-react";
import "./LogoutButton.css";

import { logoutUser } from "../firebase/authService";

function LogoutButton({ className = "", children }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
    if (loading) return;

    try {
      setLoading(true);
      setError("");

      await logoutUser();

      // Firebase AuthContext will detect the signed-out state.
      navigate("/login", { replace: true });
    } catch (err) {
      console.error("Logout failed:", err);
      setError("Unable to sign out. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="logout-button-wrapper">
      <button
        type="button"
        className={className}
        onClick={handleLogout}
        disabled={loading}
        title="Sign out"
      >
        {loading ? (
          <LoaderCircle size={18} className="logout-spinner" />
        ) : (
          <LogOut size={18} />
        )}

        <span>
          {loading ? "Signing Out..." : children || "Sign Out"}
        </span>
      </button>

      {error && (
        <p className="logout-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default LogoutButton;
