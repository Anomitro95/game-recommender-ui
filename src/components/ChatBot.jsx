import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axiosConfig';

const ChatBot = ({ gameCount }) => {
    const [messages, setMessages] = useState([]);
    const [pendingSuggestions, setPendingSuggestions] = useState([]); 
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const userId = "user-demo";
    const hasStartedRef = useRef(false);

    // --- HELPER: Cleans tags from AI response ---
    const cleanAndFormat = (text) => {
        if (!text) return "";
        // Replace <SUGGESTION> tags with bold markers
        return text.replace(/<\/?SUGGESTION>/g, "**");
    };

    const checkPending = async () => {
        try {
            const res = await api.get(`/suggestions/pending?userId=${userId}`);
            setPendingSuggestions(res.data);
            return res.data.length > 0;
        } catch (e) { return false; }
    };

    const startSession = async () => {
        if (hasStartedRef.current) return;
        
        const hasPending = await checkPending();
        if (hasPending) return; 

        hasStartedRef.current = true;
        setLoading(true);
        setMessages([{ sender: 'bot', text: 'Analyzing your preferences...' }]);
        
        try {
            const response = await api.post(`/chat/init?userId=${userId}`);
            // FIX: Use the helper to clean the init message
            setMessages([{ sender: 'bot', text: cleanAndFormat(response.data) }]);
        } catch (error) {
            setMessages([{ sender: 'bot', text: 'Connection failed.' }]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { 
        if (gameCount > 0) startSession(); 
    }, [gameCount]);

    const handleFeedback = async (id, status) => {
    try {
        await api.post(`/suggestions/feedback?suggestionId=${id}&status=${status}`);
        const remaining = pendingSuggestions.filter(p => p.id !== id);
        setPendingSuggestions(remaining);
        
        if (remaining.length === 0) {
            hasStartedRef.current = false; 
            startSession();
        }
        
        // If the user clicked "Keep", refresh the backlog
        if (status === 'ACCEPTED' && typeof onKeepGame === 'function') {
            onKeepGame();
        }
    } catch (error) {
        console.error('Error updating suggestion status:', error);
    }
};

    const sendMessage = async () => {
        if (!input.trim() || loading) return;
        const newMessages = [...messages, { sender: 'user', text: input }];
        setMessages(newMessages);
        setInput('');
        setLoading(true);
        
        try {
            const res = await api.post(`/chat/message?userId=${userId}`, input);
            // FIX: Use the helper to clean follow-up messages too
            setMessages([...newMessages, { sender: 'bot', text: cleanAndFormat(res.data) }]);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const renderMessage = (text) => {
        // Simple parser for **bold** text
        return text.split('**').map((part, index) => index % 2 === 1 ? <strong key={index}>{part}</strong> : part);
    };

    return (
        <div className="card h-100 shadow-sm border-0">
            <div className="card-header bg-dark text-white fw-bold">AI Librarian</div>
            <div className="card-body overflow-auto bg-light" style={{height: '500px'}}>
                
                {/* Pending Suggestions Box */}
                {pendingSuggestions.length > 0 && (
                    <div className="alert alert-info shadow-sm">
                        <h6><i className="bi bi-clock-history"></i> Previous Suggestions</h6>
                        {pendingSuggestions.map(s => (
                            <div key={s.id} className="d-flex justify-content-between align-items-center bg-white p-2 mb-2 rounded border">
                                <strong>{s.gameTitle}</strong>
                                <div>
                                    <button className="btn btn-sm btn-outline-success me-1" onClick={() => handleFeedback(s.id, 'ACCEPTED')}>
                                        <i className="bi bi-bookmark-check"></i> Keep
                                    </button>
                                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleFeedback(s.id, 'REJECTED')}>
                                        <i className="bi bi-x-circle"></i> Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Chat Area */}
                {pendingSuggestions.length === 0 && messages.map((msg, idx) => (
                    <div key={idx} className={`d-flex mb-3 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                        <div className={`p-3 rounded-3 shadow-sm ${msg.sender === 'user' ? 'bg-primary text-white' : 'bg-white text-dark'}`}
                             style={{ maxWidth: '85%', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                            {renderMessage(msg.text)}
                        </div>
                    </div>
                ))}
            </div>
            
            <div className="card-footer bg-white border-top-0 p-3">
                <div className="input-group">
                    <input className="form-control" value={input} onChange={e => setInput(e.target.value)} 
                           onKeyPress={e => e.key === 'Enter' && sendMessage()} placeholder="Type here..." disabled={loading || pendingSuggestions.length > 0} />
                    <button className="btn btn-dark" onClick={sendMessage} disabled={loading || pendingSuggestions.length > 0}>Send</button>
                </div>
            </div>
        </div>
    );
};
export default ChatBot;