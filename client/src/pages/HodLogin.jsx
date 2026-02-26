import "../styles/Login.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const HodLogin = () => {
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email: form.email.value,
          password: form.password.value
        }
      );

      localStorage.setItem("token", res.data.token);

      if (res.data.role !== "hod") {
        alert("Access denied. HOD only.");
        return;
      }

      navigate("/hod/dashboard");

    } catch {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="auth-container hod-bg">
       {/* Back Button */}
        <button className="back-btn" onClick={() => navigate("/")}>
          ← Back to Home
        </button>
      <div className="auth-card">
        {/* Role Badge */}
        <span className="role-badge hod">HEAD OF DEPARTMENT</span>

        <h2>HOD Login</h2>
        <p className="auth-subtitle">
          Department level project monitoring
        </p>

        <form onSubmit={handleSubmit}>
          <input
            name="email"
            type="email"
            placeholder="Official Email"
            required
          />

          <input
            name="password"
            type="password"
            placeholder="Password"
            required
          />

          <button type="submit" className="hod-btn">
            Login as HOD
          </button>
        </form>

        <div className="login-note">
          HOD accounts are created by system administrator only.
        </div>

      </div>
    </div>
  );
};

export default HodLogin;
