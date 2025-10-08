import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { authAPI, User } from '../services/api';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (token: string, userData: User) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const whoamiData = await authAPI.whoami();
          const userFromClaims = {
            id: parseInt(whoamiData.claims.find((c: any) => 
              c.type === 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier')?.value || '0'),
            username: whoamiData.claims.find((c: any) => 
              c.type === 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name')?.value || '',
            role: whoamiData.claims.find((c: any) => 
              c.type === 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role')?.value || ''
          };
          setUser(userFromClaims);
        } catch (error) {
          console.error('Failed to verify token', error);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setIsLoading(false);
    };
    verifyUser();

    // Listen for storage changes from same origin (same tab/window)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'token') {
        if (e.newValue) {
          // Token added/updated
          const userData = localStorage.getItem('user');
          if (userData) {
            setUser(JSON.parse(userData));
          }
        } else {
          // Token removed
          setUser(null);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Polling to sync with other localhost ports (cross-origin)
    const syncInterval = setInterval(() => {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      if (token && storedUser && !user) {
        // Token exists but user not set - sync it
        setUser(JSON.parse(storedUser));
      } else if (!token && user) {
        // Token removed but user still set - clear it
        setUser(null);
      }
    }, 1000); // Check every second

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(syncInterval);
    };
  }, [user]);

  const login = (token: string, userData: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    
    // Broadcast to other localhost apps via window.open communication
    try {
      // Store with timestamp for cross-port detection
      localStorage.setItem('auth_timestamp', Date.now().toString());
    } catch (e) {
      console.error('Error broadcasting auth change:', e);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('auth_timestamp');
    setUser(null);
  };

  const isAdmin = user?.role === 'Admin' || user?.role === 'admin';

  // Debug logging
  useEffect(() => {
    if (user) {
      console.log('Current User:', user);
      console.log('User Role:', user.role);
      console.log('Is Admin:', isAdmin);
    }
  }, [user, isAdmin]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isAdmin, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
