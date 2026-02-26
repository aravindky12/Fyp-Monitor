import "../styles/Login.css";
import { useState, useEffect } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

const VerifyOtp = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [timer, setTimer] = useState(30);
  const [isResendDisabled, setIsResendDisabled] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    }
  }, [location]);

  // Countdown
  useEffect(() => {
    let interval;

    if (isResendDisabled && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }

    if (timer === 0) {
      setIsResendDisabled(false);
    }

    return () => clearInterval(interval);
  }, [timer, isResendDisabled]);

  const handleVerify = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/verify-otp",
        { email, otp }
      );

      setMessage(res.data.message);

      setTimeout(() => {
        navigate("/student/login");
      }, 2000);

    } catch (err) {
      setError(err.response?.data?.message || "Error verifying OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setMessage("");
    setError("");

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/resend-otp",
        { email }
      );

      setMessage(res.data.message);

      setTimer(30);
      setIsResendDisabled(true);

    } catch (err) {
      setError(err.response?.data?.message || "Error resending OTP");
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

        <h2>Verify Your Email</h2>
        <p>Enter the OTP sent to your registered email</p>

        <form onSubmit={handleVerify}>
          <input type="email" value={email} readOnly />

          <input
            type="text"
            placeholder="Enter 6-digit OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        <div className="divider">
          <span>OR</span>
        </div>

        <div className="register-section">
          <p>Didn't receive the OTP?</p>

          <button
            onClick={handleResend}
            disabled={isResendDisabled}
            style={{
              opacity: isResendDisabled ? 0.6 : 1,
              cursor: isResendDisabled ? "not-allowed" : "pointer"
            }}
          >
            {isResendDisabled
              ? `Resend OTP in ${timer}s`
              : "Resend OTP"}
          </button>
        </div>

      </div>
    </div>
  );
};

export default VerifyOtp;