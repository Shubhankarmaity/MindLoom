import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { authService } from './authService';
import { useAuthStore } from '../../stores/authStore';
import { GoogleOAuthButton } from './GoogleOAuthButton';
import { Navbar } from '../../components/common/Navbar';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const loginStore = useAuthStore((state) => state.login);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    try {
      const res = await authService.login(data);
      loginStore(res.user, res.tokens.accessToken, res.tokens.refreshToken);
      toast.success(`Welcome back, ${res.user.firstName}!`);
      navigate('/patient/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || 'Login failed. Please check your credentials.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', transition: 'background-color 0.25s ease, color 0.25s ease' }}>
      <Navbar />

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', position: 'relative', zIndex: 1 }}>
        <div className="hero-glow" style={{ width: '450px', height: '300px', top: '10%' }} />

        <motion.div
          initial={{ opacity: 0, y: 25, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="card-glass-glow"
          style={{ width: '100%', maxWidth: '450px', padding: '36px 32px' }}
        >
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <span className="badge-minimal badge-indigo" style={{ marginBottom: '12px', padding: '5px 14px' }}>
              🔒 AES-256 Encrypted Portal
            </span>
            <h1 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', margin: '8px 0 6px 0', letterSpacing: '-0.02em' }}>
              Welcome Back
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>
              Sign in to access your confidential therapy &amp; assessment logs
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }} htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="input-minimal"
                style={{ borderColor: errors.email ? '#ef4444' : undefined }}
                {...register('email')}
              />
              {errors.email && <p style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px' }}>{errors.email.message}</p>}
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)' }} htmlFor="password">
                  Password
                </label>
                <Link to="/auth/forgot-password" style={{ fontSize: '0.75rem', color: '#818cf8', textDecoration: 'none', fontWeight: 500 }}>
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                className="input-minimal"
                style={{ borderColor: errors.password ? '#ef4444' : undefined }}
                {...register('password')}
              />
              {errors.password && <p style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px' }}>{errors.password.message}</p>}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isSubmitting}
              className="btn-primary"
              style={{ width: '100%', height: '46px', marginTop: '8px', fontSize: '0.95rem', fontWeight: 600 }}
            >
              {isSubmitting ? 'Signing in...' : 'Sign In to Portal →'}
            </motion.button>
          </form>

          {/* Divider */}
          <div style={{ position: 'relative', textAlign: 'center', margin: '24px 0 16px 0' }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center' }}>
              <div style={{ width: '100%', borderTop: '1px solid var(--border-color)' }} />
            </div>
            <span style={{ position: 'relative', backgroundColor: 'var(--bg-card)', padding: '0 10px', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Or continue with
            </span>
          </div>

          {/* Google OAuth Button */}
          <GoogleOAuthButton />

          {/* Footer */}
          <div style={{ textAlign: 'center', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>
              Don't have an account?{' '}
              <Link to="/auth/register" style={{ fontWeight: 600, color: '#818cf8', textDecoration: 'none' }}>
                Create Account
              </Link>
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
