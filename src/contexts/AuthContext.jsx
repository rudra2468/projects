import { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../api';  // 🔥 REAL API

const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_SUCCESS':
      return { ...state, user: action.payload, isAuthenticated: true };
    case 'LOGOUT':
      return { user: null, isAuthenticated: false };
    case 'REGISTER_SUCCESS':
      return { ...state, user: action.payload, isAuthenticated: true };
    case 'AUTH_ERROR':
      return { ...state, user: null, isAuthenticated: false };
    default:
      return state;
  }
};

export function AuthProvider({ children }) {
  const [auth, dispatch] = useReducer(authReducer, { user: null, isAuthenticated: false }, () => {
    const saved = localStorage.getItem('airawat-user');
    return saved ? JSON.parse(saved) : { user: null, isAuthenticated: false };
  });

  useEffect(() => {
    localStorage.setItem('airawat-user', JSON.stringify(auth));
  }, [auth]);

  // 🔥 REAL LOGIN → MongoDB API
  const login = async (credentials) => {
    try {
      const { data } = await api.login(credentials);  // POST /api/auth/login
      localStorage.setItem('token', data.token);     // Save JWT
      dispatch({ type: 'LOGIN_SUCCESS', payload: data.user });
    } catch (error) {
      dispatch({ type: 'AUTH_ERROR' });
      throw new Error(error.response?.data?.error || 'Login failed');
    }
  };

  // 🔥 REAL REGISTER → MongoDB API
  const register = async (userData) => {
    try {
      const { data } = await api.register(userData);  // POST /api/auth/register
      localStorage.setItem('token', data.token);      // Save JWT
      dispatch({ type: 'REGISTER_SUCCESS', payload: data.user });
    } catch (error) {
      dispatch({ type: 'AUTH_ERROR' });
      throw new Error(error.response?.data?.error || 'Registration failed');
    }
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
    localStorage.removeItem('airawat-user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ 
      auth, 
      login, 
      register, 
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
