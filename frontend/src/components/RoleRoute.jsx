import { Navigate } from "react-router-dom";

export default function RoleRoute({ allow, children }) {
  const user = JSON.parse(localStorage.getItem("user") || "null");

  // If no user, go home
  if (!user) return <Navigate to="/" replace />;

  // If role not allowed, redirect to correct page
  if (user.role !== allow) {
    return <Navigate to={user.role === "creator" ? "/creator" : "/feed"} replace />;
  }

  return children;
}
