import React from 'react';
import './AccountSelector.css';

function AccountSelector({
  accounts,
  masterAccount,
  followerAccounts,
  onMasterChange,
  onFollowerChange,
  onSave,
}) {
  const handleFollowerToggle = (accountId) => {
    if (followerAccounts.includes(accountId)) {
      onFollowerChange(followerAccounts.filter((id) => id !== accountId));
    } else {
      onFollowerChange([...followerAccounts, accountId]);
    }
  };

  const getAccountName = (account) => {
    return account.name || `Account ${account.id}`;
  };

  return (
    <div className="account-selector">
      <div className="selector-card">
        <h2>👑 Master Account</h2>
        <p className="selector-description">Select the account you trade from</p>

        <select
          className="master-select"
          value={masterAccount || ''}
          onChange={(e) => onMasterChange(parseInt(e.target.value))}
        >
          <option value="">-- Select Master Account --</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {getAccountName(account)} (ID: {account.id})
            </option>
          ))}
        </select>
      </div>

      <div className="selector-card">
        <h2>📋 Follower Accounts</h2>
        <p className="selector-description">Select accounts that will copy trades</p>

        <div className="follower-list">
          {accounts
            .filter((account) => account.id !== masterAccount)
            .map((account) => (
              <label key={account.id} className="follower-item">
                <input
                  type="checkbox"
                  checked={followerAccounts.includes(account.id)}
                  onChange={() => handleFollowerToggle(account.id)}
                />
                <span className="follower-name">
                  {getAccountName(account)} (ID: {account.id})
                </span>
              </label>
            ))}

          {accounts.length === 0 && (
            <p className="empty-message">No accounts available</p>
          )}

          {accounts.length > 0 && accounts.length === 1 && (
            <p className="empty-message">You need at least 2 accounts to use the copier</p>
          )}
        </div>
      </div>

      <button className="save-button" onClick={onSave}>
        💾 Save Configuration
      </button>
    </div>
  );
}

export default AccountSelector;
