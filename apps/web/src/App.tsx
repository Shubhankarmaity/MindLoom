import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { ForgotPasswordPage } from './features/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './features/auth/ResetPasswordPage';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { useAuthStore } from './stores/authStore';

function LandingPage() {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 via-white to-accent-50 p-4">
      <div className="text-center animate-fade-in max-w-2xl">
        <span className="inline-block px-4 py-1.5 mb-6 text-xs font-semibold tracking-wide text-primary-700 bg-primary-100 rounded-full">
          AI-Assisted Psychological Assessment &amp; Digital Therapy Platform
        </span>
        <h1 className="text-5xl md:text-6xl font-display font-bold mb-6">
          Understand &amp; Nurture Your <span className="text-gradient">Mental Well-being</span>
        </h1>
        <p className="text-lg text-surface-600 max-w-lg mx-auto mb-8 leading-relaxed">
          Private, evidence-based psychological self-assessment, structured daily exercises, and intelligent progress tracking — grounded in validated science.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {isAuthenticated ? (
            <a href="/patient/dashboard" className="btn-primary btn-lg">
              Go to Dashboard
            </a>
          ) : (
            <>
              <a href="/auth/register" className="btn-primary btn-lg">
                Get Started Free
              </a>
              <a href="/auth/login" className="btn-secondary btn-lg">
                Sign In
              </a>
            </>
          )}
        </div>
      </div>

      <footer className="absolute bottom-6 text-center text-xs text-surface-400">
        PsychoAI is an AI assistant, not a replacement for professional clinical care.
      </footer>
    </div>
  );
}

function PatientDashboardPlaceholder() {
  const { user, logout } = useAuthStore();

  return (
    <div className="min-h-screen bg-surface-50 p-8">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-surface-200">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-surface-800">
              Welcome, {user?.firstName} {user?.lastName}!
            </h1>
            <p className="text-sm text-surface-500">Patient Dashboard</p>
          </div>
          <button onClick={logout} className="btn-secondary btn-sm">
            Sign Out
          </button>
        </div>

        <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 text-primary-800 text-sm mb-6">
          ✅ <strong>Authentication Module Verified!</strong> You are securely logged in with JWT authentication.
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-surface-50 rounded-xl border border-surface-200">
            <h3 className="font-semibold text-surface-700 text-sm">Account Email</h3>
            <p className="text-surface-900 font-medium text-sm mt-1">{user?.email}</p>
          </div>
          <div className="p-4 bg-surface-50 rounded-xl border border-surface-200">
            <h3 className="font-semibold text-surface-700 text-sm">Role</h3>
            <span className="badge badge-primary mt-1">{user?.role}</span>
          </div>
          <div className="p-4 bg-surface-50 rounded-xl border border-surface-200">
            <h3 className="font-semibold text-surface-700 text-sm">Account Status</h3>
            <span className="badge badge-success mt-1">Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-surface-300 mb-4">404</h1>
        <p className="text-surface-500 mb-6">Page not found</p>
        <a href="/" className="btn-primary btn-sm">Go Home</a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            borderRadius: '12px',
            background: '#1e293b',
            color: '#f8fafc',
          },
        }}
      />
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/auth/reset-password/:token" element={<ResetPasswordPage />} />

        {/* Protected Patient Routes */}
        <Route
          path="/patient/dashboard"
          element={
            <ProtectedRoute>
              <PatientDashboardPlaceholder />
            </ProtectedRoute>
          }
        />

        {/* Catch all */}
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
