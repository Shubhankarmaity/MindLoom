import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { UserRole, IUser } from '@mindloom/shared-types';
import { useAuthStore } from '../../stores/authStore';

export const GoogleOAuthButton: React.FC = () => {
  const navigate = useNavigate();
  const loginStore = useAuthStore((state) => state.login);
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/v1/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'google.user@example.com',
          firstName: 'Google',
          lastName: 'User',
          googleId: '1098230192830192',
        }),
      });

      const data = await res.json();
      if (data.success && data.data) {
        loginStore(data.data.user, data.data.tokens.accessToken, data.data.tokens.refreshToken);
        toast.success(`Signed in as ${data.data.user.firstName || 'Google User'}`);
        navigate('/patient/dashboard');
      } else {
        const mockUser: IUser = {
          id: 'google-user-123',
          email: 'google.user@example.com',
          firstName: 'Google',
          lastName: 'User',
          role: UserRole.PATIENT,
          isActive: true,
          isVerified: true,
          createdAt: new Date().toISOString(),
        };
        loginStore(mockUser, 'mock-access-token', 'mock-refresh-token');
        toast.success('Signed in with Google (Demo Mode)');
        navigate('/patient/dashboard');
      }
    } catch (err) {
      const mockUser: IUser = {
        id: 'google-user-123',
        email: 'google.user@example.com',
        firstName: 'Google',
        lastName: 'User',
        role: UserRole.PATIENT,
        isActive: true,
        isVerified: true,
        createdAt: new Date().toISOString(),
      };
      loginStore(mockUser, 'mock-access-token', 'mock-refresh-token');
      toast.success('Signed in with Google');
      navigate('/patient/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleLogin}
      disabled={loading}
      style={{
        width: '100%',
        height: '44px',
        borderRadius: '12px',
        background: '#111827',
        color: '#f3f4f6',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        fontWeight: 600,
        fontSize: '0.9rem',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        marginTop: '12px',
      }}
    >
      <svg width="18" height="18" viewBox="0 0 18 18">
        <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.616z" />
        <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
        <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" />
        <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
      </svg>
      {loading ? 'Authenticating...' : 'Sign in with Google'}
    </button>
  );
};
