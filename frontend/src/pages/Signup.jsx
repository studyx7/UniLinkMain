import "../styles/signup.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function Signup() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone_number: "",
    role: "student",
    blood_group: "",
    password: "",
    confirm_password: "",
  });

  const [errors, setErrors] = useState({});

  // ---------------- VALIDATION ----------------
  const validateField = (name, value) => {
    let error = "";

    if (name === "username" && !value.trim()) {
      error = "Username is required";
    }

    if (name === "email") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        error = "Enter a valid email address";
      }
    }

    if (name === "phone_number") {
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(value)) {
        error = "Phone number must be 10 digits";
      }
    }

    if (name === "password") {
      const passRegex = /^(?=.*[A-Z]).{8,}$/;
      if (!passRegex.test(value)) {
        error =
          "Password must be at least 8 characters with one uppercase letter";
      }
    }

    if (name === "confirm_password" && value !== formData.password) {
      error = "Passwords do not match";
    }

    return error;
  };

  // ---------------- HANDLE CHANGE ----------------
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    const error = validateField(name, value);
    setErrors({ ...errors, [name]: error });
  };

  // ---------------- CHECK EMAIL / PHONE ----------------
  const checkExists = async (field, value) => {
    if (!value) return;

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/check-user/",
        { [field]: value }
      );

      if (res.data.email_exists) {
        setErrors((prev) => ({ ...prev, email: "Email already exists" }));
      }

      if (res.data.phone_exists) {
        setErrors((prev) => ({
          ...prev,
          phone_number: "Phone number already exists",
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- SUBMIT ----------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    let newErrors = {};
    Object.keys(formData).forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/signup/",
        {
          username: formData.username,
          email: formData.email,
          phone_number: formData.phone_number,
          role: formData.role,
          blood_group: formData.blood_group,
          password: formData.password,
        }
      );

      alert(response.data.message || "Signup successful");

      // ✅ Save role for later use
      localStorage.setItem("role", response.data.role);
      localStorage.setItem("userId", response.data.id);
      localStorage.setItem("userName", response.data.username);
      if (response.data.profile_photo) {
        localStorage.setItem("profilePhoto", `http://localhost:8000${response.data.profile_photo}`);
      } else {
        localStorage.removeItem("profilePhoto");
      }

      // ✅ ROLE-BASED REDIRECT - Unified dashboard for all except admin
      if (response.data.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        // All other roles (student, staff, visitor) use the same dashboard
        navigate("/student/dashboard");
      }
    } catch (error) {
      console.error(error);
      alert(
        error.response?.data?.error || "Signup failed. Try again later."
      );
    }
  };

  // ---------------- UI ----------------
  return (
    <div className="auth-page">
      <div className="signup-container">
        <h2>UniLink Signup</h2>

        <form onSubmit={handleSubmit} className="signup-form" autoComplete="off">
          <input
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            autoComplete="off"
          />
          {errors.username && <span className="error">{errors.username}</span>}

          <input
            name="email"
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            onBlur={() => checkExists("email", formData.email)}
            autoComplete="off"
          />
          {errors.email && <span className="error">{errors.email}</span>}

          <input
            name="phone_number"
            placeholder="Phone Number"
            value={formData.phone_number}
            onChange={handleChange}
            onBlur={() => checkExists("phone_number", formData.phone_number)}
            autoComplete="off"
          />
          {errors.phone_number && (
            <span className="error">{errors.phone_number}</span>
          )}

          <select name="role" value={formData.role} onChange={handleChange}>
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>

          <input
            name="blood_group"
            placeholder="Blood Group"
            value={formData.blood_group}
            onChange={handleChange}
            autoComplete="off"
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="new-password"
          />
          {errors.password && <span className="error">{errors.password}</span>}

          <input
            type="password"
            name="confirm_password"
            placeholder="Confirm Password"
            value={formData.confirm_password}
            onChange={handleChange}
            autoComplete="new-password"
          />
          {errors.confirm_password && (
            <span className="error">{errors.confirm_password}</span>
          )}



          <button type="submit">Signup</button>
        </form>
      </div>
    </div>
  );

}

export default Signup;
