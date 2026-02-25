import "../styles/unifiedChat.css";
import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

export default function UnifiedChat() {
    const navigate = useNavigate();
    const location = useLocation();
    const messagesEndRef = useRef(null);

    const [currentUserId] = useState(localStorage.getItem("userId"));
    const [conversations, setConversations] = useState([]);
    const [activeConv, setActiveConv] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [searchTerm, setSearchTerm] = useState("");


    const fetchConversations = useCallback(async () => {
        try {
            const res = await axios.get(`http://localhost:8000/api/conversations/${currentUserId}/`);
            setConversations(res.data);
        } catch (err) {
            console.error("Error fetching conversations:", err);
        }
    }, [currentUserId]);

    const fetchMessages = useCallback(async (conv) => {
        try {
            let url = "";
            let params = {};

            if (conv.type === "BLOOD") {
                url = `http://localhost:8000/api/blood-chat/messages/${conv.thread_id}/`;
            } else if (conv.type === "LOSTFOUND") {
                url = `http://localhost:8000/api/lostfound/chat/${conv.item_id}/`;
                params = { current_user_id: currentUserId, other_user_id: conv.other_user_id };
            } else if (conv.type === "DIRECT") {
                url = `http://localhost:8000/api/direct-message/${currentUserId}/${conv.other_user_id}/`;
            }

            const res = await axios.get(url, { params });
            setMessages(res.data);
        } catch (err) {
            console.error("Error fetching messages:", err);
        }
    }, [currentUserId]);

    // Initial fetch and handling navigation state
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchConversations();

        // Poll for updates
        const interval = setInterval(fetchConversations, 5000);
        return () => clearInterval(interval);
    }, [fetchConversations]);

    // Handle active conversation updates (poll messages)
    useEffect(() => {
        let interval;
        if (activeConv) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            fetchMessages(activeConv);
            interval = setInterval(() => fetchMessages(activeConv), 3000);
        }
        return () => clearInterval(interval);
    }, [activeConv, fetchMessages]);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Process location state (redirect from other pages)
    useEffect(() => {
        if (conversations.length > 0 && location.state) {
            const { type, threadId, itemId, otherUserId } = location.state;

            let targetConv = null;
            if (type === 'BLOOD' && threadId) {
                targetConv = conversations.find(c => c.type === 'BLOOD' && c.thread_id === threadId);
            } else if (type === 'LOSTFOUND' && itemId && otherUserId) {
                targetConv = conversations.find(c => c.type === 'LOSTFOUND' && c.item_id === itemId && c.other_user_id === otherUserId);
            } else if (type === 'DIRECT' && otherUserId) {
                targetConv = conversations.find(c => c.type === 'DIRECT' && c.other_user_id === otherUserId);
            } else if (location.state.conversationId) {
                targetConv = conversations.find(c => c.id === location.state.conversationId);
            }

            if (targetConv) {
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setActiveConv(targetConv);
                // Clear state so we don't re-trigger on refresh
                window.history.replaceState({}, document.title);
            } else {
                // If it's a new chat initiated from another page
                if (type === 'LOSTFOUND' && itemId && otherUserId) {
                    // Create a "temporary" active conversation
                    const tempConv = {
                        id: `lf_temp_${itemId}_${otherUserId}`,
                        type: 'LOSTFOUND',
                        item_id: itemId,
                        other_user_id: otherUserId,
                        other_user: {
                            id: otherUserId,
                            username: location.state.otherUsername || "Uploader",
                            profile_photo: location.state.otherUserProfilePhoto || null
                        },
                        last_message: { text: "Starting a new conversation..." },
                        unread_count: 0,
                        context: { item_name: "Lost & Found Item" }
                    };
                    // eslint-disable-next-line react-hooks/set-state-in-effect
                    setActiveConv(tempConv);
                    window.history.replaceState({}, document.title);
                } else if (type === 'DIRECT' && otherUserId) {
                    const tempConv = {
                        id: `dm_temp_${otherUserId}`,
                        type: 'DIRECT',
                        other_user_id: otherUserId,
                        other_user: {
                            id: otherUserId,
                            username: location.state.otherUsername || "User",
                            profile_photo: location.state.otherUserProfilePhoto || null
                        },
                        last_message: { text: "Starting a new conversation..." },
                        unread_count: 0,
                        context: {}
                    };
                    // eslint-disable-next-line react-hooks/set-state-in-effect
                    setActiveConv(tempConv);
                    window.history.replaceState({}, document.title);
                }
            }
        }
    }, [conversations, location.state]);




    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeConv) return;

        try {
            if (activeConv.type === "BLOOD") {
                await axios.post("http://localhost:8000/api/blood-chat/send/", {
                    thread: activeConv.thread_id,
                    sender: currentUserId,
                    message: newMessage
                });
            } else if (activeConv.type === "LOSTFOUND") {
                await axios.post("http://localhost:8000/api/lostfound/chat/send/", {
                    item: activeConv.item_id,
                    sender: currentUserId,
                    recipient: activeConv.other_user_id,
                    message: newMessage
                });
            } else if (activeConv.type === "DIRECT") {
                await axios.post("http://localhost:8000/api/direct-message/send/", {
                    sender: currentUserId,
                    recipient: activeConv.other_user_id,
                    message: newMessage
                });
            }

            setNewMessage("");
            fetchMessages(activeConv);
            fetchConversations(); // Update last message in sidebar
        } catch (err) {
            console.error("Error sending message:", err);
            alert("Failed to send message");
        }
    };

    const handleDeleteMessage = async (msgId) => {
        if (!window.confirm("Are you sure you want to delete this message?")) return;

        try {
            let url = "";
            if (activeConv.type === "BLOOD") {
                url = `http://localhost:8000/api/blood-chat/messages/delete/${msgId}/`;
            } else if (activeConv.type === "LOSTFOUND") {
                url = `http://localhost:8000/api/lostfound/chat/delete/${msgId}/`;
            } else if (activeConv.type === "DIRECT") {
                url = `http://localhost:8000/api/direct-message/delete/${msgId}/`;
            }

            await axios.delete(url, { data: { user_id: currentUserId } });

            // Update UI
            setMessages(prev => prev.filter(m => (m.id || m.timestamp) !== msgId));
            fetchConversations();
        } catch (err) {
            console.error("Error deleting message:", err);
            alert("Failed to delete message");
        }
    };


    // Filter conversations
    const filteredConversations = conversations.filter(c =>
        c.other_user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.context.item_name && c.context.item_name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="unified-chat-container">
            <div className="unified-chat-bg">
                <div className="uc-circle uc-circle-1"></div>
                <div className="uc-circle uc-circle-2"></div>
            </div>

            <div className="unified-chat-content">
                <header className="unified-chat-header">
                    <button className="uc-back-btn" onClick={() => navigate("/student/dashboard")}>
                        <span>←</span> Back
                    </button>
                    <h2>Messages</h2>
                    <div style={{ width: 80 }}></div> {/* Spacer */}
                </header>

                <div className="uc-main">
                    {/* Sidebar */}
                    <div className="uc-sidebar">
                        <div className="uc-sidebar-header">
                            <input
                                type="text"
                                placeholder="Search messages..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="uc-conversations">
                            {filteredConversations.map(conv => (
                                <div
                                    key={conv.id}
                                    className={`uc-conv-item ${activeConv?.id === conv.id ? 'active' : ''}`}
                                    onClick={() => setActiveConv(conv)}
                                >
                                    <div className="uc-avatar">
                                        {conv.other_user.profile_photo ? (
                                            <img src={`http://localhost:8000${conv.other_user.profile_photo}`} alt={conv.other_user.username} />
                                        ) : (
                                            conv.other_user.username.charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <div className="uc-info">
                                        <div className="uc-top-row">
                                            <span className="uc-name">{conv.other_user.username}</span>
                                            <span className="uc-time">
                                                {new Date(conv.last_message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        {conv.type !== 'DIRECT' && (
                                            <span className={`uc-badge badge-${conv.type}`}>
                                                {conv.type === 'LOSTFOUND' ? 'Lost & Found' : 'Blood Donor'}
                                            </span>
                                        )}
                                        <p className="uc-snippet">
                                            {conv.last_message.sender_id === parseInt(currentUserId) && "You: "}
                                            {conv.last_message.text}
                                        </p>
                                    </div>
                                    {conv.unread_count > 0 && <div className="uc-unread-dot"></div>}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Chat Area */}
                    <div className="uc-chat-area">
                        {activeConv ? (
                            <>
                                <div className="uc-chat-header">
                                    <div className="uc-avatar">
                                        {activeConv.other_user.profile_photo ? (
                                            <img src={`http://localhost:8000${activeConv.other_user.profile_photo}`} alt={activeConv.other_user.username} />
                                        ) : (
                                            activeConv.other_user.username.charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <div className="uc-chat-header-info">
                                        <h3>{activeConv.other_user.username}</h3>
                                        {activeConv.context.item_name && (
                                            <p>Regarding: {activeConv.context.item_name}</p>
                                        )}
                                        {activeConv.type === 'BLOOD' && (
                                            <p>Blood Group: {activeConv.other_user.blood_group}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="uc-messages">
                                    {messages.map((msg, idx) => (
                                        <div
                                            key={msg.id || idx}
                                            className={`uc-msg ${msg.sender === parseInt(currentUserId) || msg.sender_id === parseInt(currentUserId) ? 'own' : 'other'}`}
                                        >
                                            <div className="uc-msg-content">
                                                <span>{msg.message}</span>
                                                {(msg.sender === parseInt(currentUserId) || msg.sender_id === parseInt(currentUserId)) && (
                                                    <button
                                                        className="uc-delete-msg-btn"
                                                        onClick={() => handleDeleteMessage(msg.id)}
                                                        title="Delete message"
                                                    >
                                                        🗑️
                                                    </button>
                                                )}
                                            </div>
                                            <span className="uc-msg-time">
                                                {new Date(msg.created_at || msg.timestamp || msg.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    ))}
                                    <div ref={messagesEndRef} />
                                </div>


                                <form className="uc-input-area" onSubmit={handleSendMessage}>
                                    <input
                                        type="text"
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                    />
                                    <button type="submit" disabled={!newMessage.trim()} className="uc-send-btn">
                                        ➤
                                    </button>
                                </form>
                            </>
                        ) : (
                            <div className="uc-empty-state">
                                <div className="uc-empty-icon">💬</div>
                                <h3>Select a conversation</h3>
                                <p>Choose a chat from the sidebar to start messaging</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
