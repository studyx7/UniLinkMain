import React, { useState, useEffect } from "react";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import SupportRequestModal from "../components/SupportRequestModal";
import "../styles/studentDashboard.css";

const StudentDashboard = () => {
  const location = useLocation();
  const isDashboardHome = location.pathname === "/student/dashboard";

  const [userName, setUserName] = useState("Student");
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [quote, setQuote] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [showSupportModal, setShowSupportModal] = useState(false);
  const navigate = useNavigate();

  const userId = localStorage.getItem("userId");

  const fetchNotifications = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;
    try {
      const res = await axios.get(`http://localhost:8000/api/notifications/${userId}/`);
      setNotifications(res.data);
      setUnreadCount(res.data.filter(n => !n.is_read).length);
    } catch (err) {
      console.error("Error fetching notifications", err);
    }
  };

  const markRead = async (id) => {
    try {
      await axios.post(`http://localhost:8000/api/notifications/read/${id}/`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const clearNotifications = async () => {
    const userId = localStorage.getItem("userId");
    try {
      await axios.post(`http://localhost:8000/api/notifications/clear/${userId}/`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    const userId = localStorage.getItem("userId");
    try {
      await axios.post(`http://localhost:8000/api/notifications/read-all/${userId}/`);
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const quotes = [
    "The beautiful thing about learning is that no one can take it away from you.",
    "Education is the passport to the future.",
    "Success is the sum of small efforts, repeated day in and day out.",
    "Your talent determines what you can do. Your motivation determines how much you are willing to do.",
    "The secret of getting ahead is getting started.",
    "Education is not preparation for life; education is life itself.",
    "The expert in anything was once a beginner.",
    "Learning never exhausts the mind."
  ];

  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    if (storedName) {
      setUserName(storedName);
    }

    const storedPhoto = localStorage.getItem("profilePhoto");
    if (storedPhoto) {
      setProfilePhoto(storedPhoto);
    }

    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(randomQuote);

    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    fetchNotifications();
    const notifTimer = setInterval(fetchNotifications, 30000);

    // Cursor tracking
    const handleMouseMove = (e) => {
      setCursorPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      clearInterval(timer);
      clearInterval(notifTimer);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  // Separate effect for scroll animations to re-run when navigating back to dashboard
  useEffect(() => {
    if (!isDashboardHome) return;

    const observerOptions = {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal-active');
        }
      });
    }, observerOptions);

    // Give a small timeout to ensure DOM is updated
    const timer = setTimeout(() => {
      const revealElements = document.querySelectorAll('.reveal');
      revealElements.forEach(el => observer.observe(el));
    }, 100);

    return () => {
      clearTimeout(timer);
      const revealElements = document.querySelectorAll('.reveal');
      revealElements.forEach(el => observer.unobserve(el));
    };
  }, [isDashboardHome, location.pathname]);


  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const toggleDropdown = () => setShowDropdown(!showDropdown);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const handleNotificationClick = (notification) => {
    if (!notification.is_read) {
      axios.post(`http://localhost:8000/api/notifications/read/${notification.id}/`)
        .then(() => fetchNotifications())
        .catch(err => console.error("Error marking notification as read:", err));
    }

    if (notification.type === 'CHAT') {
      const isBlood = notification.message.includes('Blood Donor');
      navigate('/student/dashboard/messages', {
        state: {
          type: isBlood ? 'BLOOD' : 'LOSTFOUND',
          conversationId: isBlood ? `blood_${notification.related_id}` : undefined
        }
      });
    } else if (notification.related_id) {
      if (notification.type === 'BOOKING') {
        navigate('/student/dashboard/auditorium');
      } else {
        navigate('/student/dashboard/lost-found', {
          state: { itemId: notification.related_id }
        });
      }
    }
  };


  const formatDate = () => {
    return currentTime.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = () => {
    return currentTime.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="student-container">
      {/* Custom Cursor */}
      <div
        className="custom-cursor"
        style={{
          left: `${cursorPosition.x}px`,
          top: `${cursorPosition.y}px`
        }}
      />
      <div
        className="cursor-glow"
        style={{
          left: `${cursorPosition.x}px`,
          top: `${cursorPosition.y}px`
        }}
      />

      {/* Animated Grid Background */}
      <div className="grid-background"></div>
      <div className="gradient-overlay"></div>

      {/* Floating Particles */}
      <div className="particles">
        {[...Array(20)].map((_, i) => (
          <div key={i} className="particle" style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${15 + Math.random() * 10}s`
          }}></div>
        ))}
      </div>

      <header className="dashboard-header">
        <div className="header-content">
          <div className="welcome-section">
            {isDashboardHome ? (
              <>
                <div className="greeting-badge">
                  <span className="badge-icon">✨</span>
                  {getGreeting()}
                </div>
                <h1 className="student-title">
                  Welcome back, <span className="name-highlight">{userName}</span>
                </h1>

                <div className="datetime-display">
                  <div className="date-badge">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" strokeWidth="2" />
                      <line x1="16" y1="2" x2="16" y2="6" strokeWidth="2" strokeLinecap="round" />
                      <line x1="8" y1="2" x2="8" y2="6" strokeWidth="2" strokeLinecap="round" />
                      <line x1="3" y1="10" x2="21" y2="10" strokeWidth="2" />
                    </svg>
                    <span>{formatDate()}</span>
                  </div>
                  <div className="time-badge">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <circle cx="12" cy="12" r="10" strokeWidth="2" />
                      <polyline points="12 6 12 12 16 14" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                    <span>{formatTime()}</span>
                  </div>
                </div>
                <p className="student-quote">
                  <span className="quote-mark">"</span>
                  {quote}
                  <span className="quote-mark">"</span>
                </p>
                <p className="student-subtitle">
                  <span className="subtitle-line"></span>
                  What would you like to explore today?
                  <span className="subtitle-line"></span>
                </p>
              </>
            ) : (
              <div className="breadcrumb-nav">
                <NavLink to="/student/dashboard" className="breadcrumb-link">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <polyline points="9 22 9 12 15 12 15 22" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  Dashboard
                </NavLink>
                <span className="breadcrumb-separator">/</span>
                <span className="breadcrumb-current">
                  {location.pathname.split('/').pop().replace(/-/g, ' ')}
                </span>
              </div>
            )}
          </div>

          <div className="header-actions">
            {/* Help Button */}
            <button
              className="action-btn help-btn"
              onClick={() => setShowSupportModal(true)}
              title="Report an Issue"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="10" strokeWidth="2" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" strokeWidth="2" strokeLinecap="round" />
                <line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span className="btn-label">Help</span>
            </button>

            {/* Messages Button */}
            <button
              className="action-btn messages-btn"
              onClick={() => navigate("messages")}
              title="Messages"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="btn-label">Messages</span>
            </button>

            {/* Notifications */}
            <div className="notification-container">
              <button
                className={`action-btn notif-btn ${unreadCount > 0 ? 'has-unread' : ''}`}
                onClick={() => { setShowNotif(!showNotif); setShowDropdown(false); }}
                title="Notifications"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
                <span className="btn-label">Alerts</span>
              </button>

              {showNotif && (
                <div className="notif-dropdown">
                  <div className="notif-dropdown-header">
                    <h3>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" strokeWidth="2" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeWidth="2" />
                      </svg>
                      Notifications
                    </h3>
                    <div className="notif-header-actions">
                      {notifications.length > 0 && (
                        <>
                          <button onClick={markAllRead} className="mark-all-btn" title="Mark all as read">
                            Read
                          </button>
                          <button onClick={clearNotifications} className="clear-all-btn" title="Clear all notifications">
                            Clear
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="notif-dropdown-list">
                    {notifications.length === 0 ? (
                      <div className="notif-empty">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <circle cx="12" cy="12" r="10" strokeWidth="2" />
                          <line x1="12" y1="8" x2="12" y2="12" strokeWidth="2" strokeLinecap="round" />
                          <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        <p>No new notifications</p>
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          className={`notif-item ${n.is_read ? 'read' : 'unread'}`}
                          onClick={() => handleNotificationClick(n)}
                        >
                          <div className="notif-icon-box">
                            {n.type === 'CHAT' || n.type === 'INQUIRY' ? (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" strokeWidth="2" />
                              </svg>
                            ) : (
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="2" />
                                <line x1="9" y1="9" x2="15" y2="15" strokeWidth="2" />
                                <line x1="15" y1="9" x2="9" y2="15" strokeWidth="2" />
                              </svg>
                            )}
                          </div>
                          <div className="notif-text">
                            <p>{n.message}</p>
                            <span>{n.sent_at}</span>
                          </div>
                          {!n.is_read && <div className="unread-dot"></div>}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}

            <div className="profile-trigger" onClick={() => { toggleDropdown(); setShowNotif(false); }}>
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" className="header-profile-img" />
              ) : (
                <div className="profile-placeholder">
                  <span>{userName.charAt(0).toUpperCase()}</span>
                </div>
              )}
              <div className="status-indicator"></div>
            </div>

            {showDropdown && (
              <div className="profile-dropdown">
                <div className="dropdown-header">
                  <div className="dropdown-avatar">
                    {profilePhoto ? (
                      <img src={profilePhoto} alt="Profile" />
                    ) : (
                      <span>{userName.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="dropdown-user-info">
                    <strong>{userName}</strong>
                    <small>Student Portal</small>
                  </div>
                </div>
                <div className="dropdown-divider"></div>
                <button onClick={() => { navigate("profile"); setShowDropdown(false); }} className="dropdown-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" strokeWidth="2" strokeLinecap="round" />
                    <circle cx="12" cy="7" r="4" strokeWidth="2" />
                  </svg>
                  Profile Settings
                </button>
                <button onClick={handleLogout} className="dropdown-btn logout-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeWidth="2" strokeLinecap="round" />
                    <polyline points="16 17 21 12 16 7" strokeWidth="2" strokeLinecap="round" />
                    <line x1="21" y1="12" x2="9" y2="12" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>

      </header >

      {isDashboardHome && (
        <div className="card-container">
          <NavLink to="lost-found" className={({ isActive }) => `dashboard-card reveal fade-left ${isActive ? 'active' : ''}`}>
            <div className="card-glow"></div>
            <div className="card-shine"></div>
            <div className="card-icon-wrapper">
              <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" strokeWidth="2" />
                <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
                <polyline points="21 15 16 10 5 21" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h2>Lost & Found</h2>
            <p>Report or find lost items on campus</p>
            <div className="card-footer">
              <span className="card-link">Explore</span>
              <svg className="card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <line x1="5" y1="12" x2="19" y2="12" strokeWidth="2" strokeLinecap="round" />
                <polyline points="12 5 19 12 12 19" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          </NavLink>

          <NavLink to="auditorium" className={({ isActive }) => `dashboard-card reveal fade-right ${isActive ? 'active' : ''}`}>
            <div className="card-glow"></div>
            <div className="card-shine"></div>
            <div className="card-icon-wrapper">
              <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" strokeWidth="2" />
                <polyline points="9 22 9 12 15 12 15 22" strokeWidth="2" />
              </svg>
            </div>
            <h2>Auditorium Booking</h2>
            <p>Book auditoriums for events & programs</p>
            <div className="card-footer">
              <span className="card-link">Explore</span>
              <svg className="card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <line x1="5" y1="12" x2="19" y2="12" strokeWidth="2" strokeLinecap="round" />
                <polyline points="12 5 19 12 12 19" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          </NavLink>

          <NavLink to="map" className={({ isActive }) => `dashboard-card reveal fade-left ${isActive ? 'active' : ''}`}>
            <div className="card-glow"></div>
            <div className="card-shine"></div>
            <div className="card-icon-wrapper">
              <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6" strokeWidth="2" strokeLinejoin="round" />
                <line x1="8" y1="2" x2="8" y2="18" strokeWidth="2" />
                <line x1="16" y1="6" x2="16" y2="22" strokeWidth="2" />
              </svg>
            </div>
            <h2>Campus Map</h2>
            <p>Navigate buildings and locations easily</p>
            <div className="card-footer">
              <span className="card-link">Explore</span>
              <svg className="card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <line x1="5" y1="12" x2="19" y2="12" strokeWidth="2" strokeLinecap="round" />
                <polyline points="12 5 19 12 12 19" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          </NavLink>

          <NavLink to="blood" className={({ isActive }) => `dashboard-card reveal fade-right ${isActive ? 'active' : ''}`}>
            <div className="card-glow"></div>
            <div className="card-shine"></div>
            <div className="card-icon-wrapper">
              <svg className="card-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" strokeWidth="2" />
              </svg>
            </div>
            <h2>Blood Donors</h2>
            <p>Search for blood donors in emergency</p>
            <div className="card-footer">
              <span className="card-link">Explore</span>
              <svg className="card-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <line x1="5" y1="12" x2="19" y2="12" strokeWidth="2" strokeLinecap="round" />
                <polyline points="12 5 19 12 12 19" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          </NavLink>
        </div>
      )}

      <div className="outlet-area">
        <Outlet />
      </div>

      <SupportRequestModal
        isOpen={showSupportModal}
        onClose={() => setShowSupportModal(false)}
        userId={userId}
      />
    </div >
  );
};

export default StudentDashboard;