import React from 'react';
import { Navigate } from 'react-router-dom';
import { useWorld } from '../context/WorldContext';

export const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isUnlocked, authReady } = useWorld();

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090507] text-[#e6c79c] font-display text-xl">
        Opening OUR LITTLE WORLD BUJJI...
      </div>
    );
  }

  if (!isUnlocked) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
