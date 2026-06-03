import React, { useState, useEffect } from 'react';
import './App.css';
import CopyToggle from './components/CopyToggle';
import AccountSelector from './components/AccountSelector';
import TradeLog from './components/TradeLog';
import StatusBar from './components/StatusBar';
import { api } from './services/api';

function App() {
  const [accounts, setAccounts] = useState([]);
  const [masterAccount, setMasterAccount] = useState(null);
  const [followerAccounts, setFollowerAccounts] = useState([]);
  const [isCopyingEnabled, setIsCopyingEnabled] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load initial data
  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000); // Refresh every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [accountsData, configData, statusData, tradesData] = await Promise.all([
        api.getAccounts(),
        api.getConfig(),
        api.getStatus(),
        api.getTrades(),
      ]);

      setAccounts(accountsData.accounts || []);
      setIsConnected(statusData.isConnected);
      setIsCopyingEnabled(statusData.isCopyingEnabled);
      setTrades(tradesData.trades || []);

      if (configData.config) {
        setMasterAccount(configData.config.master_account_id);
        setFollowerAccounts(configData.config.follower_account_ids || []);
      }

      setError(null);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleCopy = async () => {
    try {
      const newState = !isCopyingEnabled;
      await api.toggleCopy(newState);
      setIsCopyingEnabled(newState);
    } catch (err) {
      console.error('Error toggling copy:', err);
      alert('Failed to toggle copying. Please try again.');
    }
  };

  const handleSaveAccounts = async () => {
    if (!masterAccount) {
      alert('Please select a master account');
      return;
    }

    if (followerAccounts.length === 0) {
      alert('Please select at least one follower account');
      return;
    }

    try {
      await api.setAccounts(masterAccount, followerAccounts);
      alert('Accounts saved successfully!');
      loadData();
    } catch (err) {
      console.error('Error saving accounts:', err);
      alert('Failed to save accounts. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🔄 Tradovate Trade Copier</h1>
        <StatusBar isConnected={isConnected} />
      </header>

      {error && (
        <div className="error-banner">
          ⚠️ {error}
        </div>
      )}

      <main className="main">
        <CopyToggle
          isEnabled={isCopyingEnabled}
          onToggle={handleToggleCopy}
          isConnected={isConnected}
          hasMaster={!!masterAccount}
          hasFollowers={followerAccounts.length > 0}
        />

        <AccountSelector
          accounts={accounts}
          masterAccount={masterAccount}
          followerAccounts={followerAccounts}
          onMasterChange={setMasterAccount}
          onFollowerChange={setFollowerAccounts}
          onSave={handleSaveAccounts}
        />

        <TradeLog trades={trades} accounts={accounts} />
      </main>

      <footer className="footer">
        <p>Trade Copier v1.0 | Personal Use Only</p>
      </footer>
    </div>
  );
}

export default App;
