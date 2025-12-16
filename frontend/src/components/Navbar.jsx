// frontend/src/components/Navbar.jsx
import { Link,NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles/Navbar.css";

const Navbar = () => {
  const navigate = useNavigate();
  const rawUser = localStorage.getItem("user");
  const user = rawUser ? JSON.parse(rawUser) : null;

  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    // stay on home page
    navigate("/");

    setShowDropdown(false);
  };

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/" className="logo">PrepMate</Link>
      </div>

      <div className="nav-links">
      
        <NavLink 
          to="/aptitude"
          className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
        >
          Aptitude
        </NavLink>

        <NavLink 
          to="/coding"
          className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
        >
          Coding
        </NavLink>

        <NavLink 
          to="/interview"
          className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
        >
          Interview
        </NavLink>
        <NavLink 
          to="/dashboard"
          className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
        >
          Dashboard
        </NavLink>
      </div>

      <div className="nav-right">
        {!user ? (
          <Link to="/auth" className="login-btn">Login</Link>
        ) : (
          <div className="user-section">
            <div
              className="user-info"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              <span>{user.firstName}</span>

              <img
                src="https://cdn-icons-png.flaticon.com/512/149/149071.png"
                alt="user"
                className="user-icon"
              />
            </div>

            {showDropdown && (
              <div className="dropdown-menu">
                <button onClick={handleLogout}>Logout</button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
