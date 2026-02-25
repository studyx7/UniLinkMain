import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/lostfound.css";

function LostFound() {
  const location = useLocation();
  const navigate = useNavigate();
  const [view, setView] = useState("home");
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [itemThreads, setItemThreads] = useState([]);
  const [otherUser, setOtherUser] = useState(null);

  const [formData, setFormData] = useState({
    contact_phone: "",
    description: "",
    image: null,
    item_type: "lost",
  });

  useEffect(() => {
    fetchItems();
  }, []);

  // Handle navigation from notification
  useEffect(() => {
    if (location.state?.itemId && items.length > 0) {
      const item = items.find(i => i.id === location.state.itemId);
      if (item) {
        const currentUserId = parseInt(localStorage.getItem("userId"));
        // If current user is the uploader, show threads
        if (item.user === currentUserId) {
          handleItemClick(item);
        } else {
          // If current user is not the uploader, open direct chat
          openDirectChat(item, item.user);
        }
      }
    }
  }, [location.state, items]);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/lostfound/");
      setItems(res.data);
    } catch (err) {
      console.error("Error fetching items:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (itemId, otherUserId) => {
    const currentUserId = localStorage.getItem("userId");
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/lostfound/chat/${itemId}/`, {
        params: {
          current_user_id: currentUserId,
          other_user_id: otherUserId
        }
      });
      setChatMessages(res.data);
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  const fetchThreads = async (itemId) => {
    const userId = localStorage.getItem("userId");
    try {
      const res = await axios.get(`http://127.0.0.1:8000/api/lostfound/threads/${itemId}/`, {
        params: { uploader_id: userId }
      });
      setItemThreads(res.data);
    } catch (err) {
      console.error("Error fetching threads:", err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const userId = localStorage.getItem("userId");
    if (!userId) return alert("Please login");

    if (!newMessage.trim() || !otherUser) return;

    try {
      await axios.post("http://127.0.0.1:8000/api/lostfound/chat/send/", {
        item: selectedItem.id,
        sender: userId,
        recipient: otherUser.id,
        message: newMessage,
      });
      setNewMessage("");
      fetchMessages(selectedItem.id, otherUser.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteChatMessage = async (msgId) => {
    if (!window.confirm("Are you sure you want to delete this message?")) return;
    const userId = localStorage.getItem("userId");
    try {
      await axios.delete(`http://127.0.0.1:8000/api/lostfound/chat/delete/${msgId}/`, {
        data: { user_id: userId }
      });
      setChatMessages(prev => prev.filter(m => m.id !== msgId));
    } catch (err) {
      console.error("Error deleting message:", err);
      alert("Failed to delete message");
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("Please login again");
      return;
    }

    const data = new FormData();
    data.append("user", userId);
    data.append("contact_phone", formData.contact_phone);
    data.append("description", formData.description);
    data.append("image", formData.image);
    data.append("item_type", formData.item_type);

    setLoading(true);
    try {
      await axios.post(
        "http://127.0.0.1:8000/api/lostfound/upload/",
        data,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert("Item uploaded successfully!");
      setFormData({ contact_phone: "", description: "", image: null, item_type: "lost" });
      fetchItems();
      setView("items");
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async (itemId) => {
    if (!window.confirm("Mark this item as resolved?")) return;
    try {
      await axios.post(`http://127.0.0.1:8000/api/lostfound/resolve/${itemId}/`);
      alert("Item marked as resolved!");
      fetchItems();
    } catch (err) {
      console.error(err);
      alert("Failed to resolve item");
    }
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm("Are you sure you want to delete this item? This action cannot be undone.")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/lostfound/delete/${itemId}/`);
      alert("Item deleted successfully!");
      fetchItems();
    } catch (err) {
      console.error(err);
      alert("Failed to delete item");
    }
  };

  const openChat = (item) => {
    const userId = parseInt(localStorage.getItem("userId"));
    if (item.user === userId) {
      navigate("/student/dashboard/messages");
    } else {
      navigate("/student/dashboard/messages", {
        state: {
          type: 'LOSTFOUND',
          itemId: item.id,
          otherUserId: item.user,
          otherUsername: item.uploader_name,
          otherUserProfilePhoto: item.uploader_photo
        }
      });
    }
  };

  const handleItemClick = (item) => {
    setSelectedItem(item);
    setView("threads");
    fetchThreads(item.id);
  };

  const openDirectChat = (item, userId) => {
    navigate("/student/dashboard/messages", {
      state: {
        type: 'LOSTFOUND',
        itemId: item.id,
        otherUserId: userId
      }
    });
  };

  const openThread = (user) => {
    navigate("/student/dashboard/messages", {
      state: {
        type: 'LOSTFOUND',
        itemId: selectedItem.id,
        otherUserId: user.id
      }
    });
  };

  const filteredItems = items.filter(item => {
    if (filter === "all") return true;
    return item.item_type === filter;
  });

  return (
    <div className="lostfound-container">
      {/* Decorative Background Elements */}
      <div className="lf-background-decoration">
        <div className="lf-circle lf-circle-1"></div>
        <div className="lf-circle lf-circle-2"></div>
      </div>

      <div className="lostfound-content">
        <div className="page-header">
          <div className="header-icon-wrapper">
            <span className="header-icon">📦</span>
          </div>
          <h1 className="page-title">Lost & Found Center</h1>
          <p className="page-subtitle">Help reunite lost items with their owners</p>
        </div>

        {view === "home" && (
          <div className="option-wrapper">
            <div className="option-card upload-card" onClick={() => setView("upload")}>
              <div className="option-icon">📤</div>
              <h3>Upload Item</h3>
              <p>Report a lost or found item</p>
              <div className="card-shine"></div>
            </div>
            <div className="option-card view-card" onClick={() => setView("items")}>
              <div className="option-icon">📋</div>
              <h3>View Items</h3>
              <p>Browse all lost & found items</p>
              <div className="card-shine"></div>
            </div>
          </div>
        )}

        {view === "upload" && (
          <div className="center-box">
            <button className="back-btn" onClick={() => setView("home")}>
              <span className="btn-arrow">←</span> Back to Home
            </button>
            <div className="upload-container">
              <div className="upload-header">
                <h2>📤 Upload New Item</h2>
                <p>Fill in the details to report your lost or found item</p>
              </div>
              <form onSubmit={handleSubmit} className="upload-form">
                <div className="form-group">
                  <label>Item Type</label>
                  <div className="radio-group">
                    <label className={`radio-option ${formData.item_type === "lost" ? "selected" : ""}`}>
                      <input
                        type="radio"
                        name="item_type"
                        value="lost"
                        checked={formData.item_type === "lost"}
                        onChange={(e) => setFormData({ ...formData, item_type: e.target.value })}
                      />
                      <span className="radio-icon">🔍</span>
                      <span className="radio-label">Lost Item</span>
                    </label>
                    <label className={`radio-option ${formData.item_type === "found" ? "selected" : ""}`}>
                      <input
                        type="radio"
                        name="item_type"
                        value="found"
                        checked={formData.item_type === "found"}
                        onChange={(e) => setFormData({ ...formData, item_type: e.target.value })}
                      />
                      <span className="radio-icon">✅</span>
                      <span className="radio-label">Found Item</span>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label>Contact Phone</label>
                  <input
                    type="tel"
                    placeholder="Enter your phone number"
                    required
                    value={formData.contact_phone}
                    onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Item Description</label>
                  <textarea
                    placeholder="Describe the item in detail (e.g., Black iPhone 13, Gold Chain with pendant, Canon Camera...)"
                    required
                    rows="4"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Upload Image</label>
                  <div className="file-input-wrapper">
                    <input
                      type="file"
                      accept="image/*"
                      required
                      id="file-upload"
                      onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                    />
                    <label htmlFor="file-upload" className="file-label">
                      <span className="file-icon">📷</span>
                      <span>{formData.image ? formData.image.name : "Choose an image"}</span>
                    </label>
                  </div>
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? "Uploading..." : "Upload Item"}
                </button>
              </form>
            </div>
          </div>
        )}

        {view === "items" && (
          <div className="items-section">
            <button className="back-btn" onClick={() => setView("home")}>
              <span className="btn-arrow">←</span> Back to Home
            </button>

            <div className="items-header">
              <h2>All Items ({filteredItems.length})</h2>
              <div className="filter-tabs">
                <button
                  className={`filter-tab ${filter === "all" ? "active" : ""}`}
                  onClick={() => setFilter("all")}
                >
                  All Items
                </button>
                <button
                  className={`filter-tab ${filter === "lost" ? "active" : ""}`}
                  onClick={() => setFilter("lost")}
                >
                  Lost
                </button>
                <button
                  className={`filter-tab ${filter === "found" ? "active" : ""}`}
                  onClick={() => setFilter("found")}
                >
                  Found
                </button>
              </div>
            </div>

            {loading ? (
              <div className="loading-spinner">
                <div className="spinner"></div>
                <p>Loading items...</p>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>No items found</h3>
                <p>Be the first to report a lost or found item!</p>
              </div>
            ) : (
              <div className="items-grid">
                {filteredItems.map((item, index) => (
                  <div key={item.id} className="item-card" style={{ animationDelay: `${index * 0.1}s` }}>
                    {item.is_resolved ? (
                      <span className="type-badge resolved">Resolved</span>
                    ) : (
                      <span className={`type-badge ${item.item_type}`}>
                        {item.item_type === 'lost' ? '🔍 LOST' : '✅ FOUND'}
                      </span>
                    )}
                    {item.image && (
                      <div className="item-image-wrapper">
                        <img src={`http://127.0.0.1:8000${item.image}`} alt="item" />
                      </div>
                    )}
                    <div className="item-content">
                      <p className="item-desc">{item.description}</p>
                      <div className="item-details">
                        <p className="item-info">
                          <span className="info-icon">👤</span>
                          {item.uploader_name}
                        </p>
                        <p className="item-info">
                          <span className="info-icon">📞</span>
                          {item.contact_phone}
                        </p>
                        {item.is_resolved && (
                          <p className="item-status-resolved">
                            <span className="info-icon">✅</span>
                            Item Resolved
                          </p>
                        )}
                      </div>

                      <div className="item-actions">
                        {!item.is_resolved && (
                          <button className="chat-btn" onClick={() => openChat(item)}>
                            <span className="chat-icon">💬</span>
                            Chat to Retrieve
                          </button>
                        )}

                        {parseInt(localStorage.getItem("userId")) === item.user && (
                          <div className="owner-actions">
                            {!item.is_resolved && (
                              <button className="resolve-btn" onClick={() => handleResolve(item.id)}>
                                <span className="action-icon">✔</span>
                                Mark Resolved
                              </button>
                            )}
                            <button className="delete-btn-lf" onClick={() => handleDelete(item.id)}>
                              <span className="action-icon">🗑</span>
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === "threads" && selectedItem && (
          <div className="threads-section">
            <button className="back-btn" onClick={() => setView("items")}>
              <span className="btn-arrow">←</span> Back to Items
            </button>
            <div className="threads-container">
              <div className="threads-header">
                <h2>💬 Inquiries for {selectedItem.description}</h2>
                <p>Select a person to start a private conversation</p>
              </div>
              <div className="threads-list">
                {itemThreads.length === 0 ? (
                  <div className="empty-threads">
                    <div className="empty-icon">📩</div>
                    <h3>No inquiries yet</h3>
                    <p>When someone messages you about this item, they will appear here.</p>
                  </div>
                ) : (
                  itemThreads.map(user => (
                    <div key={user.id} className="thread-item" onClick={() => openThread(user)}>
                      <div className="thread-avatar">
                        {user.profile_photo ? (
                          <img src={`http://localhost:8000${user.profile_photo}`} alt="avatar" />
                        ) : (
                          <span>{user.username.charAt(0).toUpperCase()}</span>
                        )}
                      </div>
                      <div className="thread-info">
                        <h4>{user.username}</h4>
                        <p>Student Portal Inquiry</p>
                      </div>
                      <div className="thread-arrow">→</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {view === "chat" && selectedItem && (
          <div className="chat-view">
            <button className="back-btn" onClick={() => {
              if (parseInt(localStorage.getItem("userId")) === selectedItem.user) {
                setView("threads");
              } else {
                setView("items");
              }
            }}>
              <span className="btn-arrow">←</span> Back
            </button>
            <div className="chat-container-box">
              <div className="chat-header">
                <div className="chat-header-content">
                  <div className="chat-item-preview">
                    {selectedItem.image && (
                      <img src={`http://127.0.0.1:8000${selectedItem.image}`} alt="item" />
                    )}
                  </div>
                  <div className="chat-item-info">
                    <h3>Chat with {otherUser?.username}</h3>
                    <p>Re: {selectedItem.description}</p>
                  </div>
                </div>
                <span className={`chat-type-badge ${selectedItem.item_type}`}>
                  {selectedItem.item_type === "lost" ? "🔍 LOST" : "✅ FOUND"}
                </span>
              </div>
              <div className="chat-messages">
                {chatMessages.length === 0 ? (
                  <div className="chat-empty">
                    <div className="chat-empty-icon">💬</div>
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  chatMessages.map(msg => (
                    <div key={msg.id} className={`message-bubble ${msg.sender_name === localStorage.getItem("userName") ? "own" : ""}`}>
                      <span className="sender">{msg.sender_name}</span>
                      <div className="message-content">
                        <p>{msg.message}</p>
                        {msg.sender_name === localStorage.getItem("userName") && (
                          <button
                            className="delete-msg-btn"
                            onClick={() => handleDeleteChatMessage(msg.id)}
                            title="Delete message"
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                      <span className="time">{new Date(msg.sent_at).toLocaleString()}</span>
                    </div>
                  ))

                )}
              </div>
              <form className="chat-input-form" onSubmit={handleSendMessage}>
                <input
                  type="text"
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button type="submit" disabled={!newMessage.trim()}>
                  <span className="send-icon">📤</span>
                  Send
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default LostFound;