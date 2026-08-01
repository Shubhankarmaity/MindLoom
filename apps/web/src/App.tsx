import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Placeholder pages — will be replaced as features are built
function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 via-white to-accent-50">
      <div className="text-center animate-fade-in">
        <h1 className="text-5xl font-display font-bold mb-4">
          <span className="text-gradient">PsychoAI</span>
        </h1>
        <p className="text-xl text-surface-500 max-w-lg mx-auto mb-8">
          AI-Assisted Psychological Assessment &amp; Digital Therapy Platform
        </p>
        <div className="flex gap-4 justify-center">
          <a href="/auth/login" className="btn-primary">
            Get Started
          </a>
          <a href="/auth/login" className="btn-secondary">
            Learn More
          </a>
        </div>
      </div>
      <p className="mt-16 text-sm text-surface-400">
        PsychoAI is an AI assistant, not a replacement for professional mental health care.
      </p>
    </div>
  );
}

function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center">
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

        {/* Auth — placeholder routes */}
        <Route path="/auth/login" element={<div className="p-8">Login Page (Coming Soon)</div>} />
        <Route path="/auth/register" element={<div className="p-8">Register Page (Coming Soon)</div>} />

        {/* Patient — placeholder routes */}
        <Route path="/patient/dashboard" element={<div className="p-8">Dashboard (Coming Soon)</div>} />

        {/* Catch all */}
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
