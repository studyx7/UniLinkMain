import React, { useState, useMemo } from 'react';
import '../styles/CampusMap.css';

const CAMPUS_DATA = [
  // Administrative Block
  { block: "Administrative", floor: "Ground Floor", name: "Principal Room", id: "A1/1" },
  { block: "Administrative", floor: "Ground Floor", name: "Vice Principal Room 1", id: "a1/2" },
  { block: "Administrative", floor: "Ground Floor", name: "Administrator Room", id: "A1/3" },
  { block: "Administrative", floor: "Ground Floor", name: "Parlour Room", id: "A1/4" },
  { block: "Administrative", floor: "Ground Floor", name: "Administrative Office", id: "a1/5" },
  { block: "Administrative", floor: "Ground Floor", name: "Conference Hall", id: "a1/6" },
  { block: "Administrative", floor: "1st Floor", name: "Software Lab 1", id: "a2/1" },
  { block: "Administrative", floor: "1st Floor", name: "Software Lab 2", id: "a2/2" },
  { block: "Administrative", floor: "1st Floor", name: "Software Lab 3", id: "a2/3" },
  { block: "Administrative", floor: "1st Floor", name: "Finance Department", id: "a2/4" },
  { block: "Administrative", floor: "1st Floor", name: "Department of Law", id: "a2/5" },
  { block: "Administrative", floor: "2nd Floor", name: "Library", id: "a3/1" },
  { block: "Administrative", floor: "2nd Floor", name: "Library Toilet", id: "a3/2" },
  { block: "Administrative", floor: "3rd Floor", name: "MCA Department", id: "a4/1" },
  { block: "Administrative", floor: "3rd Floor", name: "MCA 1st Year", id: "a4/2" },
  { block: "Administrative", floor: "3rd Floor", name: "MCA 2nd Year", id: "a4/3" },
  { block: "Administrative", floor: "3rd Floor", name: "MCA Toilet", id: "a4/4" },

  // Academic Block
  { block: "Academic", floor: "-1 Floor", name: "BCom 2nd Year (Aided)", id: "A-1/1" },
  { block: "Academic", floor: "-1 Floor", name: "BCom 3rd Year (Aided)", id: "a-1/2" },
  { block: "Academic", floor: "-1 Floor", name: "BCom 2nd Year (Self)", id: "a-1/3" },
  { block: "Academic", floor: "-1 Floor", name: "BCom 3rd Year (Self)", id: "a-1/4" },
  { block: "Academic", floor: "-1 Floor", name: "BCom 2nd Year (ACCA)", id: "a-1/5" },
  { block: "Academic", floor: "-1 Floor", name: "BCom 3rd Year (ACCA)", id: "a-1/6" },
  { block: "Academic", floor: "-1 Floor", name: "MCom 2nd Year (Aided)", id: "a-1/7" },
  { block: "Academic", floor: "-1 Floor", name: "MCom 2nd Year (Self)", id: "a-1/8" },
  { block: "Academic", floor: "-1 Floor", name: "Sahya Office", id: "a-1/9" },
  { block: "Academic", floor: "-1 Floor", name: "Student Council Office", id: "a-1/10" },
  { block: "Academic", floor: "Ground Floor", name: "SCAPS Department (BCom)", id: "a1/1" },
  { block: "Academic", floor: "Ground Floor", name: "BCom 1st Year (ACCA)", id: "a1/2" },
  { block: "Academic", floor: "Ground Floor", name: "BCom 1st Year (Aided)", id: "a1/3" },
  { block: "Academic", floor: "Ground Floor", name: "BCom 1st Year (Self)", id: "a1/4" },
  { block: "Academic", floor: "Ground Floor", name: "MMart (Cafeteria)", id: "a1/5" },
  { block: "Academic", floor: "Ground Floor", name: "Girls Toilet", id: "a1/6" },
  { block: "Academic", floor: "Ground Floor", name: "MCom 1st Year (Aided)", id: "a1/6" },
  { block: "Academic", floor: "Ground Floor", name: "MCom 2nd Year (Self)", id: "a1/7" },
  { block: "Academic", floor: "1st Floor", name: "BCA Aided Department", id: "a2/1" },
  { block: "Academic", floor: "1st Floor", name: "BCA 1st Year (Aided)", id: "a2/2" },
  { block: "Academic", floor: "1st Floor", name: "BCA 2nd Year (Aided)", id: "a2/5" },
  { block: "Academic", floor: "1st Floor", name: "BCA 3rd Year (Aided)", id: "a2/3" },
  { block: "Academic", floor: "1st Floor", name: "BCA 1st Year (Self)", id: "a2/7" },
  { block: "Academic", floor: "1st Floor", name: "BCA 2nd Year (Self)", id: "a2/6" },
  { block: "Academic", floor: "1st Floor", name: "BCA 3rd Year (Self)", id: "a2/4" },
  { block: "Academic", floor: "1st Floor", name: "BCA Self Department", id: "a2/8" },

  // Vattakuzhy Block
  { block: "Vattakuzhy", floor: "-1 Floor", name: "Department of Economics", id: "a-1/1" },
  { block: "Vattakuzhy", floor: "-1 Floor", name: "Department of IQAC and Vice Principal 2 Room", id: "a-1/2" },
  { block: "Vattakuzhy", floor: "-1 Floor", name: "Scholarship Office", id: "a-1/3" },
  { block: "Vattakuzhy", floor: "-1 Floor", name: "Toilet Male", id: "a-1/4" },
  { block: "Vattakuzhy", floor: "-1 Floor", name: "1st Year Economics", id: "a-1/5" },
  { block: "Vattakuzhy", floor: "-1 Floor", name: "2nd Year Economics", id: "a-1/6" },
  { block: "Vattakuzhy", floor: "-1 Floor", name: "3rd Year Economics", id: "a-1/7" },
  { block: "Vattakuzhy", floor: "Ground Floor", name: "Exam Cell Office", id: "a1/1" },
  { block: "Vattakuzhy", floor: "Ground Floor", name: "Chapel", id: "a1/2" },
  { block: "Vattakuzhy", floor: "Ground Floor", name: "Toilet Female", id: "a1/3" },
  { block: "Vattakuzhy", floor: "Ground Floor", name: "Lift", id: "a1/4" },
  { block: "Vattakuzhy", floor: "1st Floor", name: "MHTM Department", id: "a2/1" },
  { block: "Vattakuzhy", floor: "1st Floor", name: "MHTM 1st Year", id: "a2/2" },
  { block: "Vattakuzhy", floor: "1st Floor", name: "MHTM 2nd Year", id: "a2/3" },
  { block: "Vattakuzhy", floor: "1st Floor", name: "Toilet Male", id: "a2/4" },
  { block: "Vattakuzhy", floor: "1st Floor", name: "Marian Studio", id: "a2/5" },
  { block: "Vattakuzhy", floor: "1st Floor", name: "MCMS Department", id: "a2/6" },
  { block: "Vattakuzhy", floor: "1st Floor", name: "1st Year of MCMS", id: "a2/7" },
  { block: "Vattakuzhy", floor: "1st Floor", name: "2nd Year of MCMS", id: "a2/8" },
  { block: "Vattakuzhy", floor: "1st Floor", name: "MCMS Museum", id: "a2/9" },
  { block: "Vattakuzhy", floor: "2nd Floor", name: "BBA Department", id: "a3/1" },
  { block: "Vattakuzhy", floor: "2nd Floor", name: "1st Year BBA", id: "a3/2" },
  { block: "Vattakuzhy", floor: "2nd Floor", name: "2nd Year BBA", id: "a3/3" },
  { block: "Vattakuzhy", floor: "2nd Floor", name: "3rd Year BBA", id: "a3/4" },
  { block: "Vattakuzhy", floor: "2nd Floor", name: "Toilet Female", id: "a3/5" },
  { block: "Vattakuzhy", floor: "3rd Floor", name: "Department of English (BACE)", id: "a4/1" },
  { block: "Vattakuzhy", floor: "3rd Floor", name: "BACE 1st Years", id: "a4/2" },
  { block: "Vattakuzhy", floor: "3rd Floor", name: "BACE 2nd Year", id: "a4/3" },
  { block: "Vattakuzhy", floor: "3rd Floor", name: "BACE 3rd Year", id: "a4/4" },
  { block: "Vattakuzhy", floor: "3rd Floor", name: "Department of Maths (BSc Maths)", id: "a4/5" },
  { block: "Vattakuzhy", floor: "3rd Floor", name: "Maths 1st Year", id: "a4/6" },
  { block: "Vattakuzhy", floor: "3rd Floor", name: "Maths 2nd Year", id: "a4/7" },
  { block: "Vattakuzhy", floor: "3rd Floor", name: "Maths 3rd Year", id: "a4/8" },
  { block: "Vattakuzhy", floor: "3rd Floor", name: "Toilet Male", id: "a4/9" },
  { block: "Vattakuzhy", floor: "4th Floor", name: "Department of Physics", id: "a5/1" },
  { block: "Vattakuzhy", floor: "4th Floor", name: "1st Year Physics", id: "a5/2" },
  { block: "Vattakuzhy", floor: "4th Floor", name: "2nd Year Physics", id: "a5/3" },
  { block: "Vattakuzhy", floor: "4th Floor", name: "3rd Year Physics", id: "a5/4" },
  { block: "Vattakuzhy", floor: "4th Floor", name: "4th Year Physics", id: "a5/5" },
  { block: "Vattakuzhy", floor: "4th Floor", name: "5th Year Physics", id: "a5/6" },
  { block: "Vattakuzhy", floor: "4th Floor", name: "Chemistry Lab", id: "a5/7" },
  { block: "Vattakuzhy", floor: "4th Floor", name: "Toilet Female", id: "a5/8" },
  { block: "Vattakuzhy", floor: "5th Floor", name: "Examination Hall Gate 1", id: "a6/1" },
  { block: "Vattakuzhy", floor: "5th Floor", name: "Examination Hall Gate 2", id: "a6/2" },

  // MAGIS Block
  { block: "MAGIS", floor: "1st Floor", name: "Main Auditorium Gate 1", id: "a2/1" },
  { block: "MAGIS", floor: "1st Floor", name: "Main Auditorium Gate 2", id: "a2/2" },
  { block: "MAGIS", floor: "1st Floor", name: "Main Auditorium Gate 3", id: "a2/3" },
  { block: "MAGIS", floor: "1st Floor", name: "Main Auditorium Gate 4", id: "a2/4" },
  { block: "MAGIS", floor: "Ground Floor", name: "Cafeteria", id: "a-1/1" },
  { block: "MAGIS", floor: "Ground Floor", name: "Staff Cafeteria", id: "a-1/2" },
  { block: "MAGIS", floor: "Ground Floor", name: "VIP Cafeteria", id: "a-1/3" },
  { block: "MAGIS", floor: "Ground Floor", name: "MAGIS Mini Auditorium", id: "a-1/4" },
  { block: "MAGIS", floor: "Ground Floor", name: "Sophos", id: "a-1/5" },
  { block: "MAGIS", floor: "Ground Floor", name: "Logos", id: "a-1/6" },
  { block: "MAGIS", floor: "Ground Floor", name: "Toilet Female", id: "a-1/7" },
  { block: "MAGIS", floor: "Ground Floor", name: "Toilet Male", id: "a-1/8" },
  { block: "MAGIS", floor: "Ground Floor", name: "Board Room", id: "a-1/9" },
  { block: "MAGIS", floor: "-2 Floor", name: "Department of Health and Wellness", id: "a-2/1" },
  { block: "MAGIS", floor: "-2 Floor", name: "Infirmary", id: "a-2/2" },
  { block: "MAGIS", floor: "-2 Floor", name: "Yoga Room", id: "a-2/3" },
  { block: "MAGIS", floor: "-2 Floor", name: "Multi Gym", id: "a-2/4" },
  { block: "MAGIS", floor: "-2 Floor", name: "Counseling Room 1", id: "a-2/5" },
  { block: "MAGIS", floor: "-2 Floor", name: "Counseling Room 2", id: "a-2/6" },
  { block: "MAGIS", floor: "-3 Floor", name: "Guest Room", id: "N/A" }
];

