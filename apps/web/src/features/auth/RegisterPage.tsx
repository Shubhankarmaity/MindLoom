import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { authService } from './authService';
import { useAuthStore } from '../../stores/authStore';
import { PASSWORD_REGEX, PASSWORD_RULES } from '@mindloom/utils';
import { Navbar } from '../../components/common/Navbar';
import { GoogleOAuthButton } from './GoogleOAuthButton';

const registerSchema = z
  .object({
    firstName: z.string().trim().min(2, 'First name must be at least 2 characters'),
    lastName: z.string().trim().min(2, 'Last name must be at least 2 characters'),
    email: z.string().trim().email('Please enter a valid email address'),
    password: z.string().regex(PASSWORD_REGEX, PASSWORD_RULES),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

function getPasswordStrength(password: string) {
  let score = 0;
  if (!password) return { score: 0, label: '', color: '' };
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[@$!%*?&]/.test(password)) score++;

  if (score <= 2) return { score, label: 'Weak', color: '#ef4444' };
  if (score <= 4) return { score, label: 'Moderate', color: '#f59e0b' };
  return { score, label: 'Strong', color: '#10b981' };
}

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const loginStore = useAuthStore((state) => state.login);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const watchPassword = watch('password', '');
  const strength = getPasswordStrength(watchPassword);

  const onSubmit = async (data: RegisterFormData) => {
    setIsSubmitting(true);
    try {
      const res = await authService.register(data);
      loginStore(res.user, res.tokens.accessToken, res.tokens.refreshToken);
      toast.success('Account created! Welcome to MindLoom.');
      navigate('/patient/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.error?.message || 'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-canvas)', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', transition: 'background-color 0.25s ease, color 0.25s ease' }}>
      <Navbar />

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="card-minimal"
          style={{ width: '100%', maxWidth: '480px' }}
        >
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <span className="badge-minimal badge-indigo" style={{ marginBottom: '12px' }}>
              Create Account
            </span>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-main)', margin: '8px 0 4px 0', letterSpacing: '-0.02em' }}>
              Get Started with MindLoom
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>
              Start your private psychological assessment journey
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }} htmlFor="firstName">
                  First Name
                </label>
                <input
                  id="firstName"
                  type="text"
                  placeholder="Aria"
                  className="input-minimal"
                  style={{ borderColor: errors.firstName ? '#ef4444' : undefined }}
                  {...register('firstName')}
                />
                {errors.firstName && <p style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px' }}>{errors.firstName.message}</p>}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }} htmlFor="lastName">
                  Last Name
                </label>
                <input
                  id="lastName"
                  type="text"
                  placeholder="Sharma"
                  className="input-minimal"
                  style={{ borderColor: errors.lastName ? '#ef4444' : undefined }}
                  {...register('lastName')}
                />
                {errors.lastName && <p style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px' }}>{errors.lastName.message}</p>}
              </div>
            </div>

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
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }} htmlFor="password">
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                className="input-minimal"
                style={{ borderColor: errors.password ? '#ef4444' : undefined }}
                {...register('password')}
              />
              {watchPassword && (
                <div style={{ marginTop: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    <span>Password Strength</span>
                    <span style={{ color: strength.color, fontWeight: 600 }}>{strength.label}</span>
                  </div>
                  <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--bg-subcard)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ width: `${(strength.score / 5) * 100}%`, height: '100%', backgroundColor: strength.color, transition: 'all 0.3s ease' }} />
                  </div>
                </div>
              )}
              {errors.password && <p style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px' }}>{errors.password.message}</p>}
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)', marginBottom: '6px' }} htmlFor="confirmPassword">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                className="input-minimal"
                style={{ borderColor: errors.confirmPassword ? '#ef4444' : undefined }}
                {...register('confirmPassword')}
              />
              {errors.confirmPassword && <p style={{ fontSize: '0.75rem', color: '#f87171', marginTop: '4px' }}>{errors.confirmPassword.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary"
              style={{ width: '100%', height: '46px', marginTop: '8px', fontSize: '0.95rem' }}
            >
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          {/* Divider */}
          <div style={{ position: 'relative', textAlign: 'center', margin: '20px 0 12px 0' }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center' }}>
              <div style={{ width: '100%', borderTop: '1px solid var(--border-color)' }} />
            </div>
            <span style={{ position: 'relative', backgroundColor: 'var(--bg-card)', padding: '0 10px', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Or continue with
            </span>
          </div>

          <GoogleOAuthButton />

          {/* Footer */}
          <div style={{ textAlign: 'center', marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-color)' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>
              Already have an account?{' '}
              <Link to="/auth/login" style={{ fontWeight: 600, color: '#6366f1', textDecoration: 'none' }}>
                Sign In
              </Link>
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
