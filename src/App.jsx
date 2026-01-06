import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css'; // Make sure to import the CSS
import GameList from './components/GameList';
import ChatBot from './components/ChatBot';

function App() {
    const [version, setVersion] = useState(0);
    const [totalGames, setTotalGames] = useState(0); // NEW: Track game count

    return (
        <div className="container-fluid bg-light min-vh-100">
            <nav className="navbar navbar-dark bg-dark mb-4 px-3">
                <span className="navbar-brand">V2 Game Engine</span>
            </nav>
            <div className="row g-3 px-3">
                <div className="col-md-8">
                    <GameList 
                        onLibraryUpdate={() => setVersion(v => v + 1)} 
                        onGamesFetched={(count) => setTotalGames(count)} // Pass count up
                    />
                </div>
                <div className="col-md-4">
                    {/* Pass count down to ChatBot */}
                    <ChatBot key={version} gameCount={totalGames} />
                </div>
            </div>
        </div>
    );
}

export default App;