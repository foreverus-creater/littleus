import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { WorldProvider } from './context/WorldContext';
import { LoginPage } from './pages/LoginPage';
import { LoveCheckPage } from './pages/LoveCheckPage';
import { NoOptionPage } from './pages/NoOptionPage';
import { RelationshipPage } from './pages/RelationshipPage';
import { BestFriendPage } from './pages/BestFriendPage';
import { CouplePage } from './pages/CouplePage';
import { ClosingPage } from './pages/ClosingPage';
import { OwnerStudioPage } from './pages/OwnerStudioPage';

const AppRoutes: React.FC = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<LoginPage />} />
        <Route path="/studio" element={<OwnerStudioPage />} />
        <Route
          path="/love-check"
          element={
            <ProtectedRoute>
              <LoveCheckPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/oh-really"
          element={
            <ProtectedRoute>
              <NoOptionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/choose"
          element={
            <ProtectedRoute>
              <RelationshipPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/best-friend"
          element={
            <ProtectedRoute>
              <BestFriendPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/couple"
          element={
            <ProtectedRoute>
              <CouplePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/closing/:branch"
          element={
            <ProtectedRoute>
              <ClosingPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <WorldProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </WorldProvider>
    </ErrorBoundary>
  );
}
