import "../styles/Auth.css";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const FacultyLogin = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        form
      );

      localStorage.setItem("token", res.data.token);

      if (res.data.role === "faculty") {
        navigate("/faculty/dashboard");
      } else {
        alert("Access denied");
      }

    } catch (err) {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="auth-container">

      {/* BACK BUTTON */}
      <button className="back-btn" onClick={() => navigate("/")}>
        ← Back to Home
      </button>

      <div className="auth-card">

        <span className="role-badge">FACULTY</span>

        <h2>Faculty Login</h2>
        <p className="auth-subtitle">
          Authorized faculty members only
        </p>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            onChange={handleChange}
            required
          />

          <button className="auth-btn">
            Login
          </button>
        </form>

        <p className="auth-footer">
          Faculty accounts are created by the administrator.
        </p>

      </div>
    </div>
  );
};

export default FacultyLogin;
