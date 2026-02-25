import React, { useState } from 'react';
import axios from 'axios';
import '../styles/supportModal.css';

const SupportRequestModal = ({ isOpen, onClose, userId }) => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        description: '',
        photo: null
    });
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value, files } = e.target;
        if (name === 'photo') {
            setFormData({ ...formData, photo: files[0] });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        data.append('user', userId);
        data.append('name', formData.name);
        data.append('phone', formData.phone);
        data.append('email', formData.email);
        data.append('description', formData.description);
        if (formData.photo) {
            data.append('photo', formData.photo);
        }

        try {
            await axios.post('http://localhost:8000/api/support/submit/', data, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            alert('Support request submitted successfully!');
            onClose();
        } catch (err) {
            console.error('Error submitting support request:', err.response?.data || err.message);
            const errorMsg = err.response?.data ? JSON.stringify(err.response.data) : 'Failed to submit request. Please try again.';
            alert('Submission Failed: ' + errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="support-modal-overlay">
            <div className="support-modal-content">
                <div className="support-modal-header">
                    <h2>Report an Issue</h2>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>
                <form onSubmit={handleSubmit} className="support-form">
                    <div className="form-group">
                        <label>Name</label>
                        <input name="name" type="text" value={formData.name} onChange={handleChange} required />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Phone Number</label>
                            <input name="phone" type="tel" value={formData.phone} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Email</label>
                            <input name="email" type="email" value={formData.email} onChange={handleChange} required />
                        </div>
                    </div>
                    <div className="form-group">
                        <label>Issue Description</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} placeholder="Describe the problem you're facing..." required></textarea>
                    </div>
                    <div className="form-group">
                        <label>Upload Photo (Optional)</label>
                        <input name="photo" type="file" accept="image/*" onChange={handleChange} />
                    </div>
                    <button type="submit" className="submit-support-btn" disabled={loading}>
                        {loading ? 'Sending...' : 'Submit Request'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default SupportRequestModal;
