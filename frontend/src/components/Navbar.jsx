import { Link, useNavigate } from "react-router-dom";
import { getUser, logout } from "../utils/auth";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const user = getUser();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <div className="navbar-logo">CloudMedia</div>
      </div>

      <ul className="navbar-links">
        {/* NOT LOGGED IN */}
        {!user && (
          <>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/login">Login</Link>
            </li>
            <li>
              <Link to="/register">Register</Link>
            </li>
          </>
        )}

        {/* LOGGED IN */}
        {user && (
          <>
            {/* ROLE BASED LINKS */}
            {user.role === "creator" ? (
              <>
                <li>
                  <Link to="/creator">Creator Dashboard</Link>
                </li>
                <li>
                  <Link to="/profile">Profile</Link>
                </li>
              </>
            ) : (
              <li>
                <Link to="/feed">Feed</Link>
              </li>
            )}

            <li>
              <button className="logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}
