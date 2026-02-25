import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // High-quality Unsplash placeholders matching the brown academic theme
  const heroImage = "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=2070&auto=format&fit=crop";
  // New images from public directory
  const lostFoundImage = "/lost.png";
  const mapImage = "/map.jpg";
  const auditoriumImage = "/audbook.png";
  const bloodImage = "https://images.unsplash.com/photo-1615461066841-6116e61058f4?q=80&w=1974&auto=format&fit=crop";

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setMobileMenuOpen(false);
    }
  };

  return (
    <div className="landing-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">
            <h2>UniLink</h2>
            <span className="logo-tagline">Marian College</span>
          </div>

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          <ul className={`nav-links ${mobileMenuOpen ? 'active' : ''}`}>
            <li><a onClick={() => scrollToSection('home')}>Home</a></li>
            <li><a onClick={() => scrollToSection('about')}>About</a></li>
            <li><a onClick={() => scrollToSection('features')}>Features</a></li>
            <li><a onClick={() => navigate('/login')}>Login</a></li>
          </ul>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="hero-section">
        <video
          autoPlay
          loop
          muted
          playsInline /* For mobile support */
          className="hero-video"
        >
          <source src="/marian.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">
            Academic Journey <br />
            <span className="highlight-text">Begins at UniLink</span>
          </h1>
          <p className="hero-subtitle">
            Your Smart Campus Companion for Marian College Kuttikkanam. Connect, discover, and navigate campus life with ease.
          </p>
          <button className="btn-primary hero-btn" onClick={() => navigate('/login')}>
            Get Started &rarr;
          </button>
        </div>
      </section>

      {/* About/Programs Section */}
      <section id="about" className="about-section">
        <div className="section-container">
          <div className="about-grid">
            <div className="about-text">
              <h2 className="section-title text-left">Smart Campus Features</h2>
              <p className="section-description text-left">
                UniLink simplifies your campus life at Marian College.
                Whether you've lost an item, need to book a venue, or are looking for your way around,
                we've got you covered.
              </p>
              <div className="program-arrow">
                <button className="btn-primary rounded-btn" onClick={() => scrollToSection('features')}>
                  View All Features &nearr;
                </button>
              </div>
            </div>

            <div className="program-images">
              <div className="program-card">
                <div className="program-img-placeholder feature-img" style={{ backgroundImage: `url(${auditoriumImage})` }}></div>
                <span>Auditorium Booking</span>
              </div>
              <div className="program-card">
                <div className="program-img-placeholder feature-img" style={{ backgroundImage: `url(${lostFoundImage})` }}></div>
                <span>Lost & Found</span>
              </div>
              <div className="program-card">
                <div className="program-img-placeholder feature-img" style={{ backgroundImage: `url(${mapImage})` }}></div>
                <span>Campus Map</span>
              </div>
              <div className="program-card">
                <div className="program-img-placeholder feature-img" style={{ backgroundImage: `url(${bloodImage})` }}></div>
                <span>Blood Donor</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section (Redesigned) */}
      <section id="features" className="features-section">
        <div className="section-container">
          <div className="features-banner">
            <div className="features-text">
              <h2 className="section-title white-text">Explore Our <br /> Core Services</h2>
              <a onClick={() => scrollToSection('about')} className="learn-more-link">Learn More &nearr;</a>
            </div>
            <div className="features-description white-text">
              <p>
                <strong>Lost & Found:</strong> Upload photos of lost or found items to help them find their owners.<br />
                <strong>Auditorium Booking:</strong> Easily book campus venues for your events.<br />
                <strong>Campus Map:</strong> Navigate the college effortlessly, perfect for newcomers.<br />
                <strong>Blood Donor:</strong> Find willing blood donors within the campus community.
              </p>
            </div>
            <div className="features-visuals">
              <div className="feature-visual-item" style={{ background: 'linear-gradient(45deg, #2D1B12, #4A2C21)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '3rem' }}>🔍</span>
              </div>
              <div className="feature-visual-item" style={{ background: 'linear-gradient(45deg, #9B5143, #8B4513)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '3rem' }}>📅</span>
              </div>
            </div>
            <h1 className="big-watermark">Features</h1>
          </div>
        </div>
      </section>

      {/* College Info Section */}
      <section id="college" className="details-section">
        <div className="section-container details-grid">
          <div className="tuition-info">
            <h2 className="section-title text-left">Marian College <br /> Kuttikkanam</h2>
            <p className="section-description text-left">
              A premier educational institution committed to academic excellence and holistic development.
              Located in the scenic hills of Kuttikkanam, Kerala.
            </p>
            <button className="btn-primary official-site-btn" onClick={() => window.open('https://mariancollege.org', '_blank')}>Visit Official Site &nearr;</button>
          </div>

          <div className="programs-list">
            <div className="program-category scarlet">
              <h3>Academics</h3>
              <h4>Departments</h4>
              <ul>
                <li>Computer Applications</li>
                <li>Business Administration</li>
                <li>Commerce</li>
                <li>Social Work</li>
              </ul>
            </div>
            <div className="program-category white">
              <h3>Campus Life</h3>
              <h4>Facilities</h4>
              <ul>
                <li>Library & Digital Resources</li>
                <li>Hostels & Accommodation</li>
                <li>Sports Complex</li>
              </ul>
              <h4>Contact</h4>
              <ul>
                <li>unilinkxx@gmail.com</li>
                <li>+91 123 456 7890</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h3>UniLink</h3>
            <p>Connecting Marian College Kuttikkanam</p>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><a onClick={() => scrollToSection('home')}>Home</a></li>
              <li><a onClick={() => scrollToSection('about')}>About</a></li>
              <li><a onClick={() => scrollToSection('features')}>Features</a></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Contact</h4>
            <p>unilinkxx@gmail.com</p>
            <p>Marian College Kuttikkanam</p>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <div className="footer-buttons">
            <button className="pill-btn">Campus Life</button>
          </div>
          <p className="footer-copyright">&copy; 2026 UniLink. All rights reserved.</p>
          <h2 className="footer-cta">Thriving Beyond Classes</h2>
        </div>
      </footer>
    </div>
  );
}

export default Dashboard;
