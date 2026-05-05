import { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const decodeAndSetUser = (token) => {
    try {
      const decoded = jwtDecode(token);
      // Mapping .NET Identity claims to a clean user object
      const userData = {
        name: decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"] || decoded.name || decoded.sub,
        role: decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || decoded.role,
        merchantId: decoded.merchantId || decoded.id
      };
      setUser(userData);
      setIsAuthenticated(true);
      return userData;
    } catch (error) {
      console.error("Token decoding failed", error);
      return null;
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('fluxpay_token');
    if (token) {
      decodeAndSetUser(token);
    }
    setLoading(false);
  }, []);

  const login = (token) => {
    localStorage.setItem('fluxpay_token', token);
    decodeAndSetUser(token);
  };

  const logout = () => {
    localStorage.clear();
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      isAdmin: user?.role?.toLowerCase() === 'admin', 
      login, 
      logout, 
      loading 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);