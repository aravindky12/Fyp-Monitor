import "../styles/Login.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const CommonLogin = () => {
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

      console.log("LOGIN RESPONSE:", res.data); // 🔥 ADD THIS

      const { token, role } = res.data;

     localStorage.setItem("token", res.data.token);



      // 🔥 ROLE BASED REDIRECT
      if (role === "admin") navigate("/admin/dashboard");
      else if (role === "faculty") navigate("/faculty/dashboard");
      else if (role === "hod") navigate("/hod/dashboard");
      else navigate("/student/dashboard");

    } catch {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="login-container">
      <button className="back-home-btn" onClick={() => navigate("/")}>
  ← Back to Home
</button>

      <div className="login-card">
        <h2>Login</h2>
        <p>Authorized users only</p>

        <form onSubmit={handleSubmit}>
          <input name="email" type="email" placeholder="Email" required />
          <input
            name="password"
            type="password"
            placeholder="Password"
            required
          />
          <button type="submit">Login</button>
        </form>
      </div>
    </div>
  );
};

export default CommonLogin;
