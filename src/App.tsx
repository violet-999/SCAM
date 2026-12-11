import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Payment } from './pages/Payment';
import { VerifyEmail } from './pages/VerifyEmail';

// --- Protected Route Logic ---
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app-bg">
        <div className="w-12 h-12 border-4 border-brand-lime border-t-brand-dark rounded-full animate-spin"></div>
      </div>
    );
  }
  
  // 1. If no session, redirect to login
  if (!session) return <Navigate to="/login" replace />;

  // 2. If session exists but user hasn't paid the mandatory investment, redirect to payment
  // (We check !profile.investment_paid based on the Supabase database schema we set up)
  if (profile && !profile.investment_paid) {
    return <Navigate to="/payment" replace />;
  }

  // 3. User is fully authenticated and paid
  return <>{children}</>;
};

// --- Main App Routes ---
const AppContent: React.FC = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      {/* Semi-Protected Route (Requires Login but not Payment) */}
      <Route path="/payment" element={<Payment />} />

      {/* Fully Protected Dashboard Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      {/* Redirect root to dashboard (ProtectedRoute will bounce to login if not authed) */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      
      {/* Catch-all for 404 */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

// --- Root App Component ---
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