import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Payment } from './pages/Payment';
import { AdminDashboard } from './pages/AdminDashboard';
import { VerifyEmail } from './pages/VerifyEmail';

const ADMIN_EMAIL = 'imheritier9@gmail.com';

const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-app-bg">
    <div className="w-10 h-10 border-4 border-brand-lime border-t-brand-dark rounded-full animate-spin"></div>
  </div>
);

// Helper function to check admin safely
const checkIsAdmin = (userEmail?: string, profileIsAdmin?: boolean) => {
  return userEmail?.toLowerCase().trim() === ADMIN_EMAIL || profileIsAdmin === true;
};

const RootRedirect = () => {
  const { session, user, profile, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!session) return <Navigate to="/login" replace />;
  
  if (checkIsAdmin(user?.email, profile?.is_admin)) return <Navigate to="/admin" replace />;
  if (profile?.payment_status === 'approved') return <Navigate to="/dashboard" replace />;
  
  return <Navigate to="/payment" replace />;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, user, profile, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  
  if (session) {
    if (checkIsAdmin(user?.email, profile?.is_admin)) return <Navigate to="/admin" replace />;
    if (profile?.payment_status === 'approved') return <Navigate to="/dashboard" replace />;
    return <Navigate to="/payment" replace />;
  }
  return <>{children}</>;
};

const PaymentRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, user, profile, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  
  if (!session) return <Navigate to="/login" replace />;
  
  // Admin should NEVER see the payment page
  if (checkIsAdmin(user?.email, profile?.is_admin)) return <Navigate to="/admin" replace />;
  
  if (profile?.payment_status === 'approved') return <Navigate to="/dashboard" replace />;
  
  return <>{children}</>;
};

const DashboardRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, user, profile, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  
  if (!session) return <Navigate to="/login" replace />;
  
  // Admin goes to admin portal
  if (checkIsAdmin(user?.email, profile?.is_admin)) return <Navigate to="/admin" replace />;
  
  // Unapproved users go to payment
  if (profile?.payment_status !== 'approved') return <Navigate to="/payment" replace />;
  
  return <>{children}</>;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, user, profile, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  
  if (!session) return <Navigate to="/login" replace />;
  
  if (!checkIsAdmin(user?.email, profile?.is_admin)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};

const AppContent: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/payment" element={<PaymentRoute><Payment /></PaymentRoute>} />
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      <Route
        path="/dashboard"
        element={
          <DashboardRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </DashboardRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;