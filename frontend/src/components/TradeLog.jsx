import React from 'react';
import './TradeLog.css';

function TradeLog({ trades, accounts }) {
  const getAccountName = (accountId) => {
    const account = accounts.find((a) => a.id === accountId);
    return account ? account.name || `Account ${accountId}` : `Account ${accountId}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatPrice = (price) => {
    return price ? `$${parseFloat(price).toFixed(2)}` : '-';
  };

  return (
    <div className="trade-log">
      <div className="log-header">
        <h2>📊 Trade Log</h2>
        <span className="trade-count">{trades.length} trades</span>
      </div>

      <div className="log-container">
        {trades.length === 0 ? (
          <div className="empty-log">
            <p>No trades copied yet</p>
            <p className="empty-hint">Trades will appear here when copying is enabled</p>
          </div>
        ) : (
          <div className="log-table-wrapper">
            <table className="log-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Follower</th>
                  <th>Symbol</th>
                  <th>Side</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((trade) => (
                  <tr key={trade.id} className={trade.status === 'failed' ? 'failed' : 'success'}>
                    <td>{formatDate(trade.created_at)}</td>
                    <td className="account-cell">
                      {getAccountName(trade.follower_account_id)}
                    </td>
                    <td className="symbol-cell">{trade.symbol}</td>
                    <td>
                      <span className={`side-badge ${trade.side.toLowerCase()}`}>
                        {trade.side}
                      </span>
                    </td>
                    <td className="qty-cell">{trade.quantity}</td>
                    <td className="price-cell">{formatPrice(trade.price)}</td>
                    <td>
                      <span className={`status-badge ${trade.status}`}>
                        {trade.status === 'success' ? '✓' : '✗'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default TradeLog;
