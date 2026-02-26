import "../styles/Dashboard.css";
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const StudentDashboard = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");

  const token = localStorage.getItem("token");

  /* ================= LOGOUT ================= */
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  /* ================= FETCH PROJECTS ================= */
  const fetchProjects = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/projects",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const myId = JSON.parse(atob(token.split(".")[1])).id;

      const myProjects = res.data.filter(
        (p) => p.studentId?._id === myId
      );

      setProjects(myProjects);
    } catch (err) {
      console.error(err);
    }
  };

  /* ================= FETCH NOTIFICATIONS ================= */
  const fetchNotifications = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/projects/notifications",
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  /* ================= AUTO LOAD ================= */
  useEffect(() => {
    fetchProjects();
    fetchNotifications();
  }, []);

  /* ================= MARK ALL READ ================= */
  const openNotifications = async () => {
    setActiveTab("notifications");

    await axios.put(
      "http://localhost:5000/api/projects/notifications/read",
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );

    setNotifications((prev) =>
      prev.map((n) => ({ ...n, isRead: true }))
    );
  };

  /* ================= SUBMIT PROJECT ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.target;
    const data = new FormData();

    data.append("title", form.title.value);
    data.append("frontend", form.frontend.value);
    data.append("backend", form.backend.value);
    data.append("database", form.database.value);
    data.append("description", form.description.value);
    data.append("file", form.file.files[0]);

    try {
      await axios.post(
        "http://localhost:5000/api/projects/submit",
        data,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("Project submitted successfully!");
      form.reset();
      fetchProjects();
    } catch {
      alert("Submission failed");
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

    return (
      <div className="dashboard-container">

        {/* ================= NAVBAR ================= */}
        <nav className="top-nav">
          <div className="brand">
            FYP <span>Monitor</span>
          </div>

          <div className="nav-center">
            <span
              className={activeTab === "dashboard" ? "active-link" : ""}
              onClick={() => setActiveTab("dashboard")}
            >
              Dashboard
            </span>

            <span
              className={activeTab === "projects" ? "active-link" : ""}
              onClick={() => setActiveTab("projects")}
            >
              Submit Project
            </span>

            <span
              className={activeTab === "notifications" ? "active-link" : ""}
              onClick={openNotifications}
            >
              Notifications
              {unreadCount > 0 && (
                <span className="badge">{unreadCount}</span>
              )}
            </span>
          </div>

          <div className="nav-right">
            <div className="user-badge">Student</div>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </nav>

        <div className="dashboard-content">

          {/* ================= DASHBOARD ================= */}
          {activeTab === "dashboard" && (
            <>
              <h3>My Projects</h3>

              <div className="project-grid">
                {projects.map((project) => (
                  <div key={project._id} className="project-card-modern">

                    <span className={`status-chip ${project.status.toLowerCase()}`}>
                      {project.status}
                    </span>

                    <h4>{project.title}</h4>

                    <p className="tech-stack">
                      {project.frontend} / {project.backend} / {project.database}
                    </p>

                    <p>{project.description}</p>

                   <div className="status-progress-wrapper">

  <div className="status-steps">

    {/* Submitted */}
    <div className="status-step">
      <div
        className={`status-circle ${
          project.status === "Submitted" ||
          project.status === "Approved" ||
          project.status === "Rejected"
            ? "done"
            : ""
        }`}
      >
        ✓
      </div>
      <span>Submitted</span>
    </div>

    {/* Approved */}
    <div className="status-step">
      <div
        className={`status-circle ${
          project.status === "Approved" ? "approved" : ""
        }`}
      >
        ✓
      </div>
      <span>Approved</span>
    </div>

    {/* Rejected */}
    <div className="status-step">
      <div
        className={`status-circle ${
          project.status === "Rejected" ? "rejected" : ""
        }`}
      >
        ✖
      </div>
      <span>Rejected</span>
    </div>

  </div>

</div>

                    {project.facultyRemark && (
                      <div className="faculty-remark">
                        <strong>Faculty Remark:</strong>{" "}
                        {project.facultyRemark}
                      </div>
                    )}

                          {project.duplicateScore > 0 && (
                      <div
                        className={`dup-badge ${
                          project.duplicateScore > 70
                            ? "high"
                            : project.duplicateScore > 40
                            ? "medium"
                            : "low"
                        }`}
                      >
                        Similarity: {project.duplicateScore}%
                      </div>
                    )}


                    {project.file && (
                      <a
                        href={`http://localhost:5000/uploads/${project.file}`}
                        target="_blank"
                        rel="noreferrer"
                        className="link-btn"
                      >
                        📄 View PPT
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

        {/* ================= SUBMIT ================= */}
        {activeTab === "projects" && (
          <>
            <h3>Submit New Project</h3>

            <form className="project-form" onSubmit={handleSubmit}>
              <input name="title" placeholder="Project Title" required />

              <div className="form-row">
                <input name="frontend" placeholder="Frontend" required />
                <input name="backend" placeholder="Backend" required />
                <input name="database" placeholder="Database" required />
              </div>

              <textarea name="description" placeholder="Description" required />

              <input type="file" name="file" required />

              <button className="submit-btn">Submit Project</button>
            </form>
          </>
        )}

        {/* ================= PREMIUM NOTIFICATIONS ================= */}
        {activeTab === "notifications" && (
          <>
            <h3>Notifications</h3>

            {notifications.length === 0 ? (
              <p>No notifications yet.</p>
            ) : (
              <div className="notification-list">
                {notifications.map((note) => {
                  const isRejected = note.message.includes("rejected");
                  const reasonMatch = note.message.match(/Reason:\s*(.*)/);
                  const reason = reasonMatch ? reasonMatch[1] : null;

                  return (
                    <div
                      key={note._id}
                      className={`notification-card-premium ${
                        isRejected ? "rejected" : "approved"
                      }`}
                    >
                      <div className="notification-header">
                        <span className="notification-icon">
                          {isRejected ? "❌" : "🎉"}
                        </span>
                        <span>
                          {note.message.split("Reason:")[0]}
                        </span>
                      </div>

                      {reason && (
                        <div className="notification-reason">
                          Reason: <strong>{reason}</strong>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
};

export default StudentDashboard;
