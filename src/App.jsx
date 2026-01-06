import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import GameList from './components/GameList';
import BacklogList from './components/BacklogList';
import ChatBot from './components/ChatBot';

function App() {
    const [version, setVersion] = useState(0);
    const [totalGames, setTotalGames] = useState(0);
    const [activeTab, setActiveTab] = useState('library');

    const refreshLibrary = () => {
        setVersion(v => v + 1);
    };

    return (
        <div className="container-fluid bg-light min-vh-100">
            <nav className="navbar navbar-dark bg-dark mb-4 px-3">
                <span className="navbar-brand">Game Librarian</span>
            </nav>
            
            <div className="row g-3 px-3">
                <div className="col-md-8">
                    <div className="card shadow-sm mb-4">
                        <div className="card-header bg-white">
                            <ul className="nav nav-tabs card-header-tabs">
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'library' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('library')}
                                    >
                                        <i className="bi bi-collection-play me-2"></i>
                                        My Library
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button 
                                        className={`nav-link ${activeTab === 'backlog' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('backlog')}
                                    >
                                        <i className="bi bi-list-check me-2"></i>
                                        My Backlog
                                    </button>
                                </li>
                            </ul>
                        </div>
                        <div className="card-body p-0">
                            {activeTab === 'library' ? (
                                <GameList 
                                    onLibraryUpdate={refreshLibrary} 
                                    onGamesFetched={(count) => setTotalGames(count)}
                                />
                            ) : (
                                <BacklogList />
                            )}
                        </div>
                    </div>
                </div>
                <div className="col-md-4">
                    <ChatBot key={version} gameCount={totalGames} onKeepGame={refreshLibrary} />
                </div>
            </div>
        </div>
    );
}

export default App;