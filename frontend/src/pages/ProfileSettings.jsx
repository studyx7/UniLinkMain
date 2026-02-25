import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/studentDashboard.css";

const ProfileSettings = () => {
    const navigate = useNavigate();
    const userId = localStorage.getItem("userId");
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        phone_number: "",
        password: "",
        confirmPassword: "",
        profile_photo: null,
    });
    const [preview, setPreview] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const response = await axios.get(`http://localhost:8000/api/all-users/`);
                const currentUser = response.data.find(u => u.id === parseInt(userId));
                if (currentUser) {
                    setFormData({
                        username: currentUser.username || "",
                        email: currentUser.email || "",
                        phone_number: currentUser.phone_number || "",
                        password: "",
                        confirmPassword: "",
                        profile_photo: null,
                    });
                    if (currentUser.profile_photo) {
                        setPreview(`http://localhost:8000${currentUser.profile_photo}`);
                    }
                }
            } catch (err) {
                console.error("Error fetching user data", err);
            }
        };
        fetchUserData();
    }, [userId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, profile_photo: file });
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        if (formData.password && formData.password !== formData.confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        const data = new FormData();
        data.append("username", formData.username);
        if (formData.email) data.append("email", formData.email);
        if (formData.phone_number) data.append("phone_number", formData.phone_number);
        if (formData.password) data.append("password", formData.password);
        if (formData.profile_photo) {
            data.append("profile_photo", formData.profile_photo);
        }

        try {
            const response = await axios.patch(`http://localhost:8000/api/profile/update/${userId}/`, data, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            setMessage(response.data.message);

            // Update localStorage with new values
            const updatedUser = response.data.user;
            localStorage.setItem("userName", updatedUser.username);
            if (updatedUser.profile_photo) {
                localStorage.setItem("profilePhoto", `http://localhost:8000${updatedUser.profile_photo}`);
            }

            setTimeout(() => {
                navigate("/student/dashboard");
                window.location.reload();
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.error || "Failed to update profile");
        }
    };

    return (
        <div className="profile-settings-container">
            <h2>Profile Settings</h2>
            {message && <div className="success-message">{message}</div>}
            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit} className="profile-form">
                <div className="profile-photo-section">
                    <div className="photo-preview">
                        {preview ? (
                            <img src={preview} alt="Profile Preview" />
                        ) : (
                            <div className="placeholder-photo">No Photo</div>
                        )}
                    </div>
                    <input type="file" accept="image/*" onChange={handleFileChange} id="photo-upload" hidden />
                    <label htmlFor="photo-upload" className="upload-btn">Upload Photo</label>
                </div>

                <div className="form-group">
                    <label>Username (Rename)</label>
                    <input name="username" value={formData.username} onChange={handleChange} placeholder="New Name" />
                </div>

                <div className="form-group">
                    <label>Email</label>
                    <input name="email" value={formData.email} onChange={handleChange} placeholder="Email" />
                </div>

                <div className="form-group">
                    <label>Phone Number</label>
                    <input name="phone_number" value={formData.phone_number} onChange={handleChange} placeholder="Phone Number" />
                </div>

                <div className="form-group">
                    <label>New Password</label>
                    <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="New Password" />
                </div>

                <div className="form-group">
                    <label>Confirm Password</label>
                    <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} placeholder="Confirm Password" />
                </div>

                <button type="submit" className="save-btn">Save Changes</button>
            </form>
        </div>
    );
};

export default ProfileSettings;
