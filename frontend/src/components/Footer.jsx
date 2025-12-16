import { Link } from "react-router-dom";
import { Brain, Github, Linkedin, Twitter } from "lucide-react";
import "../styles/Footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/">
              <Brain />
              <span className="footer-brand-text gradient-text">PrepMate</span>
            </Link>
            <p>AI-powered interview preparation platform to help you land your dream job.</p>
            <div className="footer-social">
              <a href="#"><Twitter /></a>
              <a href="#"><Linkedin /></a>
              <a href="#"><Github /></a>
            </div>
          </div>

          <div className="footer-section">
            <h4>Product</h4>
            <ul>
              <li><Link to="/interview">Mock Interviews</Link></li>
              <li><Link to="/coding">Coding Practice</Link></li>
              <li><Link to="/aptitude">Aptitude Tests</Link></li>
              <li><Link to="/dashboard">Dashboard</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Resources</h4>
            <ul>
              <li><a href="#">Documentation</a></li>
              <li><a href="#">Blog</a></li>
              <li><a href="#">Community</a></li>
              <li><a href="#">Support</a></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Company</h4>
            <ul>
              <li><a href="#">About</a></li>
              <li><a href="#">Careers</a></li>
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} PrepMate. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
