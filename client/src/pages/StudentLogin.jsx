import "../styles/Login.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const StudentLogin = () => {
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;

    const email = form.email.value;
    const password = form.password.value;

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email,
          password
        }
      );

      // ✅ Save token
      localStorage.setItem("token", res.data.token);

      // ✅ Go to dashboard
      navigate("/student/dashboard");

    } catch (err) {
      const message = err.response?.data?.message;

      // 🚨 If student not verified
      if (message === "Please verify your email first") {
        alert("Please verify your email first");

        // Redirect to OTP page and pass email
        navigate("/student/verify-otp", {
          state: { email }
        });

      } else {
        alert(message || "Invalid credentials");
      }
    }
  };

  return (
    <div className="login-container">

      {/* 🔙 BACK BUTTON */}
      <button className="back-home-btn" onClick={() => navigate("/")}>
        ← Back to Home
      </button>

      <div className="login-card">
        <h2>Student Login</h2>
        <p>Access your project workspace</p>

        <form onSubmit={handleSubmit}>
          <input
            name="email"
            type="email"
            placeholder="Email address"
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            required
          />

          <button type="submit">Login</button>
        </form>

<div className="forgot-password"
     onClick={() => navigate("/student/forgot-password")}>
  Forgot Password?
</div>

        <div className="divider">
          <span>OR</span>
        </div>

        <div className="register-section">
          <p>New student?</p>
          <button onClick={() => navigate("/student/register")}>
            Create Student Account
          </button>
        </div>
        <div style={{ textAlign: "right", fontSize: "13px" }}>


<div className="divider">
  <span>OR</span>
</div>
</div>

        <div className="login-note">
          Only students can self-register. Faculty & HOD access is restricted.
        </div>
      </div>
    </div>
  );
};

export default StudentLogin;