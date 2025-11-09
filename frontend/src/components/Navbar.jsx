import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <h2>Cloud Media</h2>
      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/upload">Upload</Link>
        <Link to="/feed">Feed</Link>
      </div>
    </nav>
  );
}

export default Navbar;
