import "../styles/bloodChat.css";
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

export default function BloodDonorChat() {
    const navigate = useNavigate();
    const location = useLocation();
    const messagesEndRef = useRef(null);

    const [currentUserId] = useState(localStorage.getItem("userId"));
    const [currentUserName] = useState(localStorage.getItem("userName"));

    const [threads, setThreads] = useState([]);
    const [activeThread, setActiveThread] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState([]);
    const [showSearch, setShowSearch] = useState(false);
    const [loading, setLoading] = useState(false);

    // Fetch threads on mount
    useEffect(() => {
        fetchThreads();

        // Check if navigated from notification
        if (location.state?.threadId) {
            loadThread(location.state.threadId);
        }
    }, []);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Poll for new messages every 3 seconds
    useEffect(() => {
        if (activeThread) {
            const interval = setInterval(() => {
                fetchMessages(activeThread.id);
            }, 3000);
            return () => clearInterval(interval);
        }
    }, [activeThread]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const fetchThreads = async () => {
        try {
            const res = await axios.get(`http://localhost:8000/api/blood-chat/threads/${currentUserId}/`);
            setThreads(res.data);
        } catch (err) {
            console.error("Error fetching threads:", err);
        }
    };

    const loadThread = async (threadId) => {
        const thread = threads.find(t => t.id === threadId);
        if (thread) {
            setActiveThread(thread);
            await fetchMessages(threadId);
            await markAsRead(threadId);
        }
    };

    const fetchMessages = async (threadId) => {
        try {
            const res = await axios.get(`http://localhost:8000/api/blood-chat/messages/${threadId}/`);
            setMessages(res.data);
        } catch (err) {
            console.error("Error fetching messages:", err);
        }
    };

    const markAsRead = async (threadId) => {
        try {
            await axios.post(`http://localhost:8000/api/blood-chat/mark-read/${threadId}/`, {
                user_id: currentUserId
            });
            fetchThreads(); // Refresh threads to update unread count
        } catch (err) {
            console.error("Error marking as read:", err);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeThread) return;

        try {
            await axios.post("http://localhost:8000/api/blood-chat/send/", {
                thread: activeThread.id,
                sender: currentUserId,
                message: newMessage
            });

            setNewMessage("");
            await fetchMessages(activeThread.id);
            await fetchThreads(); // Refresh threads to update last message
        } catch (err) {
            console.error("Error sending message:", err);
            alert("Failed to send message");
        }
    };

    const handleDeleteMessage = async (msgId) => {
        if (!window.confirm("Are you sure you want to delete this message?")) return;
        try {
            await axios.delete(`http://localhost:8000/api/blood-chat/messages/delete/${msgId}/`, {
                data: { user_id: currentUserId }
            });
            setMessages(prev => prev.filter(m => m.id !== msgId));
            fetchThreads();
        } catch (err) {
            console.error("Error deleting message:", err);
            alert("Failed to delete message");
        }
    };


    const handleSearch = async () => {
        if (!searchQuery.trim()) {
            setSearchResults([]);
            return;
        }

        setLoading(true);
        try {
            const res = await axios.get(`http://localhost:8000/api/blood-chat/search/`, {
                params: {
                    query: searchQuery,
                    current_user_id: currentUserId
                }
            });
            setSearchResults(res.data);
        } catch (err) {
            console.error("Error searching:", err);
        } finally {
            setLoading(false);
        }
    };

    const startNewChat = async (donor) => {
        try {
            const res = await axios.post("http://localhost:8000/api/blood-chat/create/", {
                user1: currentUserId,
                user2: donor.user
            });

            setActiveThread(res.data);
            setShowSearch(false);
            setSearchQuery("");
            setSearchResults([]);
            await fetchThreads();
            await fetchMessages(res.data.id);
        } catch (err) {
            console.error("Error creating thread:", err);
            alert("Failed to start chat");
        }
    };

    return (
        <div className="blood-chat-container">
            {/* Background Decoration */}
            <div className="blood-chat-background">
                <div className="blood-chat-circle blood-chat-circle-1"></div>
                <div className="blood-chat-circle blood-chat-circle-2"></div>
            </div>

            <div className="blood-chat-content">
                {/* Header */}
                <header className="blood-chat-header">
                    <button className="back-btn-chat" onClick={() => navigate("/student/dashboard")}>
                        <span className="btn-arrow-back">←</span>
                        Back to Dashboard
                    </button>
                    <h2>
                        <span className="header-icon-chat">💬</span>
                        Blood Donor Chat
                    </h2>
                    <button className="new-chat-btn" onClick={() => setShowSearch(!showSearch)}>
                        <span className="btn-icon-chat">➕</span>
                        New Chat
                    </button>
                </header>

                {/* Search Panel */}
                {showSearch && (
                    <div className="search-panel">
                        <div className="search-input-wrapper">
                            <input
                                type="text"
                                placeholder="Search by name or blood group..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                            />
                            <button onClick={handleSearch} disabled={loading}>
                                {loading ? "Searching..." : "Search"}
                            </button>
                        </div>

                        {searchResults.length > 0 && (
                            <div className="search-results">
                                {searchResults.map((donor) => (
                                    <div key={donor.id} className="search-result-item" onClick={() => startNewChat(donor)}>
                                        <div className="donor-avatar">{donor.username.charAt(0).toUpperCase()}</div>
                                        <div className="donor-info">
                                            <h4>{donor.username}</h4>
                                            <p>Blood Group: {donor.blood_group}</p>
                                        </div>
                                        <span className="chat-arrow">→</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Main Chat Area */}
                <div className="chat-main">
                    {/* Thread List */}
                    <div className="thread-list">
                        <h3>Chats</h3>
                        {threads.length === 0 ? (
                            <div className="empty-threads">
                                <span className="empty-icon">💬</span>
                                <p>No chats yet</p>
                                <small>Click "New Chat" to start</small>
                            </div>
                        ) : (
                            threads.map((thread) => (
                                <div
                                    key={thread.id}
                                    className={`thread-item ${activeThread?.id === thread.id ? "active" : ""}`}
                                    onClick={() => loadThread(thread.id)}
                                >
                                    <div className="thread-avatar">
                                        {thread.other_user_name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="thread-info">
                                        <div className="thread-header">
                                            <h4>{thread.other_user_name}</h4>
                                            {thread.unread_count > 0 && (
                                                <span className="unread-badge">{thread.unread_count}</span>
                                            )}
                                        </div>
                                        <p className="thread-blood-group">{thread.other_user_blood_group}</p>
                                        {thread.last_message && (
                                            <p className="thread-last-message">
                                                {thread.last_message.sender_id === parseInt(currentUserId) && "You: "}
                                                {thread.last_message.message.substring(0, 30)}...
                                            </p>
                                        )}
                                        <span className="thread-time">{thread.updated_at_formatted}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Messages Area */}
                    <div className="messages-area">
                        {activeThread ? (
                            <>
                                {/* Chat Header */}
                                <div className="chat-header-bar">
                                    <div className="chat-user-info">
                                        <div className="chat-avatar-large">
                                            {activeThread.other_user_name.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <h3>{activeThread.other_user_name}</h3>
                                            <p>Blood Group: {activeThread.other_user_blood_group}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Messages */}
                                <div className="messages-list">
                                    {messages.length === 0 ? (
                                        <div className="no-messages">
                                            <span className="no-msg-icon">💬</span>
                                            <p>No messages yet. Start the conversation!</p>
                                        </div>
                                    ) : (
                                        messages.map((msg) => (
                                            <div
                                                key={msg.id}
                                                className={`message-bubble ${msg.sender_id === parseInt(currentUserId) ? "own" : "other"
                                                    }`}
                                            >
                                                <div className="message-content">
                                                    <p className="message-text">{msg.message}</p>
                                                    {msg.sender_id === parseInt(currentUserId) && (
                                                        <button
                                                            className="delete-msg-btn"
                                                            onClick={() => handleDeleteMessage(msg.id)}
                                                            title="Delete message"
                                                        >
                                                            🗑️
                                                        </button>
                                                    )}
                                                </div>
                                                <span className="message-time">{msg.sent_at}</span>
                                            </div>
                                        ))

                                    )}
                                    <div ref={messagesEndRef} />
                                </div>

                                {/* Input */}
                                <form className="message-input-form" onSubmit={handleSendMessage}>
                                    <input
                                        type="text"
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                    />
                                    <button type="submit" disabled={!newMessage.trim()}>
                                        <span className="send-icon">➤</span>
                                    </button>
                                </form>
                            </>
                        ) : (
                            <div className="no-chat-selected">
                                <span className="select-icon">💬</span>
                                <h3>Select a chat to start messaging</h3>
                                <p>Choose from your existing conversations or start a new one</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
