import React from 'react';
import './StatusBar.css';

function StatusBar({ isConnected }) {
  return (
    <div className="status-bar">
      <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
        <span className="status-dot"></span>
        <span className="status-text">
          {isConnected ? 'Connected' : 'Disconnected'}
        </span>
      </div>
    </div>
  );
}

export default StatusBar;
