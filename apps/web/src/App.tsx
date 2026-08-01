import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { LoginPage } from './features/auth/LoginPage';
import { RegisterPage } from './features/auth/RegisterPage';
import { ForgotPasswordPage } from './features/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './features/auth/ResetPasswordPage';
import { PatientDashboardPage } from './features/patient/PatientDashboardPage';
import { ProfileManagementPage } from './features/patient/ProfileManagementPage';
import { CategorySelectionPage } from './features/assessment/CategorySelectionPage';
import { QuestionnaireSessionPage } from './features/assessment/QuestionnaireSessionPage';
import { AssessmentResultsPage } from './features/assessment/AssessmentResultsPage';
import { AssessmentHistoryPage } from './features/assessment/AssessmentHistoryPage';
import { AIChatPage } from './features/ai/AIChatPage';
import { AIConversationHistoryPage } from './features/ai/AIConversationHistoryPage';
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
        {/* Public Routes */}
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
              <PatientDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patient/profile"
          element={
            <ProtectedRoute>
              <ProfileManagementPage />
            </ProtectedRoute>
          }
        />

        {/* Protected Assessment Routes */}
        <Route
          path="/assessment/categories"
          element={
            <ProtectedRoute>
              <CategorySelectionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assessment/session/:sessionId"
          element={
            <ProtectedRoute>
              <QuestionnaireSessionPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assessment/results/:sessionId"
          element={
            <ProtectedRoute>
              <AssessmentResultsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assessment/history"
          element={
            <ProtectedRoute>
              <AssessmentHistoryPage />
            </ProtectedRoute>
          }
        />

        {/* Protected AI Routes */}
        <Route
          path="/ai/chat"
          element={
            <ProtectedRoute>
              <AIChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai/chat/:conversationId"
          element={
            <ProtectedRoute>
              <AIChatPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ai/history"
          element={
            <ProtectedRoute>
              <AIConversationHistoryPage />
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
