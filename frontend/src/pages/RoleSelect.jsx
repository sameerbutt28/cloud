import { Link } from "react-router-dom";
import "./RoleSelect.css";

export default function RoleSelect() {
  return (
    <div className="role-page">
      <div className="role-card">
        <h1 className="role-title">Welcome to CloudMedia</h1>
        <p className="role-subtitle">
          Share and explore photos & videos with creators and consumers
        </p>

        <div className="role-actions">
          <Link to="/login" className="role-btn primary">
            Login
          </Link>

          <Link to="/register" className="role-btn secondary">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}
