import { createContext, useContext, useReducer, useEffect } from 'react';

const AuthContext = createContext();

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, user: action.payload, isAuthenticated: true };
    case 'LOGOUT':
      return { user: null, isAuthenticated: false };
    case 'REGISTER':
      return { ...state, user: action.payload, isAuthenticated: true };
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

  const login = (userData) => {
    dispatch({ type: 'LOGIN', payload: userData });
  };

  const register = (userData) => {
    dispatch({ type: 'REGISTER', payload: userData });
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
    localStorage.removeItem('airawat-user');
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
