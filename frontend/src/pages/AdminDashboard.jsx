import React, { useState, useEffect } from "react";
import axios from "axios";
import "../styles/adminDashboard.css";

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState("users");
    const [users, setUsers] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [items, setItems] = useState([]);
    const [supportRequests, setSupportRequests] = useState([]);
    const [selectedSupport, setSelectedSupport] = useState(null);
    const [loading, setLoading] = useState(false);
    const [profile, setProfile] = useState({
        email: "",
        phone_number: "",
        password: "",
        profile_photo: null
    });
    const [previewUrl, setPreviewUrl] = useState(null);
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalBookings: 0,
        activeItems: 0,
        resolvedItems: 0
    });
    const userId = localStorage.getItem("userId");
    const adminName = localStorage.getItem("userName") || "Admin";

    useEffect(() => {
        if (activeTab === "users") fetchUsers();
        if (activeTab === "bookings") fetchBookings();
        if (activeTab === "items") fetchItems();
        if (activeTab === "profile") fetchProfile();
        if (activeTab === "dashboard") calculateStats();
        if (activeTab === "support") fetchSupportRequests();
    }, [activeTab]);

    useEffect(() => {
        // Calculate stats whenever data changes
        calculateStats();
    }, [users, bookings, items]);

    const calculateStats = () => {
        setStats({
            totalUsers: users.length,
            totalBookings: bookings.length,
            activeItems: items.filter(i => !i.is_resolved).length,
            resolvedItems: items.filter(i => i.is_resolved).length
        });
    };

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://localhost:8000/api/admin/users/");
            setUsers(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchBookings = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://localhost:8000/api/admin/bookings/");
            setBookings(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchItems = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://localhost:8000/api/lostfound/");
            setItems(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchSupportRequests = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://localhost:8000/api/support/list/");
            setSupportRequests(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleResolveSupport = async (id) => {
        try {
            await axios.post(`http://localhost:8000/api/support/resolve/${id}/`);
            fetchSupportRequests();
            alert("Support request marked as resolved!");
        } catch (err) {
            alert("Failed to resolve request");
        }
    };

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const res = await axios.get("http://localhost:8000/api/admin/users/");
            const current = res.data.find(u => u.id === parseInt(userId));
            if (current) {
                setProfile({
                    email: current.email,
                    phone_number: current.phone_number,
                    password: "",
                    profile_photo: null
                });
                if (current.profile_photo) setPreviewUrl(`http://localhost:8000${current.profile_photo}`);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteUser = async (id) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        try {
            await axios.delete(`http://localhost:8000/api/admin/users/${id}/`);
            fetchUsers();
        } catch (err) {
            alert("Delete failed");
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append("email", profile.email);
        data.append("phone_number", profile.phone_number);
        if (profile.password) data.append("password", profile.password);
        if (profile.profile_photo) data.append("profile_photo", profile.profile_photo);

        setLoading(true);
        try {
            const res = await axios.patch(`http://localhost:8000/api/profile/update/${userId}/`, data, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            alert("Profile updated successfully!");
            if (res.data.user.profile_photo) setPreviewUrl(`http://localhost:8000${res.data.user.profile_photo}`);
        } catch (err) {
            alert("Update failed");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = "/login";
    };

    const getRoleBadgeClass = (role) => {
        switch (role?.toLowerCase()) {
            case 'admin': return 'role-badge admin';
            case 'student': return 'role-badge student';
            default: return 'role-badge';
        }
    };

    return (
        <div className="admin-dashboard">
            {/* Decorative Background */}
            <div className="admin-background-decoration">
                <div className="admin-circle admin-circle-1"></div>
                <div className="admin-circle admin-circle-2"></div>
                <div className="admin-circle admin-circle-3"></div>
            </div>

            <div className="admin-content">
                {/* Header */}
                <header className="admin-header">
                    <div className="header-left">
                        <div className="header-icon-wrapper">
                            <span className="header-icon">⚙️</span>
                        </div>
                        <div className="header-text">
                            <h1>Admin Command Center</h1>
                            <p className="header-subtitle">Welcome back, {adminName}</p>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="logout-btn">
                        <span className="btn-icon">🚪</span>
                        Logout
                    </button>
                </header>

                {/* Navigation Tabs */}
                <nav className="admin-tabs">
                    <button
                        className={`tab-btn ${activeTab === "dashboard" ? "active" : ""}`}
                        onClick={() => setActiveTab("dashboard")}
                    >
                        <span className="tab-icon">📊</span>
                        Dashboard
                    </button>
                    <button
                        className={`tab-btn ${activeTab === "users" ? "active" : ""}`}
                        onClick={() => setActiveTab("users")}
                    >
                        <span className="tab-icon">👥</span>
                        Users
                    </button>
                    <button
                        className={`tab-btn ${activeTab === "bookings" ? "active" : ""}`}
                        onClick={() => setActiveTab("bookings")}
                    >
                        <span className="tab-icon">🏛️</span>
                        Bookings
                    </button>
                    <button
                        className={`tab-btn ${activeTab === "items" ? "active" : ""}`}
                        onClick={() => setActiveTab("items")}
                    >
                        <span className="tab-icon">📦</span>
                        Lost & Found
                    </button>
                    <button
                        className={`tab-btn ${activeTab === "support" ? "active" : ""}`}
                        onClick={() => setActiveTab("support")}
                    >
                        <span className="tab-icon">🛠️</span>
                        Support Requests
                    </button>
                    <button
                        className={`tab-btn ${activeTab === "profile" ? "active" : ""}`}
                        onClick={() => setActiveTab("profile")}
                    >
                        <span className="tab-icon">👤</span>
                        My Profile
                    </button>
                </nav>

                {/* Main Content */}
                <main className="content-section">
                    {/* Dashboard Overview */}
                    {activeTab === "dashboard" && (
                        <div className="dashboard-overview">
                            <h2 className="section-title">
                                <span className="title-icon">📊</span>
                                System Overview
                            </h2>
                            <div className="stats-grid">
                                <div className="stat-card users-stat">
                                    <div className="stat-icon">👥</div>
                                    <div className="stat-content">
                                        <h3>{stats.totalUsers}</h3>
                                        <p>Total Users</p>
                                    </div>
                                </div>
                                <div className="stat-card bookings-stat">
                                    <div className="stat-icon">🏛️</div>
                                    <div className="stat-content">
                                        <h3>{stats.totalBookings}</h3>
                                        <p>Total Bookings</p>
                                    </div>
                                </div>
                                <div className="stat-card active-items-stat">
                                    <div className="stat-icon">📦</div>
                                    <div className="stat-content">
                                        <h3>{stats.activeItems}</h3>
                                        <p>Active Items</p>
                                    </div>
                                </div>
                                <div className="stat-card resolved-stat">
                                    <div className="stat-icon">✅</div>
                                    <div className="stat-content">
                                        <h3>{stats.resolvedItems}</h3>
                                        <p>Resolved Items</p>
                                    </div>
                                </div>
                            </div>

                            <div className="quick-actions">
                                <h3>Quick Actions</h3>
                                <div className="action-buttons">
                                    <button className="action-btn" onClick={() => setActiveTab("users")}>
                                        <span className="action-icon">👥</span>
                                        Manage Users
                                    </button>
                                    <button className="action-btn" onClick={() => setActiveTab("bookings")}>
                                        <span className="action-icon">🏛️</span>
                                        View Bookings
                                    </button>
                                    <button className="action-btn" onClick={() => setActiveTab("items")}>
                                        <span className="action-icon">📦</span>
                                        Check Lost & Found
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Users Management */}
                    {activeTab === "users" && (
                        <div className="manage-users">
                            <h2 className="section-title">
                                <span className="title-icon">👥</span>
                                User Management
                            </h2>
                            {loading ? (
                                <div className="loading-state">
                                    <div className="spinner"></div>
                                    <p>Loading users...</p>
                                </div>
                            ) : users.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon">👥</div>
                                    <p>No users found</p>
                                </div>
                            ) : (
                                <div className="table-wrapper">
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>ID</th>
                                                <th>Username</th>
                                                <th>Email</th>
                                                <th>Phone</th>
                                                <th>Role</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.map((u, index) => (
                                                <tr key={u.id} style={{ animationDelay: `${index * 0.05}s` }}>
                                                    <td><span className="id-badge">{u.id}</span></td>
                                                    <td className="user-cell">
                                                        <strong>{u.username}</strong>
                                                    </td>
                                                    <td>{u.email}</td>
                                                    <td>{u.phone_number || 'N/A'}</td>
                                                    <td>
                                                        <span className={getRoleBadgeClass(u.role)}>
                                                            {u.role}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {u.id !== parseInt(userId) && (
                                                            <button
                                                                className="delete-btn"
                                                                onClick={() => handleDeleteUser(u.id)}
                                                            >
                                                                <span className="btn-icon">🗑️</span>
                                                                Delete
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Bookings Management */}
                    {activeTab === "bookings" && (
                        <div className="manage-bookings">
                            <h2 className="section-title">
                                <span className="title-icon">🏛️</span>
                                Auditorium Bookings
                            </h2>
                            {loading ? (
                                <div className="loading-state">
                                    <div className="spinner"></div>
                                    <p>Loading bookings...</p>
                                </div>
                            ) : bookings.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon">🏛️</div>
                                    <p>No bookings found</p>
                                </div>
                            ) : (
                                <div className="table-wrapper">
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>Auditorium</th>
                                                <th>Coordinator</th>
                                                <th>Department</th>
                                                <th>Date</th>
                                                <th>Time</th>
                                                <th>Purpose</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bookings.map((b, index) => (
                                                <tr key={b.id} style={{ animationDelay: `${index * 0.05}s` }}>
                                                    <td><strong>{b.auditorium_name}</strong></td>
                                                    <td>{b.coordinator}</td>
                                                    <td>{b.department || 'N/A'}</td>
                                                    <td>
                                                        <span className="date-badge">{b.booking_date}</span>
                                                    </td>
                                                    <td>
                                                        <span className="time-badge">
                                                            {b.start_time} - {b.end_time}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <strong>{b.program}</strong>
                                                        {b.requirements && (
                                                            <div className="requirements-preview" title={b.requirements}>
                                                                <small>📝 {b.requirements.length > 30 ? b.requirements.substring(0, 30) + "..." : b.requirements}</small>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>

                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Lost & Found Items */}
                    {activeTab === "items" && (
                        <div className="manage-items">
                            <h2 className="section-title">
                                <span className="title-icon">📦</span>
                                Lost & Found Items
                            </h2>
                            {loading ? (
                                <div className="loading-state">
                                    <div className="spinner"></div>
                                    <p>Loading items...</p>
                                </div>
                            ) : items.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon">📦</div>
                                    <p>No items found</p>
                                </div>
                            ) : (
                                <div className="table-wrapper">
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>Type</th>
                                                <th>Description</th>
                                                <th>Uploader</th>
                                                <th>Contact</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {items.map((i, index) => (
                                                <tr key={i.id} style={{ animationDelay: `${index * 0.05}s` }}>
                                                    <td>
                                                        <span className={`type-badge ${i.item_type}`}>
                                                            {i.item_type === 'lost' ? '🔍' : '✅'} {i.item_type.toUpperCase()}
                                                        </span>
                                                    </td>
                                                    <td><strong>{i.description}</strong></td>
                                                    <td>{i.uploader_name}</td>
                                                    <td>{i.contact_phone}</td>
                                                    <td>
                                                        <span className={`status-badge ${i.is_resolved ? 'resolved' : 'active'}`}>
                                                            {i.is_resolved ? '✓ Resolved' : '● Active'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Support Requests */}
                    {activeTab === "support" && (
                        <div className="manage-support">
                            <h2 className="section-title">
                                <span className="title-icon">🛠️</span>
                                Student Support Requests
                            </h2>
                            {loading ? (
                                <div className="loading-state">
                                    <div className="spinner"></div>
                                    <p>Loading requests...</p>
                                </div>
                            ) : supportRequests.length === 0 ? (
                                <div className="empty-state">
                                    <div className="empty-icon">🛠️</div>
                                    <p>No support requests found</p>
                                </div>
                            ) : (
                                <div className="table-wrapper">
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>Date</th>
                                                <th>Student</th>
                                                <th>Contact</th>
                                                <th>Description</th>
                                                <th>Photo</th>
                                                <th>Status</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {supportRequests.map((s, index) => (
                                                <tr key={s.id} style={{ animationDelay: `${index * 0.05}s` }}>
                                                    <td><span className="date-badge">{s.created_at_formatted}</span></td>
                                                    <td><strong>{s.name}</strong><br /><small>{s.email}</small></td>
                                                    <td>{s.phone}</td>
                                                    <td style={{ maxWidth: '200px' }}>{s.description}</td>
                                                    <td>
                                                        {s.photo ? (
                                                            <a href={`http://localhost:8000${s.photo}`} target="_blank" rel="noreferrer">
                                                                <img src={`http://localhost:8000${s.photo}`} alt="Evidence" style={{ width: '40px', height: '40px', borderRadius: '4px', objectFit: 'cover' }} />
                                                            </a>
                                                        ) : 'None'}
                                                    </td>
                                                    <td>
                                                        <span className={`status-badge ${s.is_resolved ? 'resolved' : 'active'}`}>
                                                            {s.is_resolved ? '✓ Resolved' : '● Open'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {!s.is_resolved && (
                                                            <button
                                                                className="resolve-btn-admin"
                                                                onClick={() => handleResolveSupport(s.id)}
                                                                style={{ background: '#10B981', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', marginRight: '8px' }}
                                                            >
                                                                Resolve
                                                            </button>
                                                        )}
                                                        <button
                                                            className="view-btn-admin"
                                                            onClick={() => setSelectedSupport(s)}
                                                            style={{ background: '#3B82F6', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer' }}
                                                        >
                                                            View
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* Support Detail Modal */}
                            {selectedSupport && (
                                <div className="support-detail-modal" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
                                    <div className="modal-content" style={{ background: '#1F2937', padding: '30px', borderRadius: '15px', maxWidth: '600px', width: '90%', color: 'white', position: 'relative' }}>
                                        <button onClick={() => setSelectedSupport(null)} style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', color: 'white', fontSize: '24px', cursor: 'pointer' }}>&times;</button>
                                        <h3 style={{ marginBottom: '20px', borderBottom: '1px solid #374151', paddingBottom: '10px' }}>Issue Details</h3>
                                        <div style={{ marginBottom: '15px' }}>
                                            <strong>Student:</strong> {selectedSupport.name} ({selectedSupport.email})
                                        </div>
                                        <div style={{ marginBottom: '15px' }}>
                                            <strong>Contact:</strong> {selectedSupport.phone}
                                        </div>
                                        <div style={{ marginBottom: '15px' }}>
                                            <strong>Date:</strong> {selectedSupport.created_at_formatted}
                                        </div>
                                        <div style={{ marginBottom: '20px' }}>
                                            <strong>Description:</strong>
                                            <p style={{ marginTop: '10px', background: '#374151', padding: '15px', borderRadius: '8px', lineHeight: '1.6', maxHeight: '300px', overflowY: 'auto' }}>
                                                {selectedSupport.description}
                                            </p>
                                        </div>
                                        {selectedSupport.photo && (
                                            <div style={{ marginBottom: '20px' }}>
                                                <strong>Attached Photo:</strong><br />
                                                <img src={`http://localhost:8000${selectedSupport.photo}`} alt="Attached" style={{ width: '100%', marginTop: '10px', borderRadius: '8px' }} />
                                            </div>
                                        )}
                                        <button onClick={() => setSelectedSupport(null)} style={{ background: '#374151', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', width: '100%' }}>
                                            Close
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Profile Management */}
                    {activeTab === "profile" && (
                        <div className="profile-manage">
                            <h2 className="section-title">
                                <span className="title-icon">👤</span>
                                Admin Profile
                            </h2>
                            <div className="profile-container">
                                <div className="profile-photo-section">
                                    <div className="photo-preview-wrapper">
                                        {previewUrl ? (
                                            <img src={previewUrl} alt="Profile" className="photo-preview" />
                                        ) : (
                                            <div className="photo-placeholder">
                                                <span>{adminName.charAt(0).toUpperCase()}</span>
                                            </div>
                                        )}
                                    </div>
                                    <h3>{adminName}</h3>
                                    <p className="profile-role">Administrator</p>
                                </div>

                                <form onSubmit={handleProfileUpdate} className="profile-form">
                                    <div className="form-group">
                                        <label>Email Address</label>
                                        <input
                                            type="email"
                                            value={profile.email}
                                            onChange={e => setProfile({ ...profile, email: e.target.value })}
                                            placeholder="admin@example.com"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Phone Number</label>
                                        <input
                                            type="text"
                                            value={profile.phone_number}
                                            onChange={e => setProfile({ ...profile, phone_number: e.target.value })}
                                            placeholder="+1 (555) 123-4567"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>New Password</label>
                                        <input
                                            type="password"
                                            value={profile.password}
                                            onChange={e => setProfile({ ...profile, password: e.target.value })}
                                            placeholder="Leave blank to keep current password"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Profile Photo</label>
                                        <div className="file-input-wrapper">
                                            <input
                                                type="file"
                                                id="admin-photo-upload"
                                                accept="image/*"
                                                onChange={e => setProfile({ ...profile, profile_photo: e.target.files[0] })}
                                            />
                                            <label htmlFor="admin-photo-upload" className="file-label">
                                                <span className="file-icon">📷</span>
                                                <span>{profile.profile_photo ? profile.profile_photo.name : "Choose a photo"}</span>
                                            </label>
                                        </div>
                                    </div>

                                    <button type="submit" className="update-btn" disabled={loading}>
                                        {loading ? "Updating..." : "Update Profile"}
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default AdminDashboard;