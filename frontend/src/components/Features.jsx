import {
  Mic,
  Video,
  Brain,
  Code,
  BarChart3,
  Trophy,
  MessageSquare,
  FileText,
  Zap
} from "lucide-react";
import "../styles/Features.css";

const features = [
   { icon: FileText, title: "Aptitude Tests", description: "Quantitative, verbal, and logical reasoning tests with timed sessions and detailed explanations." },
  { icon: Code, title: "Coding Practice", description: "500+ DSA problems with an in-browser Monaco editor supporting Python, Java, C++, and JavaScript." },
   { icon: Video, title: "AI Mock Interviews", description: "Practice technical, HR, and behavioral interviews with our AI interviewer. Get real-time feedback on your responses." },
  { icon: BarChart3, title: "Performance Analytics", description: "Comprehensive dashboard with visual timelines, scores, and improvement suggestions." },
  { icon: MessageSquare, title: "Sentiment Analysis", description: "NLP-powered tone evaluation ensures your communication is professional and engaging." },
  { icon: Zap, title: "Instant Feedback", description: "Get immediate scores on content quality, confidence, and clarity after each session." },
];

const FeaturesSection = () => {
  return (
    <section className="features">
      <div className="feature-grid-bg features-grid-bg" />

      <div className="container features-container">
        <div className="features-header">
          <h2 className="features-title">
            Everything You Need to<span className="gradient-text"> Succeed</span>
          </h2>
          <p className="features-subtitle">
            A comprehensive suite of tools designed to prepare you for any interview scenario.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={feature.title} className="glass-card-hover feature-card">
              <div className="feature-icon">
                <feature.icon />
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
