import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Layouts
import { DashboardLayout } from './components/layout/DashboardLayout';

// Pages
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Payment } from './pages/Payment';
import { AdminDashboard } from './pages/AdminDashboard';
import { VerifyEmail } from './pages/VerifyEmail';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { Referrals } from './pages/Referrals';
import { Transactions } from './pages/Transactions';
import { Earn } from './pages/Earn';
import { Settings } from './pages/Settings'; // <-- NEW IMPORT

const ADMIN_EMAIL = 'imheritier9@gmail.com';

// --- Loading Spinner ---
const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-app-bg">
    <div className="w-10 h-10 border-4 border-brand-lime border-t-brand-dark rounded-full animate-spin"></div>
  </div>
);

// --- Helper to check Admin safely ---
const checkIsAdmin = (userEmail?: string, profileIsAdmin?: boolean) => {
  return userEmail?.toLowerCase().trim() === ADMIN_EMAIL || profileIsAdmin === true;
};

// --- Root Redirect Logic ---
const RootRedirect = () => {
  const { session, user, profile, loading } = useAuth();
  
  if (loading) return <LoadingScreen />;
  if (!session) return <Navigate to="/login" replace />;
  
  if (!profile) return <LoadingScreen />;

  if (checkIsAdmin(user?.email, profile?.is_admin)) return <Navigate to="/admin" replace />;
  if (profile?.payment_status === 'approved') return <Navigate to="/dashboard" replace />;
  
  return <Navigate to="/payment" replace />;
};

// --- Route Guards ---

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, user, profile, loading } = useAuth();
  
  if (loading) return <LoadingScreen />;
  
  if (session) {
    if (!profile) return <LoadingScreen />;
    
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
  if (!profile) return <LoadingScreen />;

  if (checkIsAdmin(user?.email, profile?.is_admin)) return <Navigate to="/admin" replace />;
  if (profile?.payment_status === 'approved') return <Navigate to="/dashboard" replace />;
  
  return <>{children}</>;
};

const DashboardRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, user, profile, loading } = useAuth();
  
  if (loading) return <LoadingScreen />;
  if (!session) return <Navigate to="/login" replace />;
  if (!profile) return <LoadingScreen />;

  if (checkIsAdmin(user?.email, profile?.is_admin)) return <Navigate to="/admin" replace />;
  if (profile?.payment_status !== 'approved') return <Navigate to="/payment" replace />;
  
  return <>{children}</>;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, user, profile, loading } = useAuth();
  
  if (loading) return <LoadingScreen />;
  if (!session) return <Navigate to="/login" replace />;
  if (!profile) return <LoadingScreen />;

  if (!checkIsAdmin(user?.email, profile?.is_admin)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};

// --- Main App Routes ---
const AppContent: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      {/* Public Routes */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      
      {/* Payment Route */}
      <Route path="/payment" element={<PaymentRoute><Payment /></PaymentRoute>} />
      
      {/* Admin Route */}
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

      {/* Fully Protected Dashboard Routes */}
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
      <Route
        path="/referrals"
        element={
          <DashboardRoute>
            <DashboardLayout>
              <Referrals />
            </DashboardLayout>
          </DashboardRoute>
        }
      />
      <Route
        path="/transactions"
        element={
          <DashboardRoute>
            <DashboardLayout>
              <Transactions />
            </DashboardLayout>
          </DashboardRoute>
        }
      />
      <Route
        path="/earn"
        element={
          <DashboardRoute>
            <DashboardLayout>
              <Earn />
            </DashboardLayout>
          </DashboardRoute>
        }
      />
      
      {/* NEW SETTINGS ROUTE */}
      <Route
        path="/settings"
        element={
          <DashboardRoute>
            <DashboardLayout>
              <Settings />
            </DashboardLayout>
          </DashboardRoute>
        }
      />

      {/* Catch-all redirects to root */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

// --- Root Component with Providers ---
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