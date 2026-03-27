import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePatientId, setActivePatientId] = useState(localStorage.getItem('activePatientId') || null);

  useEffect(() => {
    const initializeAuth = async () => { // Make the useEffect callback async
      // Check local storage for token and user
      const token = localStorage.getItem('token');
      if (token) {
        // Optimistically set from local storage, but wait for /api/users/me response for deep relationships
        const userData = JSON.parse(localStorage.getItem('userData'));
        if (userData) setUser(userData);
        
        // Fetch full populated user to get current relations (care_manager_id, etc)
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/me`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const fullUser = await response.json();
                setUser(fullUser);
                localStorage.setItem('userData', JSON.stringify(fullUser));
                
                // Set default active patient
                if (fullUser.role === 'parent') {
                    setActivePatientId(fullUser.id);
                    localStorage.setItem('activePatientId', fullUser.id);
                } else if (fullUser.role === 'child' && fullUser.parent_ids?.length > 0) {
                    setActivePatientId(fullUser.parent_ids[0]);
                    localStorage.setItem('activePatientId', fullUser.parent_ids[0]);
                }
            } else {
                // If token is invalid or user not found, clear local storage
                localStorage.removeItem('token');
                localStorage.removeItem('userData');
                setUser(null);
            }
        } catch (e) {
            console.error("Failed to fetch fresh user context", e);
            // In case of network error, clear token to force re-login
            localStorage.removeItem('token');
            localStorage.removeItem('userData');
            setUser(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('userData', JSON.stringify(userData));
    localStorage.setItem('token', token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    localStorage.removeItem('activePatientId');
    setActivePatientId(null);
  };

  const setPatient = (id) => {
    setActivePatientId(id);
    localStorage.setItem('activePatientId', id);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, activePatientId, setPatient }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