const BLOCKS = ["All", "Administrative", "Academic", "Vattakuzhy", "MAGIS"];

function CampusMap() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeBlock, setActiveBlock] = useState("All");

  const filteredLocations = useMemo(() => {
    return CAMPUS_DATA.filter((item) => {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        item.name.toLowerCase().includes(searchLower) ||
        item.id.toLowerCase().includes(searchLower) ||
        item.block.toLowerCase().includes(searchLower);
      const matchesBlock = activeBlock === "All" || item.block === activeBlock;
      return matchesSearch && matchesBlock;
    });
  }, [searchTerm, activeBlock]);

  const handleReset = () => {
    setSearchTerm("");
    setActiveBlock("All");
  };

  const blockStats = useMemo(() => {
    const stats = {};
    CAMPUS_DATA.forEach(item => {
      stats[item.block] = (stats[item.block] || 0) + 1;
    });
    return stats;
  }, []);

  return (
    <div className="campus-container">
      <div className="geometric-bg"></div>

      <header className="campus-header">
        <div className="header-content">
          <div className="title-section">
            <div className="title-wrapper">
              <h1 className="campus-main-title">
                <span className="title-marian">MARIAN</span>
                <span className="title-campus">Campus Directory</span>
              </h1>
              <div className="title-underline"></div>
            </div>
            <p className="campus-subtitle">Navigate through {CAMPUS_DATA.length} locations across {BLOCKS.length - 1} blocks</p>
          </div>

          <div className="search-filter-section">
            <div className="search-wrapper">
              <div className="search-box">
                <svg className="search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16zM19 19l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <input
                  type="text"
                  placeholder="Search rooms, departments, or IDs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                {searchTerm && (
                  <button className="clear-search" onClick={() => setSearchTerm("")}>
                    <svg width="14" height="14" viewBox="0 0 14 14">
                      <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            <div className="block-filters">
              {BLOCKS.map(block => (
                <button
                  key={block}
                  className={`filter-btn ${activeBlock === block ? 'active' : ''}`}
                  onClick={() => setActiveBlock(block)}
                >
                  <span className="filter-label">{block}</span>
                  {block !== "All" && (
                    <span className="filter-count">{blockStats[block] || 0}</span>
                  )}
                </button>
              ))}
              <button className="reset-btn" onClick={handleReset}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M14 8A6 6 0 1 1 2 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <path d="M2 4v4h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Reset
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="campus-layout">
        <div className="results-header">
          <div className="results-info">
            <span className="results-count">{filteredLocations.length}</span>
            <span className="results-label">locations found</span>
          </div>
          {activeBlock !== "All" && (
            <div className="active-filter-badge">
              <span>Filtering:</span>
              <strong>{activeBlock}</strong>
            </div>
          )}
        </div>

        <div className="location-grid">
          {filteredLocations.length > 0 ? (
            filteredLocations.map((loc, index) => (
              <div
                key={`${loc.id}-${index}`}
                className={`location-card ${loc.block.toLowerCase()}-card`}
                style={{ animationDelay: `${Math.min(index * 0.03, 1)}s` }}
              >
                <div className="card-header">
                  <div className="block-badge" data-block={loc.block}>
                    {loc.block}
                  </div>
                  <div className="id-badge">{loc.id}</div>
                </div>

                <div className="card-body">
                  <h3 className="room-name">{loc.name}</h3>
                </div>

                <div className="card-footer">
                  <div className="floor-info">
                    <svg className="floor-icon" width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <rect x="2" y="5" width="10" height="7" stroke="currentColor" strokeWidth="1.5" />
                      <path d="M4 5V3a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                    <span>{loc.floor}</span>
                  </div>
                </div>

                <div className="card-accent"></div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <div className="no-results-icon">
                <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
                  <circle cx="35" cy="35" r="20" stroke="currentColor" strokeWidth="3" />
                  <path d="M50 50l15 15" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  <path d="M30 30l10 10M40 30l-10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
              <h3>No Locations Found</h3>
              <p>Try adjusting your search or filter criteria</p>
              <button className="reset-results-btn" onClick={handleReset}>
                View All Locations
              </button>
            </div>
          )}
        </div>
      </main>

      <footer className="campus-footer">
        <div className="footer-content">
          <div className="footer-stats">
            {BLOCKS.filter(b => b !== "All").map((block, idx) => (
              <div key={block} className="stat-item" style={{ animationDelay: `${idx * 0.1}s` }}>
                <span className="stat-number">{blockStats[block] || 0}</span>
                <span className="stat-label">{block}</span>
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default CampusMap;