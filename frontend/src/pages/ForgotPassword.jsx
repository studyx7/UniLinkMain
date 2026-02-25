import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/forgotPassword.css";

function ForgotPassword() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const handleSendOTP = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await axios.post("http://127.0.0.1:8000/api/password-reset/send-otp/", {
                email,
            });
            setSuccessMessage("OTP sent to your email!");
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.error || "Failed to send OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await axios.post("http://127.0.0.1:8000/api/password-reset/verify-otp/", {
                email,
                otp,
            });
            setSuccessMessage("OTP verified!");
            setStep(3);
        } catch (err) {
            setError(err.response?.data?.error || "Invalid OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError("");

        if (newPassword !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (newPassword.length < 6) {
            setError("Password must be at least 6 characters");
            return;
        }

        setLoading(true);

        try {
            await axios.post("http://127.0.0.1:8000/api/password-reset/reset/", {
                email,
                otp,
                new_password: newPassword,
            });
            setSuccessMessage("Password reset successfully! Redirecting to login...");
            setTimeout(() => navigate("/login"), 2000);
        } catch (err) {
            setError(err.response?.data?.error || "Failed to reset password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="forgot-password-container">
                <h2>Reset Password</h2>
                <div className="step-indicator">
                    <span className={step >= 1 ? "active" : ""}>1</span>
                    <span className={step >= 2 ? "active" : ""}>2</span>
                    <span className={step >= 3 ? "active" : ""}>3</span>
                </div>

                {step === 1 && (
                    <form onSubmit={handleSendOTP} className="reset-form">
                        <p>Enter your email to receive an OTP</p>
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        {error && <span className="error-message">{error}</span>}
                        {successMessage && <span className="success-message">{successMessage}</span>}
                        <button type="submit" disabled={loading}>
                            {loading ? "Sending..." : "Send OTP"}
                        </button>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={handleVerifyOTP} className="reset-form">
                        <p>Enter the OTP sent to {email}</p>
                        <input
                            type="text"
                            placeholder="Enter 6-digit OTP"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            maxLength={6}
                            required
                        />
                        {error && <span className="error-message">{error}</span>}
                        {successMessage && <span className="success-message">{successMessage}</span>}
                        <button type="submit" disabled={loading}>
                            {loading ? "Verifying..." : "Verify OTP"}
                        </button>
                        <button type="button" onClick={() => setStep(1)} className="back-btn">
                            Back
                        </button>
                    </form>
                )}

                {step === 3 && (
                    <form onSubmit={handleResetPassword} className="reset-form">
                        <p>Enter your new password</p>
                        <input
                            type="password"
                            placeholder="New Password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                        {error && <span className="error-message">{error}</span>}
                        {successMessage && <span className="success-message">{successMessage}</span>}
                        <button type="submit" disabled={loading}>
                            {loading ? "Resetting..." : "Reset Password"}
                        </button>
                    </form>
                )}

                <div className="back-to-login">
                    <a href="/login">Back to Login</a>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;
