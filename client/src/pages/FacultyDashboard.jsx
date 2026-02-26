import "../styles/Dashboard.css";
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

const FacultyDashboard = () => {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loadingId, setLoadingId] = useState(null);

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
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setProjects(res.data);

      const pending = res.data.filter(
        (p) => p.status === "Submitted"
      );
      setNotifications(pending);

    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Failed to load projects", "error");
    }
  };

  /* ================= APPROVE / REJECT ================= */
  const updateStatus = async (id, status) => {

    const confirm = await Swal.fire({
      title: `${status} this project?`,
      icon: status === "Approved" ? "success" : "warning",
      showCancelButton: true,
      confirmButtonColor:
        status === "Approved" ? "#28a745" : "#dc3545",
      confirmButtonText: `Yes, ${status}`,
    });

    if (!confirm.isConfirmed) return;

    let remark = "";

    if (status === "Rejected") {
      const result = await Swal.fire({
        title: "Enter rejection reason",
        input: "text",
        inputPlaceholder: "Reason...",
        showCancelButton: true,
      });

      if (!result.value) return;
      remark = result.value;
    }

    try {
      setLoadingId(id);

      await axios.put(
        `http://localhost:5000/api/projects/${id}/status`,
        { status, remark },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      Swal.fire("Success!", `Project ${status}`, "success");
      fetchProjects();

    } catch {
      Swal.fire("Error", "Failed to update status", "error");
    } finally {
      setLoadingId(null);
    }
  };

useEffect(() => {
  const token = localStorage.getItem("token");

  if (!token) {
    navigate("/faculty/login");
  } else {
    fetchProjects();
  }
}, []);

  return (
    <div className="dashboard-container">

      {/* ===== NAVBAR ===== */}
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
            Projects
          </span>

          <span
            className={activeTab === "notifications" ? "active-link" : ""}
            onClick={() => setActiveTab("notifications")}
          >
            Notifications
            {notifications.length > 0 && (
              <span className="badge">
                {notifications.length}
              </span>
            )}
          </span>
        </div>

        <div className="nav-right">
          <div className="user-badge">Faculty</div>
          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </nav>

      {/* ===== CONTENT ===== */}
      <div className="dashboard-content">

        {/* ===== DASHBOARD TAB ===== */}
        {activeTab === "dashboard" && (
          <>
            <h3>Student Submissions</h3>

            <div className="project-grid">
              {projects.map((project) => (
                <div
                  key={project._id}
                  className="project-card-modern"
                >

                  <span
                    className={`status-chip ${project.status?.toLowerCase() || "submitted"}`}
                  >
                    {project.status}
                  </span>

       {/* Title + Similarity */}
<div className="title-row">
  <h4>{project.title}</h4>

</div>


                  <p className="tech-stack">
                    {project.frontend} / {project.backend} / {project.database}
                  </p>

                  <p className="project-description">
                    {project.description}
                  </p>

                  <div className="student-info">
                    <strong>
                      {project.studentId?.name}
                    </strong>
                    <span>
                      {project.studentId?.email}
                    </span>
                  </div>

                  <div className="card-actions">


<span
  className={`dup-badge-inline ${
    Number(project.duplicateScore) > 70
      ? "high"
      : Number(project.duplicateScore) > 40
      ? "medium"
      : "low"
  }`}
>
  Similarity: {Number(project.duplicateScore || 0)}%
</span>

{Number(project.duplicateScore) > 40 &&
  project.matchedProjectId?.studentId?.name && (
    <div style={{ marginTop: "5px", fontSize: "13px", color: "#ef4444" }}>
      Similar to: <strong>
        {project.matchedProjectId.studentId.name}
      </strong>
    </div>
)}
  
                    {project.status === "Submitted" && (
                      <>
                        <button
                          className="approve-btn-modern"
                          disabled={loadingId === project._id}
                          onClick={() =>
                            updateStatus(
                              project._id,
                              "Approved"
                            )
                          }
                        >
                          {loadingId === project._id
                            ? "Processing..."
                            : "✔ Approve"}
                        </button>

                        <button
                          className="reject-btn-modern"
                          disabled={loadingId === project._id}
                          onClick={() =>
                            updateStatus(
                              project._id,
                              "Rejected"
                            )
                          }
                        >
                          {loadingId === project._id
                            ? "Processing..."
                            : "✖ Reject"}
                        </button>
                      </>
                    )}

                    {project.file && (
                      <a
                        href={`http://localhost:5000/uploads/${project.file}`}
                        target="_blank"
                        rel="noreferrer"
                        className="link-btn-modern"
                      >
                        📄 View PPT
                      </a>
                    )}
                  </div>

                </div>
              ))}
            </div>
          </>
        )}

        {/* ===== PROJECTS TAB ===== */}
        {activeTab === "projects" && (
          <>
            <h3>All Projects</h3>

            <div className="project-grid">
              {projects.map((project) => (
                <div
                  key={project._id}
                  className="project-card-modern"
                >
                  <h4>{project.title}</h4>
                  <p>Status: {project.status}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ===== NOTIFICATIONS TAB ===== */}
        {activeTab === "notifications" && (
          <>
            <h3>New Submissions</h3>

            {notifications.length === 0 ? (
              <p>No new submissions.</p>
            ) : (
              <div className="notification-list">
                {notifications.map((p) => (
                  <div
                    key={p._id}
                    className="notification-card"
                  >
                    🔔 <strong>{p.studentId?.name}</strong>
                    submitted <b>"{p.title}"</b>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

      </div>
    </div>  
  );
};

export default FacultyDashboard;
