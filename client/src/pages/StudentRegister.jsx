import "../styles/Login.css";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const StudentRegister = () => {
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const form = e.target;

    const name = form.name.value;
    const email = form.email.value;
    const password = form.password.value;
    const department = form.department.value;

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/signup",
        {
          name,
          email,
          password,
          role: "student",
          department
        }
      );

      setMessage(res.data.message || "OTP sent successfully");

      // Redirect after 2 sec
      setTimeout(() => {
        navigate("/student/verify-otp", {
          state: { email }
        });
      }, 2000);

    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">

      <button
        className="back-home-btn"
        onClick={() => navigate("/")}
      >
        ← Back to Home
      </button>

      <div className="login-card">

        <div
          style={{
            fontSize: "13px",
            color: "#374151",
            cursor: "pointer",
            marginBottom: "14px"
          }}
          onClick={() => navigate("/student/login")}
        >
          ← Back to Login
        </div>

        <h2>Student Registration</h2>
        <p>Create your student account to manage your project</p>

        <form onSubmit={handleSubmit}>
          <input name="name" placeholder="Full Name" required />
          <input name="email" type="email" placeholder="Email address" required />
          <input name="password" type="password" placeholder="Password" required />
          <input name="department" placeholder="Department" required />

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        <div className="divider">
          <span>INFO</span>
        </div>

        <div className="login-note">
          This registration is only for students.
          Faculty and HOD accounts are created by the administration.
        </div>

      </div>
    </div>
  );
};

export default StudentRegister;