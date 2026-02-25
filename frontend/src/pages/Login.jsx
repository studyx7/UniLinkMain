import "../styles/login.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
    role: "student",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false); // Added loading state

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/login/",
        formData
      );

      // Save user details to localStorage for global use
      localStorage.setItem("role", response.data.role);
      localStorage.setItem("userId", response.data.id);
      localStorage.setItem("userName", response.data.username);
      if (response.data.profile_photo) {
        localStorage.setItem("profilePhoto", `http://localhost:8000${response.data.profile_photo}`);
      } else {
        localStorage.removeItem("profilePhoto");
      }

      // Navigation logic based on role - Unified dashboard for all except admin
      if (response.data.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        // All other roles (student, staff, visitor) use the same dashboard
        navigate("/student/dashboard");
      }

    } catch (err) {
      // Handles 401, 404, or 500 errors from backend
      setError(err.response?.data?.error || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="login-container">
        <div className="back-to-dashboard">
          <a onClick={() => navigate("/")}>&larr; Back to Dashboard</a>
        </div>
        <h2>UniLink Login</h2>

        <form onSubmit={handleSubmit} className="login-form">
          <input
            name="identifier"
            placeholder="Username or Email"
            value={formData.identifier}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <div className="forgot-password-link">
            <a href="/forgot-password">Forgot Password?</a>
          </div>


          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            required
          >
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>

          {error && <span className="error-message">{error}</span>}

          <button type="submit" disabled={loading}>
            {loading ? "Authenticating..." : "Login"}
          </button>

          <div className="signup-prompt">
            <span>Don't have an account? </span>
            <a href="/signup">Sign Up</a>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;