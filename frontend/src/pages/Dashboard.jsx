import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  BarChart3,
  Video,
  Code,
  Brain,
  TrendingUp,
  Clock,
  Target,
  Trophy,
  ArrowRight,
  Flame
} from "lucide-react";
import "../styles/dashboard.css";

const statsData = [
  { label: "Interviews Completed", value: "24", icon: Video, change: "+3 this week" },
  { label: "Coding Problems Solved", value: "156", icon: Code, change: "+12 this week" },
  { label: "Aptitude Score", value: "87%", icon: Brain, change: "+5% improvement" },
  { label: "Overall Progress", value: "72%", icon: TrendingUp, change: "On track" },
];

const recentActivity = [
  { type: "interview", title: "Technical Interview - React", score: 85, time: "2 hours ago" },
  { type: "coding", title: "Two Sum - Easy", score: 100, time: "5 hours ago" },
  { type: "aptitude", title: "Logical Reasoning Test", score: 78, time: "Yesterday" },
  { type: "interview", title: "Behavioral Interview", score: 92, time: "2 days ago" },
];

const upcomingGoals = [
  { title: "Complete 5 more interviews", progress: 60, deadline: "Dec 15" },
  { title: "Solve 50 coding problems", progress: 80, deadline: "Dec 20" },
  { title: "Achieve 90% aptitude score", progress: 45, deadline: "Dec 25" },
];

const Dashboard = () => {
  return (
    <div className="dashboard">
      <Navbar />

      <main className="dashboard-main container">
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-title">Welcome back, John!</h1>
            <p className="dashboard-subtitle">Track your progress and continue preparing for success.</p>
          </div>
          <div className="dashboard-header-actions">
            <div className="glass-card streak-badge">
              <Flame />
              <span>7 Day Streak</span>
            </div>
            <Link to="/interview">
              <button className="btn btn-hero btn-default">
                Start Interview
                <ArrowRight />
              </button>
            </Link>
          </div>
        </div>

        <div className="stats-grid">
          {statsData.map((stat) => (
            <div key={stat.label} className="glass-card-hover stat-card">
              <div className="stat-header">
                <div className="stat-icon">
                  <stat.icon />
                </div>
                <span className="stat-change">{stat.change}</span>
              </div>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="dashboard-content">
          <div className="glass-card activity-section">
            <div className="section-header">
              <h2 className="section-title">Recent Activity</h2>
              <button className="btn btn-ghost btn-sm">View All</button>
            </div>
            <div className="activity-list">
              {recentActivity.map((activity, index) => (
                <div key={index} className="activity-item">
                  <div className={`activity-icon ${activity.type}`}>
                    {activity.type === 'interview' ? <Video /> :
                     activity.type === 'coding' ? <Code /> : <Brain />}
                  </div>
                  <div className="activity-info">
                    <div className="activity-title">{activity.title}</div>
                    <div className="activity-time">
                      <Clock />
                      {activity.time}
                    </div>
                  </div>
                  <div className="activity-score">
                    <div className={`activity-score-value ${activity.score >= 90 ? 'high' : activity.score >= 70 ? 'medium' : 'low'}`}>
                      {activity.score}%
                    </div>
                    <div className="activity-score-label">Score</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card goals-section">
            <div className="goals-header">
              <h2 className="section-title">Goals</h2>
              <Target />
            </div>
            <div className="goals-list">
              {upcomingGoals.map((goal, index) => (
                <div key={index} className="goal-item">
                  <div className="goal-header">
                    <span className="goal-title">{goal.title}</span>
                    <span className="goal-deadline">{goal.deadline}</span>
                  </div>
                  <div className="goal-progress">
                    <div className="goal-progress-bar" style={{ width: `${goal.progress}%` }} />
                  </div>
                  <span className="goal-percentage">{goal.progress}% complete</span>
                </div>
              ))}
            </div>

            <div className="quick-actions">
              <h3>Quick Actions</h3>
              <div className="quick-actions-list">
                <Link to="/interview">
                  <button className="quick-action-btn">
                    <Video />
                    Start Mock Interview
                  </button>
                </Link>
                <Link to="/coding">
                  <button className="quick-action-btn">
                    <Code />
                    Practice Coding
                  </button>
                </Link>
                <Link to="/aptitude">
                  <button className="quick-action-btn">
                    <Brain />
                    Take Aptitude Test
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-card performance-section">
          <div className="performance-header">
            <h2 className="section-title">Performance Trends</h2>
            <div className="performance-filters">
              <button className="btn btn-ghost btn-sm">Week</button>
              <button className="btn btn-secondary btn-sm">Month</button>
              <button className="btn btn-ghost btn-sm">Year</button>
            </div>
          </div>
          <div className="performance-chart">
            <div className="performance-placeholder">
              <BarChart3 />
              <p>Performance chart visualization</p>
              <p>Connect to backend for live data</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
