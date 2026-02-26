import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

const HodDashboard = () => {
  const navigate = useNavigate();

  const [data, setData] = useState({
    projects: [],
    logs: [],
    users: [],
  });

  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);

  /* ================= LOGOUT ================= */
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  /* ================= FETCH DATA ================= */
  const fetchHodData = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/projects/hod-dashboard",
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setData({
        projects: res.data.projects || [],
        logs: res.data.logs || [],
        users: res.data.users || [],
      });
    } catch (err) {
      console.error("HOD Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHodData();
  }, []);

  /* ================= UPDATE PROJECT STATUS ================= */
  const updateStatus = async (id, status) => {
    await axios.put(
      `http://localhost:5000/api/projects/${id}/status`,
      { status },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    fetchHodData();
  };

  /* ================= SEND MESSAGE ================= */
  const sendMessage = async (userId, userName) => {
    const message = prompt(`Send message to ${userName}:`);
    if (!message) return;

    await axios.post(
      "http://localhost:5000/api/projects/hod/message",
      { userId, message },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    alert("Message sent successfully ✅");
  };

  /* ================= UPDATE USER ROLE ================= */
  const updateUserRole = async (id, role) => {
    await axios.put(
      `http://localhost:5000/api/users/${id}/role`,
      { role },
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    fetchHodData();
  };

  /* ================= DELETE USER ================= */
  const deleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;

    await axios.delete(
      `http://localhost:5000/api/users/${id}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    fetchHodData();
  };

  if (loading)
    return <h3 style={{ padding: "40px" }}>Loading HOD Dashboard...</h3>;

  return (
    <div className="dashboard-container">
      {/* NAVBAR */}
      <nav className="top-nav">
        <div className="brand">
          HOD <span>Dashboard</span>
        </div>

        <div className="nav-center">
          <span onClick={() => setActiveTab("overview")}>Overview</span>
          <span onClick={() => setActiveTab("analytics")}>Analytics</span>
          <span onClick={() => setActiveTab("logs")}>Activity Logs</span>
          <span onClick={() => setActiveTab("projects")}>All Projects</span>
          <span onClick={() => setActiveTab("users")}>Users</span>
        </div>

        <div className="nav-right">
          <div className="user-badge">HOD</div>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <div className="dashboard-content">
        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <>
            <h3>System Overview</h3>
            <div className="project-grid">
              <Card title="Total Projects" value={data.projects.length} />
              <Card title="Total Logs" value={data.logs.length} />
              <Card title="Total Users" value={data.users.length} />
            </div>
          </>
        )}

        {/* ANALYTICS */}
        {activeTab === "analytics" && (
          <>
            <h3>System Analytics</h3>
            <div style={{ display: "flex", gap: "40px", flexWrap: "wrap" }}>
              <StatusChart projects={data.projects} />
              <DuplicateChart projects={data.projects} />
            </div>
          </>
        )}

        {/* LOGS */}
        {activeTab === "logs" && (
          <>
            <h3>Activity Logs</h3>

            <a
              href="http://localhost:5000/api/projects/export-logs"
              target="_blank"
              rel="noreferrer"
            >
              Export Logs
            </a>

            <div className="notification-list">
              {data.logs.map((log) => (
                <div key={log._id} className="notification-card">
                  <strong>{log.actionBy?.name}</strong> ({log.role}) →{" "}
                  {log.message}
                </div>
              ))}
            </div>
          </>
        )}

        {/* PROJECTS */}
        {activeTab === "projects" && (
          <>
            <h3>All Projects</h3>
            <div className="project-grid">
              {data.projects.map((p) => (
                <div key={p._id} className="project-card-modern">
                  <h4>{p.title}</h4>
                  <p><strong>Student:</strong> {p.studentId?.name}</p>
                  <p><strong>Faculty:</strong> {p.facultyId?.name || "Not Assigned"}</p>

                  <select
                    value={p.status}
                    onChange={(e) => updateStatus(p._id, e.target.value)}
                  >
                    <option>Submitted</option>
                    <option>Approved</option>
                    <option>Rejected</option>
                  </select>
                </div>
              ))}
            </div>
          </>
        )}

        {/* USERS */}
        {activeTab === "users" && (
          <>
  <h3>All Users</h3>

  <div className="users-grid">
    {data.users.map((u) => (
      <div key={u._id} className="user-card-premium">

        <div className="user-header">
          <div>
            <h4>{u.name}</h4>
            <span className={`role-badge ${u.role}`}>
              {u.role}
            </span>
          </div>
        </div>

        <div className="user-actions">

          <button
            onClick={() => sendMessage(u._id, u.name)}
            className="message-btn"
          >
            ✉ Message
          </button>

          <select
            value={u.role}
            onChange={(e) =>
              updateUserRole(u._id, e.target.value)
            }
            className="role-select"
          >
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
          </select>

          <button
            onClick={() => deleteUser(u._id)}
            className="delete-btn-premium"
          >
            🗑 Delete
          </button>

        </div>
      </div>
    ))}
  </div>
</>
        )}
      </div>
    </div>
  );
};

/* CARD COMPONENT */
const Card = ({ title, value }) => (
  <div className="project-card-modern">
    <h4>{title}</h4>
    <p style={{ fontSize: "28px", fontWeight: "600" }}>{value}</p>
  </div>
);

/* STATUS CHART */
const StatusChart = ({ projects }) => {
  const statusData = [
    { name: "Submitted", value: projects.filter(p => p.status === "Submitted").length },
    { name: "Approved", value: projects.filter(p => p.status === "Approved").length },
    { name: "Rejected", value: projects.filter(p => p.status === "Rejected").length }
  ];

  const COLORS = ["#facc15", "#22c55e", "#ef4444"];

  return (
    <PieChart width={300} height={300}>
      <Pie data={statusData} dataKey="value" outerRadius={100}>
        {statusData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
      </Pie>
      <Tooltip />
    </PieChart>
  );
};

/* DUPLICATE CHART */
const DuplicateChart = ({ projects }) => {
  const data = [
    { name: "Low", count: projects.filter(p => p.duplicateScore <= 40).length },
    { name: "Medium", count: projects.filter(p => p.duplicateScore > 40 && p.duplicateScore <= 70).length },
    { name: "High", count: projects.filter(p => p.duplicateScore > 70).length }
  ];

  return (
    <BarChart width={400} height={300} data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="name" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Bar dataKey="count" fill="#3b82f6" />
    </BarChart>
  );
};

export default HodDashboard;
