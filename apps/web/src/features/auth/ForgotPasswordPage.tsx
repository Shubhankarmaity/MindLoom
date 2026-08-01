import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { authService } from './authService';

const forgotSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

type ForgotFormData = z.infer<typeof forgotSchema>;

export const ForgotPasswordPage: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotFormData) => {
    setIsSubmitting(true);
    try {
      await authService.forgotPassword(data);
      setSubmitted(true);
    } catch {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-white to-accent-50 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-surface-100 p-8 animate-fade-in">
        <div className="text-center mb-6">
          <Link to="/" className="inline-block mb-3">
            <h1 className="text-3xl font-display font-bold text-gradient">PsychoAI</h1>
          </Link>
          <h2 className="text-2xl font-semibold text-surface-800">Reset Password</h2>
          <p className="text-sm text-surface-500 mt-1">
            Enter your email and we'll send you instructions to reset your password.
          </p>
        </div>

        {submitted ? (
          <div className="bg-primary-50 text-primary-800 p-4 rounded-xl text-center space-y-3">
            <p className="text-sm font-medium">
              If an account exists with that email, we've sent password reset instructions.
            </p>

            <Link to="/auth/login" className="btn-primary w-full inline-block text-center py-2.5">
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label" htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                className={errors.email ? 'input-error' : 'input'}
                {...register('email')}
              />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-3.5"
            >
              {isSubmitting ? 'Sending Link...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <div className="text-center mt-6">
          <Link to="/auth/login" className="text-sm text-surface-500 hover:text-primary-600">
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
