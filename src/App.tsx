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
import { OnboardingQuiz } from './pages/OnboardingQuiz';
import { OnboardingWizard } from './pages/OnboardingWizard';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminLessons } from './pages/admin/AdminLessons';
import { AdminProgress } from './pages/admin/AdminProgress';
import { AdminStudentProfile } from './pages/admin/AdminStudentProfile';
import { AdminActivity } from './pages/admin/AdminActivity';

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

// Onboarding guard — per-user quiz/wizard check
const OnboardingGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuthContext();
  // Wait for auth to resolve before deciding
  if (loading) return null;
  // Admins always skip onboarding
  if (user?.role === 'admin') return <>{children}</>;
  // Per-user keys (fallback to global for backwards compat)
  const quizDone = user
    ? !!localStorage.getItem(`aa_quiz_done_${user.id}`)
    : false;
  const wizardDone = user
    ? !!localStorage.getItem(`aa_wizard_done_${user.id}`)
    : false;
  if (!wizardDone) return <Navigate to="/welcome" replace />;
  if (!quizDone) return <Navigate to="/quiz" replace />;
  return <>{children}</>;
};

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
            <PageTransition>
              <Register />
            </PageTransition>
          }
        />

        {/* Onboarding routes — full screen, no Layout */}
        <Route
          path="/quiz"
          element={
            user ? (
              localStorage.getItem(`aa_quiz_done_${user.id}`) ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <PageTransition>
                  <OnboardingQuiz />
                </PageTransition>
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/welcome"
          element={
            user ? (
              localStorage.getItem(`aa_wizard_done_${user.id}`) ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <PageTransition>
                  <OnboardingWizard />
                </PageTransition>
              )
            ) : (
              <Navigate to="/login" replace />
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
              <OnboardingGuard>
                <PageTransition>
                  <Dashboard />
                </PageTransition>
              </OnboardingGuard>
            }
          />
          <Route
            path="module/:id"
            element={
              <OnboardingGuard>
                <PageTransition>
                  <ModulePage />
                </PageTransition>
              </OnboardingGuard>
            }
          />
          <Route
            path="lesson/:id"
            element={
              <OnboardingGuard>
                <PageTransition>
                  <LessonPage />
                </PageTransition>
              </OnboardingGuard>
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
          <Route
            path="student/:userId"
            element={
              <PageTransition>
                <AdminStudentProfile />
              </PageTransition>
            }
          />
          <Route
            path="activity"
            element={
              <PageTransition>
                <AdminActivity />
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
