import React, { useState, useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAuthContext } from './context/AuthContext';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { Layout } from './components/layout/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { ModulePage } from './pages/ModulePage';
import { LessonPage } from './pages/LessonPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminLessons } from './pages/admin/AdminLessons';
import { AdminProgress } from './pages/admin/AdminProgress';

// Page transition wrapper
const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.25, ease: 'easeInOut' }}
    style={{ height: '100%' }}
  >
    {children}
  </motion.div>
);

// Animated routes
const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const { user, loading } = useAuthContext();

  if (loading) {
    return (
      <div
        className="flex items-center justify-center min-h-screen"
        style={{ background: 'var(--bg)' }}
      >
        <div
          className="w-8 h-8 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin"
        />
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        {/* Auth routes */}
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <PageTransition>
                <Login />
              </PageTransition>
            )
          }
        />
        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <PageTransition>
                <Register />
              </PageTransition>
            )
          }
        />

        {/* Student routes */}
        <Route
          path="/"
          element={
            user ? <Layout /> : <Navigate to="/login" replace />
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route
            path="dashboard"
            element={
              <PageTransition>
                <Dashboard />
              </PageTransition>
            }
          />
          <Route
            path="module/:id"
            element={
              <PageTransition>
                <ModulePage />
              </PageTransition>
            }
          />
          <Route
            path="lesson/:id"
            element={
              <PageTransition>
                <LessonPage />
              </PageTransition>
            }
          />
        </Route>

        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            user ? <AdminLayout /> : <Navigate to="/login" replace />
          }
        >
          <Route
            index
            element={
              <PageTransition>
                <AdminDashboard />
              </PageTransition>
            }
          />
          <Route
            path="users"
            element={
              <PageTransition>
                <AdminUsers />
              </PageTransition>
            }
          />
          <Route
            path="lessons"
            element={
              <PageTransition>
                <AdminLessons />
              </PageTransition>
            }
          />
          <Route
            path="progress"
            element={
              <PageTransition>
                <AdminProgress />
              </PageTransition>
            }
          />
        </Route>

        {/* Fallback */}
        <Route
          path="*"
          element={<Navigate to={user ? '/dashboard' : '/login'} replace />}
        />
      </Routes>
    </AnimatePresence>
  );
};

// App with loading screen
const AppContent: React.FC = () => {
  const [showLoader, setShowLoader] = useState(() => {
    return !sessionStorage.getItem('aa_loaded');
  });

  const handleLoadComplete = () => {
    sessionStorage.setItem('aa_loaded', '1');
    setShowLoader(false);
  };

  return (
    <>
      {showLoader && <LoadingScreen onComplete={handleLoadComplete} />}
      {!showLoader && <AnimatedRoutes />}
    </>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};
