// app.tsx
import React, { useState } from 'react';
import SplashScreen from './src/components/SplashScreen';
import LoginScreen from './src/components/LoginScreen';
import HomeScreen from './src/components/HomeScreen';
import AdminDashboard from './src/components/AdminDashboard';
import LoadingScreen from './src/components/LoadingScreen';
import ErrorBoundary from './src/components/ErrorBoundary';
import { AuthProvider, useAuth } from './src/context/AuthContext';

const AppContent = () => {
  const [showSplash, setShowSplash] = useState(true);
  const { user, isLoading } = useAuth();

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  // Show splash screen first
  if (showSplash) {
    return <SplashScreen onSplashComplete={handleSplashComplete} />;
  }

  // Show loading while auth is initializing
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Show login if not authenticated
  if (!user) {
    return <LoginScreen />;
  }

  // Show admin dashboard if user is admin, otherwise show student home
  if (user.role === 'admin') {
    return <AdminDashboard />;
  }

  return <HomeScreen />;
};

const App = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;
