import { useState, useCallback } from 'react';
import { loginAPI, signupAPI } from '../services/api';

export const useAuth = () => {
  // 🚀 Lazy Initialization: Pehle hi render par localStorage se user utha lo
  // Is se useEffect ke andar synchronous setState ka error 100% khatam ho jayega!
  const [user, setUser] = useState(() => {
    const savedToken = localStorage.getItem('token');
    const savedEmail = localStorage.getItem('email');
    const savedRole = localStorage.getItem('role');
    const savedName = localStorage.getItem('name');

    if (savedToken && savedEmail && savedRole) {
      return { token: savedToken, email: savedEmail, role: savedRole, name: savedName };
    }
    return null;
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Login Functionality
  const login = useCallback(async (credentials) => {
    setLoading(true);
    setError(null);
    try {
      const data = await loginAPI(credentials);
      
      localStorage.setItem('token', data.token);
      localStorage.setItem('email', data.email);
      localStorage.setItem('role', data.role);
      localStorage.setItem('name', data.name || data.email.split('@')[0]);

      const loggedUser = {
        token: data.token,
        email: data.email,
        role: data.role,
        name: data.name || data.email.split('@')[0]
      };
      
      setUser(loggedUser);
      return loggedUser;
    } catch (err) {
      const errMsg = err.response?.data || 'Sign in failed. Invalid credentials.';
      setError(errMsg);
      // ✅ ESLint Fix: Attaching the 'cause' to preserve original caught error context
      throw new Error(errMsg, { cause: err });
    } finally {
      setLoading(false);
    }
  }, []);

  // Signup Functionality
  const signup = useCallback(async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const message = await signupAPI(userData);
      return message;
    } catch (err) {
      const errMsg = err.response?.data || 'Signup failed. Email might already exist.';
      setError(errMsg);
      // ✅ ESLint Fix: Attaching the 'cause' here too
      throw new Error(errMsg, { cause: err });
    } finally {
      setLoading(false);
    }
  }, []);

  // Logout Functionality
  const logout = useCallback(() => {
    localStorage.clear();
    setUser(null);
  }, []);

  return {
    user,
    loading,
    error,
    login,
    signup,
    logout,
  };
};