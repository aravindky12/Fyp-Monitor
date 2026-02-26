import "../styles/Dashboard.css";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "faculty"
  });

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        "http://localhost:5000/api/admin/create-user",
        form,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      alert(`${form.role.toUpperCase()} account created`);
      setForm({ name: "", email: "", password: "", role: "faculty" });

    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(err.response?.data?.message || "Failed to create account");
    }
  };

  return (
    <div className="dashboard-container">

      {/* ===== PREMIUM TOP NAV ===== */}
      <div className="top-nav">
        <div className="brand">
          FYP<span>Monitor</span>
        </div>

        <div className="nav-right">
          <div className="user-badge">Admin</div>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* ===== MAIN CONTENT ===== */}
      <div className="dashboard-content">

        <section>
          <h3>Create Faculty / HOD Account</h3>

          <form className="project-form" onSubmit={handleSubmit}>

            <div className="form-row">
              <input
                name="name"
                placeholder="Full Name"
                value={form.name}
                onChange={handleChange}
                required
              />
              <input
                name="email"
                placeholder="Email Address"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-row">
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                required
              />

              <select
                name="role"
                value={form.role}
                onChange={handleChange}
              >
                <option value="faculty">Faculty</option>
                <option value="hod">HOD</option>
              </select>
            </div>

            <button className="submit-btn">
              Create Account
            </button>

          </form>
        </section>

      </div>
    </div>
  );
};

export default AdminDashboard;
