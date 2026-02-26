import "../styles/LandingPage.css";
import { useNavigate } from "react-router-dom";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-container">

      {/* Animated Background Blobs */}
      <div className="blob blob1"></div>
      <div className="blob blob2"></div>

      {/* TOP BAR */}
      <nav className="topbar fade-in">
        <div className="topbar-left">
          <span className="brand">FYP Monitor</span>
          <span className="tagline">Academic Project Management</span>
        </div>

        <div className="topbar-right">
          <button
            className="admin-login-btn"
            onClick={() => navigate("/admin/login")}
          >
            Admin Login
          </button>
        </div>
      </nav>

      {/* HEADER */}
      <header className="hero fade-in">
        <h1>Final Year Project Monitoring</h1>
        <p>
          A centralized system to manage, review, and monitor final year
          projects across students, faculty, and departments.
        </p>
      </header>

      {/* ROLE CARDS */}
      <div className="cards">

        <div className="card slide-up">
          <h2>Student</h2>
          <p>
            Submit project details, upload reports, track reviews, and monitor
            progress throughout the academic year.
          </p>
          <button onClick={() => navigate("/student/login")}>
            Login
          </button>
        </div>

        <div className="card slide-up delay-1">
          <h2>Faculty</h2>
          <p>
            Review assigned student projects, provide feedback, and approve
            submissions at each project phase.
          </p>
          <button onClick={() => navigate("/faculty/login")}>
            Login
          </button>
        </div>

        <div className="card slide-up delay-2">
          <h2>HOD</h2>
          <p>
            Monitor department-wide project status, performance metrics, and
            overall academic progress.
          </p>
          <button onClick={() => navigate("/hod/login")}>
            Login
          </button>
        </div>

      </div>

      <footer className="fade-in">
        <p>© 2026 FYP Monitor</p>
      </footer>
    </div>
  );
};

export default LandingPage;
