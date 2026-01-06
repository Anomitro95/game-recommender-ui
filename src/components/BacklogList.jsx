import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import 'bootstrap-icons/font/bootstrap-icons.css';

const BacklogList = () => {
    const [backlog, setBacklog] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedItems, setExpandedItems] = useState({});
    const userId = "user-demo"; // Match the user ID used in ChatBot.jsx

    const fetchBacklog = async () => {
        try {
            const response = await api.get(`/backlog?userId=${userId}`);
            setBacklog(response.data);
            // Initialize all items as collapsed by default
            const initialExpandedState = {};
            response.data.forEach(item => {
                initialExpandedState[item.id] = false;
            });
            setExpandedItems(initialExpandedState);
        } catch (error) {
            console.error('Error fetching backlog:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleComplete = async (id) => {
        try {
            await api.post(`/backlog/${id}/complete?userId=${userId}`);
            fetchBacklog(); // Refresh the backlog list
        } catch (error) {
            console.error('Error marking as completed:', error);
        }
    };

    const toggleExpand = (id) => {
        setExpandedItems(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    // Truncate text to a specified length
    const truncateText = (text, maxLength = 100) => {
        if (!text) return '';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    useEffect(() => {
        fetchBacklog();
    }, []);

    if (loading) {
        return <div className="text-center p-4">Loading backlog...</div>;
    }

    return (
        <div className="p-4">
            <h4 className="mb-3">My Backlog</h4>
            
            {backlog.length === 0 ? (
                <div className="alert alert-info">
                    Your backlog is empty. Keep games from suggestions to see them here.
                </div>
            ) : (
                <div className="list-group">
                    {backlog.map(item => (
                        <div key={item.id} className="list-group-item">
                            <div className="d-flex justify-content-between align-items-start">
                                <div style={{ flex: 1 }}>
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h6 className="mb-1">{item.title}</h6>
                                        <div className="d-flex align-items-center">
                                            {item.genre && (
                                                <span className="badge bg-info me-2">{item.genre}</span>
                                            )}
                                            {item.isDownloaded ? (
                                                <span className="badge bg-success me-2">In Library</span>
                                            ) : (
                                                <span className="badge bg-secondary me-2">Not in Library</span>
                                            )}
                                        </div>
                                    </div>
                                    
                                    {item.description && (
                                        <div 
                                            className="mt-2 text-muted small"
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => toggleExpand(item.id)}
                                        >
                                            {expandedItems[item.id] ? (
                                                <div>
                                                    {item.description}
                                                    <div className="text-primary small mt-1">Click to collapse</div>
                                                </div>
                                            ) : (
                                                <div>
                                                    {truncateText(item.description)}
                                                    {item.description.length > 100 && (
                                                        <div className="text-primary small mt-1">Click to expand</div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                                
                                <div className="ms-3 d-flex flex-column align-items-end">
                                    <small className="text-muted mb-2">
                                        Added: {new Date(item.suggestedAt).toLocaleDateString()}
                                    </small>
                                    <button
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => handleComplete(item.id)}
                                        title="Mark as completed"
                                    >
                                        <i className="bi bi-check-circle me-1"></i> Complete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BacklogList;