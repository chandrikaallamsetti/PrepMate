import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Lottie from "lottie-react";
import { useEffect, useState } from "react";
import aiAnimation from "../assets/ai-bot.json";
import "../styles/Hero.css";
// If you use axios elsewhere, import it to clear default header:
import axios from "axios";

const HeroSection = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check multiple common keys (adjust to your app's keys)
    const token = localStorage.getItem("token") || localStorage.getItem("authToken") || sessionStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  const handleLogin = () => {
    navigate("/auth");
  };

  const handleLogout = async () => {
    try {
      // Optionally call backend to invalidate token (uncomment & adjust URL)
      // await axios.post("/api/auth/logout");

      // Remove common storage keys your app might use:
      localStorage.removeItem("token");
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
      // Clear everything if you want (careful - will remove all localStorage data)
      // localStorage.clear();
      // sessionStorage.clear();

      // Clear cookie (if you stored token in cookie)
      document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";

      // Clear axios default Authorization header if you used it
      if (axios?.defaults?.headers?.common) {
        delete axios.defaults.headers.common["Authorization"];
      }

      // If you use a global auth context or redux, dispatch the logout action here.
      // e.g., authDispatch({ type: "LOGOUT" });

      setIsLoggedIn(false);

      // Navigate to home or login
      navigate("/");

      // Force a hard reload so other components re-check auth (useful if you don't have a global auth provider)
      window.location.reload();
    } catch (err) {
      console.error("Logout failed:", err);
      // Still try to clear client state even if API call failed:
      localStorage.removeItem("token");
      setIsLoggedIn(false);
      navigate("/");
      window.location.reload();
    }
  };

  return (
    <section className="hero">
      <div className="hero-content">
        <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          PrepMate — Your AI Partner for Interview Success 🚀
        </motion.h1>

        <p>Practice Aptitude, Coding, and Mock Interviews — all in one intelligent platform.</p>

        <div className="buttons">
          <Link to="/auth">
            <button className="btn-primary">Get Started</button>
          </Link>

          {!isLoggedIn ? (
            <button className="btn-secondary" onClick={handleLogin}>
              Login
            </button>
          ) : (
            <button className="btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          )}
        </div>
      </div>

      <motion.div className="hero-animation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
        <Lottie animationData={aiAnimation} loop />
      </motion.div>
    </section>
  );
};

export default HeroSection;
