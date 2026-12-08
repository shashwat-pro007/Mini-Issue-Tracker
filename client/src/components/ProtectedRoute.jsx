import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "./Loader";

/** Waits for the /auth/me check before deciding to redirect. */
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <Loader label="Checking your session..." />;
  if (!user) return <Navigate to="/login" replace />;

  return children;
}

/** Logged-in users should not see the login/register pages again. */
export function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <Loader label="Checking your session..." />;
  if (user) return <Navigate to="/" replace />;

  return children;
}
