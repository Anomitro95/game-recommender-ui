import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import 'bootstrap-icons/font/bootstrap-icons.css'; // Import icons

const GameList = ({ onLibraryUpdate, onGamesFetched }) => {
    const [games, setGames] = useState([]);
    const [loading, setLoading] = useState(false);
    const [scanPath, setScanPath] = useState('D:/Games'); 

    const fetchGames = async () => {
        try {
            const response = await api.get('/games');
            setGames(response.data);
            if (onGamesFetched) onGamesFetched(response.data.length);
        } catch (error) { console.error(error); }
    };

    const handleScan = async () => {
        if (!scanPath.trim()) return;
        setLoading(true);
        try {
            await api.post(`/scan?path=${encodeURIComponent(scanPath)}`);
            await fetchGames();
            onLibraryUpdate();
        } catch (error) { alert("Scan failed"); } finally { setLoading(false); }
    };

    const handlePreference = async (id, preference) => {
        // Toggle logic: If clicking the same icon, revert to NEUTRAL
        const game = games.find(g => g.id === id);
        const newPref = game.preference === preference ? 'NEUTRAL' : preference;
        
        await api.patch(`/games/${id}/preference?preference=${newPref}`);
        fetchGames();
    };

    useEffect(() => { fetchGames(); }, []);

    return (
        <div className="p-4">
            {/* Scanner UI (Same as before) */}
            <div className="card mb-4 shadow-sm">
                <div className="card-body">
                    <div className="input-group">
                        <input type="text" className="form-control" value={scanPath} onChange={e => setScanPath(e.target.value)} />
                        <button className="btn btn-primary" onClick={handleScan} disabled={loading}>
                            {loading ? 'Scanning...' : 'Scan Library'}
                        </button>
                    </div>
                </div>
            </div>

            <table className="table table-hover align-middle">
                <thead className="table-dark">
                    <tr>
                        <th style={{width: '25%'}}>Game Name</th>
                        <th style={{width: '55%'}}>Genre / Description</th>
                        <th style={{width: '20%'}}>Preference</th>
                    </tr>
                </thead>
                <tbody>
                    {games.map(game => (
                        <tr key={game.id}>
                            <td className="fw-bold">{game.detectedGameName || game.folderName}</td>
                            <td><small className="text-muted">{game.genre || 'Processing...'}</small></td>
                            <td>
                                <div className="btn-group" role="group">
                                    <button 
                                        className={`btn btn-sm ${game.preference === 'LIKED' ? 'btn-success' : 'btn-outline-secondary'}`}
                                        onClick={() => handlePreference(game.id, 'LIKED')}
                                    >
                                        <i className="bi bi-hand-thumbs-up-fill"></i>
                                    </button>
                                    <button 
                                        className={`btn btn-sm ${game.preference === 'DISLIKED' ? 'btn-danger' : 'btn-outline-secondary'}`}
                                        onClick={() => handlePreference(game.id, 'DISLIKED')}
                                    >
                                        <i className="bi bi-hand-thumbs-down-fill"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
export default GameList;