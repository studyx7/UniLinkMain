import React, { useState } from "react";
import "../styles/AuditoriumBooking.css";
// Images now served from public directory


const auditoriumsData = [
  { id: 1, name: "MAGIS", capacity: 500, image: "/aud1.jpg", description: "Main auditorium for large events" },
  { id: 2, name: "Logos", capacity: 100, image: "/aud2.jpg", description: "Perfect for seminars and workshops" },
  { id: 3, name: "BoardRoom", capacity: 25, image: "/board.jpg", description: "Ideal for conferences and meetings" },
];

export default function AuditoriumBooking() {
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({
    coordinator: "",
    department: "",
    program: "",
    date: "",
    start: "",
    end: "",
    requirements: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleBook = async () => {
    if (!form.date || !form.start || !form.end || !form.coordinator || !form.program || !form.department) {
      setMessage("❌ Please fill all required fields");
      setTimeout(() => setMessage(""), 3000);
      return;
    }

    const userId = localStorage.getItem("userId");
    const payload = {
      user_id: userId,
      auditorium_name: selected.name,
      coordinator: form.coordinator,
      department: form.department,
      program: form.program,
      booking_date: form.date,
      start_time: form.start,
      end_time: form.end,
      requirements: form.requirements,
    };

    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/bookings/create/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage("✅ Booking successful!");
        setForm({ coordinator: "", department: "", program: "", date: "", start: "", end: "", requirements: "" });
        setTimeout(() => {
          setMessage("");
          setSelected(null);
        }, 2000);
      } else {
        setMessage("❌ " + (data.message || "Error booking auditorium"));
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (err) {
      setMessage("❌ Server error. Try again later.");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setLoading(false);
    }
  };

  if (!selected) {
    return (
      <div className="auditorium-page-container">
        {/* Decorative Background */}
        <div className="auditorium-background-decoration">
          <div className="auditorium-circle auditorium-circle-1"></div>
          <div className="auditorium-circle auditorium-circle-2"></div>
        </div>

        <div className="auditorium-content">
          <header className="auditorium-header">
            <div className="header-icon-wrapper">
              <span className="header-icon">🏛️</span>
            </div>
            <h2>Auditorium & Board Room Booking</h2>
            <p className="header-subtitle">Select a venue to check availability and make your reservation</p>
          </header>

          <div className="auditorium-grid">
            {auditoriumsData.map((a, index) => (
              <div
                key={a.id}
                className="auditorium-card"
                onClick={() => setSelected(a)}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="card-badge">Available</div>
                <div className="auditorium-image-wrapper">
                  <img src={a.image} alt={a.name} />
                  <div className="image-overlay">
                    <span className="overlay-text">View Details</span>
                  </div>
                </div>
                <div className="auditorium-card-body">
                  <h4>{a.name}</h4>
                  <p className="auditorium-description">{a.description}</p>
                  <div className="card-footer">
                    <div className="capacity-tag">
                      <span className="capacity-icon">👥</span>
                      <span>{a.capacity} Seats</span>
                    </div>
                    <button className="select-btn">
                      <span>Book Now</span>
                      <span className="btn-arrow">→</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auditorium-page-container detail-view">
      {/* Decorative Background */}
      <div className="auditorium-background-decoration">
        <div className="auditorium-circle auditorium-circle-1"></div>
        <div className="auditorium-circle auditorium-circle-2"></div>
      </div>

      <div className="auditorium-content">
        <div className="form-wrapper">
          <button className="back-btn" onClick={() => { setSelected(null); setMessage(""); setForm({ coordinator: "", department: "", program: "", date: "", start: "", end: "", requirements: "" }); }}>
            <span className="btn-arrow-back">←</span>
            Back to Auditoriums
          </button>

          <div className="detail-header">
            <div className="detail-header-content">
              <span className="venue-badge">{selected.name}</span>
              <h2>Reserve Your Venue</h2>
              <p className="detail-subtitle">
                <span className="info-item">
                  <span className="info-icon">👥</span>
                  Capacity: {selected.capacity} Seats
                </span>
              </p>
            </div>
          </div>

          <div className="booking-layout">
            <div className="venue-preview">
              <div className="preview-image-container">
                <img className="detail-image" src={selected.image} alt={selected.name} />
                <div className="image-caption">
                  <span className="caption-icon">🏛️</span>
                  <span>{selected.name} Auditorium</span>
                </div>
              </div>

              <div className="venue-features">
                <h4>Venue Features</h4>
                <ul>
                  <li>
                    <span className="feature-icon">✓</span>
                    Professional Audio System
                  </li>
                  <li>
                    <span className="feature-icon">✓</span>
                    HD Projector & Screen
                  </li>
                  <li>
                    <span className="feature-icon">✓</span>
                    Air Conditioning
                  </li>
                  <li>
                    <span className="feature-icon">✓</span>
                    Stage Lighting
                  </li>
                  <li>
                    <span className="feature-icon">✓</span>
                    WiFi Connectivity
                  </li>
                </ul>
              </div>
            </div>

            <div className="booking-form">
              <h3>
                <span className="form-icon">📝</span>
                Booking Information
              </h3>

              <div className="form-group">
                <label>Coordinator Name *</label>
                <input
                  type="text"
                  placeholder="Enter coordinator name"
                  value={form.coordinator}
                  onChange={(e) => setForm({ ...form, coordinator: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Department *</label>
                <input
                  type="text"
                  placeholder="Enter department name"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Program/Event Name *</label>
                <input
                  type="text"
                  placeholder="Enter program or event name"
                  value={form.program}
                  onChange={(e) => setForm({ ...form, program: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Event Date *</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Start Time *</label>
                  <input
                    type="time"
                    value={form.start}
                    onChange={(e) => setForm({ ...form, start: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>End Time *</label>
                  <input
                    type="time"
                    value={form.end}
                    onChange={(e) => setForm({ ...form, end: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Special Requirements</label>
                <textarea
                  placeholder="Enter any special requirements (e.g., specific audio setup, additional lighting, seating arrangement...)"
                  rows="4"
                  value={form.requirements}
                  onChange={(e) => setForm({ ...form, requirements: e.target.value })}
                />
              </div>

              <button
                className="submit-booking-btn"
                onClick={handleBook}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="btn-spinner"></span>
                    Processing...
                  </>
                ) : (
                  <>
                    <span className="btn-icon">✓</span>
                    Confirm Booking
                  </>
                )}
              </button>

              {message && (
                <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
                  {message}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}