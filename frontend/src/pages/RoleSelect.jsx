import { Link } from "react-router-dom";
import "./RoleSelect.css";

export default function RoleSelect() {
  return (
    <div className="role-container">
      <h1>Welcome to Cloud Media</h1>
      <p>What would you like to do</p>
      <div className="role-buttons">
        <Link to="/register" className="btn">Register</Link>
        <Link to="/login" className="btn">Login</Link>
      </div>
    </div>
  );
}
