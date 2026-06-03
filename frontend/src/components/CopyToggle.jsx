import React from 'react';
import './CopyToggle.css';

function CopyToggle({ isEnabled, onToggle, isConnected, hasMaster, hasFollowers }) {
  const canToggle = isConnected && hasMaster && hasFollowers;

  return (
    <div className="copy-toggle-container">
      <div className="copy-toggle-card">
        <div className="toggle-header">
          <h2>Trade Copying</h2>
          <div className={`status-indicator ${isEnabled ? 'active' : 'inactive'}`}>
            {isEnabled ? '● ACTIVE' : '● INACTIVE'}
          </div>
        </div>

        <button
          className={`toggle-button ${isEnabled ? 'enabled' : 'disabled'}`}
          onClick={onToggle}
          disabled={!canToggle}
        >
          <span className="toggle-icon">{isEnabled ? '⏸' : '▶'}</span>
          <span className="toggle-text">
            {isEnabled ? 'COPY ON' : 'COPY OFF'}
          </span>
        </button>

        {!canToggle && (
          <div className="toggle-warning">
            {!isConnected && '⚠️ Not connected to Tradovate'}
            {isConnected && !hasMaster && '⚠️ Select a master account first'}
            {isConnected && hasMaster && !hasFollowers && '⚠️ Select follower accounts first'}
          </div>
        )}

        <div className="toggle-info">
          {isEnabled ? (
            <p>✅ All trades from master account will be copied to follower accounts</p>
          ) : (
            <p>🛑 Trade copying is paused. Press COPY ON to start.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default CopyToggle;
