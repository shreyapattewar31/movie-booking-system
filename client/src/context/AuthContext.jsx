import { createContext, useContext, useState } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  });

  const saveSession = ({ token, user }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  };

  // Step 1: ask the server to email a one-time code.
  // payload = { purpose: 'login', identifier } or { purpose: 'register', name, email, mobile, state?, city?, pincode? }
  const requestOtp = async (payload) => {
    const { data } = await api.post('/auth/otp/request', payload);
    return data;
  };

  // Step 2: verify the code; on success the session is saved.
  // payload = { purpose, identifier, code }
  const verifyOtp = async (payload) => {
    const { data } = await api.post('/auth/otp/verify', payload);
    saveSession(data);
    return data.user;
  };

  const updateLocalUser = (nextUser) => {
    localStorage.setItem('user', JSON.stringify(nextUser));
    setUser(nextUser);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, requestOtp, verifyOtp, updateLocalUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
