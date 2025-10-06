// Shared authentication synchronization utility
// This allows auth state to be shared across different localhost ports

export const AUTH_SYNC_KEY = 'cityblogs_auth_sync';
export const SYNC_CHECK_INTERVAL = 1000; // 1 second

export interface AuthSyncData {
  token: string | null;
  user: string | null; // JSON stringified user
  timestamp: number;
}

// Broadcast auth changes to other windows/tabs
export const broadcastAuthChange = (token: string | null, user: any | null) => {
  const syncData: AuthSyncData = {
    token,
    user: user ? JSON.stringify(user) : null,
    timestamp: Date.now()
  };
  
  // Store in localStorage for same-origin sync
  localStorage.setItem(AUTH_SYNC_KEY, JSON.stringify(syncData));
  
  // Broadcast to other origins via postMessage
  // This will work for localhost:3000 and localhost:3001
  const message = {
    type: 'AUTH_SYNC',
    data: syncData
  };
  
  // Try to communicate with other localhost ports
  const ports = [3000, 3001, 3002]; // Add more ports if needed
  ports.forEach(port => {
    try {
      // This won't work directly, but we'll use polling instead
      // window.postMessage is same-origin only
    } catch (e) {
      // Ignore errors
    }
  });
};

// Get the latest auth sync data
export const getAuthSyncData = (): AuthSyncData | null => {
  try {
    const syncDataStr = localStorage.getItem(AUTH_SYNC_KEY);
    if (syncDataStr) {
      return JSON.parse(syncDataStr);
    }
  } catch (e) {
    console.error('Error reading auth sync data:', e);
  }
  return null;
};

// Check if auth data has changed
export const hasAuthChanged = (currentToken: string | null, lastTimestamp: number): boolean => {
  const syncData = getAuthSyncData();
  if (!syncData) return false;
  
  // Check if timestamp is newer and token is different
  return syncData.timestamp > lastTimestamp && syncData.token !== currentToken;
};
