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
  
  // Admin goes to Admin Portal
  if (checkIsAdmin(user?.email, profile?.is_admin)) return <Navigate to="/admin" replace />;
  
  // Approved users go to Dashboard
  if (profile?.payment_status === 'approved') return <Navigate to="/dashboard" replace />;
  
  // Everyone else goes to Payment
  return <Navigate to="/payment" replace />;
};

// --- Public Routes (Login, Register, Forgot Password) ---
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

// --- Payment Route (Requires Login, but not Approval) ---
const PaymentRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, user, profile, loading } = useAuth();
  
  if (loading) return <LoadingScreen />;
  if (!session) return <Navigate to="/login" replace />;
  
  // Admin should NEVER see the payment page
  if (checkIsAdmin(user?.email, profile?.is_admin)) return <Navigate to="/admin" replace />;
  
  // Approved users don't need to pay again
  if (profile?.payment_status === 'approved') return <Navigate to="/dashboard" replace />;
  
  return <>{children}</>;
};

// --- Dashboard Route (Requires Login AND Approval) ---
const DashboardRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, user, profile, loading } = useAuth();
  
  if (loading) return <LoadingScreen />;
  if (!session) return <Navigate to="/login" replace />;
  
  // Admin goes to Admin Portal
  if (checkIsAdmin(user?.email, profile?.is_admin)) return <Navigate to="/admin" replace />;
  
  // Unapproved users go to Payment
  if (profile?.payment_status !== 'approved') return <Navigate to="/payment" replace />;
  
  return <>{children}</>;
};

// --- Admin Route (Requires Login AND Admin Status) ---
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, user, profile, loading } = useAuth();
  
  if (loading) return <LoadingScreen />;
  if (!session) return <Navigate to="/login" replace />;
  
  // Only the admin can access this
  if (!checkIsAdmin(user?.email, profile?.is_admin)) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
};

// --- Main App Routes ---
const AppContent: React.FC = () => {
  return (
    <Routes>
      {/* Root redirect decides where to send the user based on their status */}
      <Route path="/" element={<RootRedirect />} />

      {/* Public Routes (Login, Register, Forgot Password) */}
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
      
      {/* Reset Password is NOT wrapped in PublicRoute because Supabase 
          creates a temporary session when they click the email link. */}
      <Route path="/reset-password" element={<ResetPassword />} />
      
      {/* Email Verification Redirect */}
      <Route path="/verify-email" element={<VerifyEmail />} />
// Inside App.tsx Routes:
<Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
<Route path="/reset-password" element={<ResetPassword />} />  {/* DO NOT WRAP IN PublicRoute */}
      {/* Payment Route (Requires login, but not approval) */}
      <Route path="/payment" element={<PaymentRoute><Payment /></PaymentRoute>} />

      {/* Admin Portal */}
      <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />

      {/* User Dashboard */}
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