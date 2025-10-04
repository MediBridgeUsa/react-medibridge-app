
import React from 'react';
import { AuthProvider } from '../context/AuthContext';

interface AuthWrapperProps {
  children: React.ReactNode;
}

// This component now simply acts as a clean wrapper for the AuthProvider.
// All the complex logic for authentication state, user data fetching, 
// and permission handling is encapsulated within AuthProvider itself.
const AuthWrapper: React.FC<AuthWrapperProps> = ({ children }) => {
  return <AuthProvider>{children}</AuthProvider>;
};

export default AuthWrapper;
