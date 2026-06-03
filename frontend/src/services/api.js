const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

export const api = {
  getAccounts: () => request('/accounts'),
  getConfig: () => request('/config'),
  getStatus: () => request('/status'),
  getTrades: (limit = 50) => request(`/trades?limit=${limit}`),

  setAccounts: (masterAccountId, followerAccountIds) =>
    request('/config/accounts', {
      method: 'POST',
      body: JSON.stringify({ masterAccountId, followerAccountIds }),
    }),

  toggleCopy: (enabled) =>
    request('/config/toggle', {
      method: 'POST',
      body: JSON.stringify({ enabled }),
    }),
};
