import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/blood.css";

const BloodSearch = () => {
    const navigate = useNavigate();
    const [bloodGroup, setBloodGroup] = useState("");
    const [donors, setDonors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [view, setView] = useState("search"); // "search" or "chat"
    const [selectedDonor, setSelectedDonor] = useState(null);
    const [chatMessages, setChatMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [stats, setStats] = useState({ donor_count: 0, lives_saved: 0, group_stats: [] });


    React.useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get("http://localhost:8000/api/blood/count/");
                setStats(res.data);
            } catch (err) {
                console.error("Error fetching stats:", err);
            }
        };
        fetchStats();
    }, []);


    const handleSearch = async (e) => {
        e.preventDefault();
        if (!bloodGroup) return;

        setLoading(true);
        setError("");

        try {
            const response = await axios.get(
                `http://localhost:8000/api/blood/search/?blood_group=${encodeURIComponent(
                    bloodGroup
                )}`
            );
            setDonors(response.data);
            if (response.data.length === 0) {
                setError("No donors found for this blood group.");
            }
        } catch (err) {
            console.error("Error searching blood donors:", err);
            setError("Failed to fetch donor details.");
        } finally {
            setLoading(false);
        }
    };

    const handleMarkSaved = async (donorUserId) => {
        const currentUserId = localStorage.getItem("userId");
        if (!currentUserId) return alert("Please login to record a save");
        if (parseInt(currentUserId) === donorUserId) return alert("You cannot save yourself!");

        try {
            const res = await axios.post("http://localhost:8000/api/blood/mark-saved/", {
                donor_user_id: donorUserId,
                saved_by_user_id: currentUserId
            });
            alert(res.data.message);
            // Refresh stats to show new count
            const statsRes = await axios.get("http://localhost:8000/api/blood/count/");
            setStats(statsRes.data);
        } catch (err) {
            console.error("Error marking life saved:", err);
            const errorMsg = err.response?.data?.error || "Failed to record. Please try again.";
            alert(errorMsg);
        }
    };

    const fetchMessages = async (donorUserId) => {

        const currentUserId = localStorage.getItem("userId");
        if (!currentUserId) return;

        try {
            const res = await axios.get(
                `http://localhost:8000/api/direct-message/${currentUserId}/${donorUserId}/`
            );
            setChatMessages(res.data);
        } catch (err) {
            console.error("Error fetching messages:", err);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        const currentUserId = localStorage.getItem("userId");
        if (!currentUserId) return alert("Please login to chat");

        try {
            await axios.post("http://localhost:8000/api/direct-message/send/", {
                sender: currentUserId,
                recipient: selectedDonor.user,
                message: newMessage,
            });
            setNewMessage("");
            fetchMessages(selectedDonor.user);
        } catch (err) {
            console.error(err);
        }
    };

    const openChat = async (donor) => {
        const currentUserId = localStorage.getItem("userId");
        if (!currentUserId) return alert("Please login to chat with donors");
        if (parseInt(currentUserId) === donor.user)
            return alert("You cannot chat with yourself");

        try {
            // Create or get blood chat thread
            const res = await axios.post(
                "http://localhost:8000/api/blood-chat/create/",
                { user1: currentUserId, user2: donor.user }
            );
            // Navigate to unified chat
            navigate("/student/dashboard/messages", {
                state: { type: "BLOOD", threadId: res.data.id, otherUserId: donor.user },
            });
        } catch (err) {
            console.error("Error starting chat:", err);
            alert("Failed to start chat");
        }
    };

    const bloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

    return (
        <div className="blood-search-container">
            {view === "search" ? (
                <>
                    {/* Hero Section */}


                    {/* Search Form */}
                    <form className="search-form" onSubmit={handleSearch}>
                        <div className="search-input-wrapper">
                            <svg
                                className="search-icon"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                                />
                            </svg>
                            <input
                                type="text"
                                placeholder="Enter blood group (e.g., A+, O-, AB+)"
                                value={bloodGroup}
                                onChange={(e) => setBloodGroup(e.target.value)}
                                className="blood-input"
                            />
                        </div>
                        <button type="submit" className="search-btn" disabled={loading}>
                            {loading ? (
                                <span className="loading-spinner"></span>
                            ) : (
                                "Search Donors"
                            )}
                        </button>
                    </form>

                    {/* Stats Section */}
                    <div className="stats-section">
                        <div className="stat-card">
                            <div className="stat-icon">
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                            <h3 className="stat-number">{stats.donor_count}+</h3>
                            <p className="stat-label">Active Donors</p>
                        </div>


                        <div className="stat-card">
                            <div className="stat-icon">
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                            </div>
                            <h3 className="stat-number">{stats.lives_saved}+</h3>
                            <p className="stat-label">Lives Saved</p>
                        </div>


                        <div className="stat-card">
                            <div className="stat-icon">
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="stat-number">24/7</h3>
                            <p className="stat-label">Available Support</p>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon">
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="stat-number">98%</h3>
                            <p className="stat-label">Success Rate</p>
                        </div>
                    </div>

                    {/* Dynamic Blood Groups Section */}
                    <div className="blood-types-section dynamic-stats">
                        <div className="blood-types-header">
                            <h2>Available Blood Groups</h2>
                            <p>Blood groups present in our donor database</p>
                        </div>
                        <div className="blood-types-grid">
                            {stats.group_stats.length > 0 ? (
                                stats.group_stats.map((group) => (
                                    <div
                                        key={group.blood_group}
                                        className="blood-type-item"
                                        onClick={() => setBloodGroup(group.blood_group)}
                                    >
                                        <div className="blood-type-badge">{group.blood_group}</div>
                                        <div className="compatibility-text">
                                            {group.count} {group.count === 1 ? 'Donor' : 'Donors'}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="no-groups-msg">No donors registered yet</div>
                            )}
                        </div>
                    </div>


                    {/* Loading State */}
                    {loading && (
                        <div className="loading-state">
                            <div className="pulse-loader"></div>
                            <p>Searching for donors...</p>
                        </div>
                    )}

                    {/* Error State */}
                    {error && (
                        <div className="error-state">
                            <svg
                                className="error-icon"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                            <p className="error-msg">{error}</p>
                        </div>
                    )}

                    {/* Results */}
                    {!loading && donors.length > 0 && (
                        <div className="results-section">
                            <div className="donors-header">
                                <h2>Available Donors</h2>
                                <span className="donor-count">
                                    {donors.length} {donors.length === 1 ? "donor" : "donors"} found
                                </span>
                            </div>

                            <div className="donor-list">
                                {donors.map((donor) => (
                                    <div key={donor.id} className="donor-card">
                                        <div className="donor-info">
                                            <div className="donor-avatar">
                                                {donor.username.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <h3>{donor.username}</h3>
                                            </div>
                                        </div>

                                        <div className="donor-details">
                                            <div className="detail-item">
                                                <svg
                                                    className="detail-icon"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                                                    />
                                                </svg>
                                                <span className="blood-group-badge">{donor.blood_group}</span>
                                            </div>

                                            <div className="detail-item">
                                                <svg
                                                    className="detail-icon"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                                                    />
                                                </svg>
                                                <span>{donor.role}</span>
                                            </div>

                                            <div className="detail-item">
                                                <svg
                                                    className="detail-icon"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                                    />
                                                </svg>
                                                <span className="availability-badge">
                                                    <span className="availability-dot"></span>
                                                    Available Now
                                                </span>
                                            </div>
                                        </div>

                                        <div className="card-actions">
                                            <button
                                                className="chat-btn-blood"
                                                onClick={() => openChat(donor)}
                                            >
                                                <svg
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth={2}
                                                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                                                    />
                                                </svg>
                                                Start Chat
                                            </button>

                                            <button
                                                className="save-btn-blood"
                                                onClick={() => handleMarkSaved(donor.user)}
                                                title="Mark as Saved Life"
                                            >
                                                <svg
                                                    fill="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                                </svg>
                                                Saved
                                            </button>
                                        </div>

                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* How It Works Section */}
                    <div className="how-it-works">
                        <h2>How It Works</h2>
                        <div className="steps-container">
                            <div className="step-item">
                                <div className="step-number">1</div>
                                <h3>Search for Donors</h3>
                                <p>Enter the required blood type and find compatible donors in your area instantly.</p>
                            </div>
                            <div className="step-item">
                                <div className="step-number">2</div>
                                <h3>Connect Securely</h3>
                                <p>Send a message through our secure platform to coordinate donation details.</p>
                            </div>
                            <div className="step-item">
                                <div className="step-number">3</div>
                                <h3>Save Lives</h3>
                                <p>Complete the donation process and make a life-saving difference in someone's life.</p>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                <div className="blood-chat-box">
                    <button className="back-btn" onClick={() => setView("search")}>
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M10 19l-7-7m0 0l7-7m-7 7h18"
                            />
                        </svg>
                        Back to Results
                    </button>

                    <div className="chat-header">
                        <div className="chat-avatar">
                            {selectedDonor.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="chat-user-info">
                            <h3>{selectedDonor.username}</h3>
                            <p className="chat-blood-group">
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                                    />
                                </svg>
                                {selectedDonor.blood_group}
                            </p>
                        </div>
                    </div>

                    <div className="chat-messages-blood">
                        {chatMessages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`msg-bubble ${msg.sender === parseInt(localStorage.getItem("userId"))
                                    ? "own"
                                    : ""
                                    }`}
                            >
                                <p>{msg.message}</p>
                                <span className="time">
                                    {new Date(msg.sent_at).toLocaleTimeString([], {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </span>
                            </div>
                        ))}
                    </div>

                    <form className="chat-input-form" onSubmit={handleSendMessage}>
                        <input
                            type="text"
                            placeholder="Type your message..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            required
                        />
                        <button type="submit">
                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                                />
                            </svg>
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};

export default BloodSearch;