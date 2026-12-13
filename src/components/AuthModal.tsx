import React, { useState, useEffect, useRef } from 'react';
import { UserAccount } from '../types';
import {
  X,
  Mail,
  Lock,
  User,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Timer,
  RefreshCw,
  ArrowLeft,
  Key,
  Camera,
  Upload,
  Copy,
  Check,
  Send,
} from 'lucide-react';
import { googleSignIn, getAccessToken, sendEmailViaGmailApi } from '../services/firebaseAuth';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'signup';
  onClose: () => void;
  onSuccess: (user: UserAccount) => void;
  titlePrompt?: string;
}

type AuthMode = 'login' | 'signup' | 'forgot_password' | 'verify_otp' | 'new_password';

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  onClose,
  onSuccess,
  titlePrompt,
}) => {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [profilePicError, setProfilePicError] = useState<string | null>(null);
  
  // OTP Verification States
  const [otpCode, setOtpCode] = useState('');
  const [otpPurpose, setOtpPurpose] = useState<'signup' | 'login_verify' | 'password_reset'>('signup');
  const [resetToken, setResetToken] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isGmailSending, setIsGmailSending] = useState(false);
  const otpInputRef = useRef<HTMLInputElement>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Reset modal when opened/closed
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError(null);
      setSuccessMsg(null);
      setOtpCode('');
      const existingDp = localStorage.getItem('animefinder_user_dp');
      setProfilePicture(existingDp || null);
      setProfilePicError(null);
    }
  }, [isOpen, initialMode]);

  // Auto-focus OTP input when switching to verify_otp
  useEffect(() => {
    if (mode === 'verify_otp') {
      const timer = setTimeout(() => {
        otpInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [mode]);

  // Handle countdown cooldown
  useEffect(() => {
    if (cooldown > 0) {
      const timerId = setInterval(() => {
        setCooldown((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timerId);
    }
  }, [cooldown]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProfilePicError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setProfilePicError('Please upload a valid JPEG, PNG, or WEBP image.');
      return;
    }

    // Validate size (< 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setProfilePicError('Image size must be less than 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setProfilePicture(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleModeSwitch = (newMode: AuthMode) => {
    setMode(newMode);
    setError(null);
    setSuccessMsg(null);
    setOtpCode('');
    setProfilePicError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (mode === 'signup') {
      if (!name.trim()) {
        setError('Please enter your full name');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
    }

    setLoading(true);

    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload =
        mode === 'signup'
          ? { name: name.trim(), email: email.trim(), password, profilePicture }
          : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 403 && data.needsVerification) {
          setError(data.error);
          setMode('verify_otp');
          setOtpPurpose(data.purpose || 'login_verify');
          setCooldown(0);
          setOtpCode('');
          return;
        }
        throw new Error(data.error || 'Authentication failed');
      }

      if (mode === 'signup' && data.status === 'OTP_SENT') {
        setSuccessMsg(`Account registered! Click 'Get Code on Gmail' below to receive your 6-digit verification code.`);
        setMode('verify_otp');
        setOtpPurpose('signup');
        setOtpCode('');
        setCooldown(0);
      } else {
        const userObj: UserAccount = { ...data.user };
        if (profilePicture) {
          userObj.profilePicture = profilePicture;
          localStorage.setItem('animefinder_user_dp', profilePicture);
        } else if (userObj.profilePicture) {
          localStorage.setItem('animefinder_user_dp', userObj.profilePicture);
        }
        setSuccessMsg('Logged in successfully!');
        setTimeout(() => {
          onSuccess(userObj);
          onClose();
        }, 400);
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setSuccessMsg(null);
    setIsGoogleLoading(true);

    try {
      const googleRes = await googleSignIn();
      if (!googleRes) return;
      const { user: gUser, accessToken } = googleRes;

      const res = await fetch('/api/auth/google-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: gUser.displayName || gUser.email?.split('@')[0] || 'Anime Fan',
          email: gUser.email,
          profilePicture: gUser.photoURL || profilePicture,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to authenticate with Google');
      }

      setSuccessMsg(`Welcome, ${data.user.name}!`);
      setTimeout(() => {
        onSuccess(data.user);
        onClose();
      }, 400);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Google sign-in was cancelled or failed.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSendCodeToGmail = async () => {
    setError(null);
    setSuccessMsg(null);

    const targetEmail = email.trim();
    if (!targetEmail) {
      setError('Please enter your Gmail address first.');
      return;
    }

    setIsGmailSending(true);

    try {
      let token = await getAccessToken();
      if (!token) {
        const googleRes = await googleSignIn();
        if (googleRes) {
          token = googleRes.accessToken;
        }
      }

      if (!token) {
        throw new Error('Please grant Google authorization to send via Gmail.');
      }

      const res = await fetch('/api/auth/send-gmail-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: targetEmail, purpose: otpPurpose }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to send code via Gmail API.');
      }

      setCooldown(60);
      setSuccessMsg(`✓ 6-Digit code has been sent directly to your Gmail (${targetEmail})! Please check your Gmail inbox and enter the code below.`);
      setTimeout(() => {
        otpInputRef.current?.focus();
      }, 150);
    } catch (err: any) {
      console.error('Gmail send error:', err);
      setError(err.message || 'Could not send code via Gmail. Please try again.');
    } finally {
      setIsGmailSending(false);
    }
  };

  const handleDemoLogin = () => {
    const activePic = profilePicture || localStorage.getItem('animefinder_user_dp') || null;
    const demoUser: UserAccount = {
      id: 'demo_' + Date.now(),
      name: name.trim() || 'Demo Visitor',
      email: 'demo@animefinder.live',
      createdAt: new Date().toISOString(),
      favorites: [],
      savedQuestionsCount: 0,
      isVerified: true,
      profilePicture: activePic,
    };
    localStorage.setItem('animefinder_is_demo', 'true');
    localStorage.setItem('animefinder_demo_messages_used', '0');
    if (activePic) {
      localStorage.setItem('animefinder_user_dp', activePic);
    }
    setSuccessMsg('Logged in with Demo Mode (2 Free Messages)!');
    setTimeout(() => {
      onSuccess(demoUser);
      onClose();
    }, 400);
  };

  const handleForgotPasswordRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to request password reset');
      }
      setSuccessMsg('Password reset initiated! Click "Get Code on Gmail" below to receive your 6-digit code.');
      setMode('verify_otp');
      setOtpPurpose('password_reset');
      setOtpCode('');
      setCooldown(0);
    } catch (err: any) {
      setError(err.message || 'No account found with this email.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = otpCode.trim();
    if (cleanCode.length !== 6 || !/^\d+$/.test(cleanCode)) {
      setError('Please enter a valid 6-digit verification code.');
      return;
    }

    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (otpPurpose === 'password_reset') {
        const res = await fetch('/api/auth/verify-reset-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim(), code: cleanCode }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Invalid code');
        setResetToken(data.resetToken);
        setMode('new_password');
        setSuccessMsg('Code verified! Enter your new password.');
      } else {
        const res = await fetch('/api/auth/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim(), code: cleanCode, purpose: otpPurpose }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Verification failed');
        setSuccessMsg('Email verified successfully! Logging you in...');
        setTimeout(() => {
          onSuccess(data.user);
          onClose();
        }, 500);
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          resetToken,
          newPassword: password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Password reset failed');
      }
      setSuccessMsg('Your password has been updated successfully! Please log in.');
      setTimeout(() => {
        setMode('login');
        setPassword('');
        setConfirmPassword('');
        setError(null);
        setSuccessMsg(null);
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to set password.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (cooldown > 0) return;
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const endpoint = otpPurpose === 'password_reset' ? '/api/auth/forgot-password' : '/api/auth/resend-otp';
      const payload =
        otpPurpose === 'password_reset'
          ? { email: email.trim() }
          : { email: email.trim(), purpose: otpPurpose };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to resend code');
      }

      const msg = 'A new 6-digit verification code has been dispatched to your email.';
      setSuccessMsg(msg);
      setCooldown(60);
      setOtpCode('');
    } catch (err: any) {
      setError(err.message || 'Failed to dispatch code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-zinc-950 border border-zinc-800/80 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Top Accent Gradient Line */}
        <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 animate-pulse flex-shrink-0" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-white rounded-lg bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-800/50 transition-colors z-10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 sm:p-7 overflow-y-auto flex-1">
          {/* Header */}
          <div className="text-center mb-5">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-3 text-indigo-400">
              {mode === 'verify_otp' ? (
                <ShieldCheck className="w-6 h-6 animate-pulse" />
              ) : mode === 'forgot_password' ? (
                <Key className="w-6 h-6" />
              ) : mode === 'new_password' ? (
                <KeyRound className="w-6 h-6" />
              ) : (
                <Sparkles className="w-6 h-6" />
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {mode === 'login' && 'Welcome Back to AnimeFinder'}
              {mode === 'signup' && 'Create Your Free Account'}
              {mode === 'forgot_password' && 'Reset Password'}
              {mode === 'verify_otp' && 'Verify Your Email'}
              {mode === 'new_password' && 'Set New Password'}
            </h2>
            <p className="text-xs text-zinc-400 mt-1 px-2">
              {mode === 'login' && (titlePrompt || 'Sign in to ask unlimited anime questions and access saved history.')}
              {mode === 'signup' && (titlePrompt || 'Unlock verified anime searches, comparisons & profile picture chats.')}
              {mode === 'forgot_password' && 'Enter your email address to request a 6-digit password verification code.'}
              {mode === 'verify_otp' && 'Enter the verification code sent to your email.'}
              {mode === 'new_password' && 'Set a strong, secure new password for your account.'}
            </p>
          </div>

          {/* Mode Switcher Tabs (Only Login & Signup) */}
          {(mode === 'login' || mode === 'signup') && (
            <div className="flex bg-zinc-900/60 p-1 rounded-xl border border-zinc-800/60 mb-5">
              <button
                type="button"
                onClick={() => handleModeSwitch('login')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  mode === 'login'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('signup')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                  mode === 'signup'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {/* Alerts */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-400" />
              <span className="flex-1 text-left leading-relaxed">{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
              <span className="flex-1 text-left leading-relaxed">{successMsg}</span>
            </div>
          )}

          {/* 1. Login / Signup Forms */}
          {(mode === 'login' || mode === 'signup') && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Google Sign-In Button */}
              <button
                type="button"
                id="google-signin-btn"
                disabled={isGoogleLoading || loading}
                onClick={handleGoogleSignIn}
                className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl bg-white hover:bg-zinc-100 text-zinc-900 font-bold text-xs transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50"
              >
                {isGoogleLoading ? (
                  <div className="w-4 h-4 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <svg className="w-4 h-4" viewBox="0 0 48 48">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                    </svg>
                    <span>Sign in with Google (Instant Access)</span>
                  </>
                )}
              </button>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-zinc-800"></div>
                <span className="flex-shrink mx-4 text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Or with email</span>
                <div className="flex-grow border-t border-zinc-800"></div>
              </div>

              {mode === 'signup' && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="signup-name-input"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Eren Yeager"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}

              {/* Profile Picture Upload for Chat DP (Both Login & Signup) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-300">
                    Your Profile Picture / DP <span className="text-zinc-500 font-normal">(Shows next to your messages)</span>
                  </label>
                  {profilePicture && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfilePicture(null);
                        localStorage.removeItem('animefinder_user_dp');
                      }}
                      className="text-[10px] text-rose-400 hover:text-rose-300 hover:underline cursor-pointer font-semibold"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors">
                  <div className="w-12 h-12 rounded-2xl bg-zinc-800 border-2 border-indigo-500/40 overflow-hidden flex items-center justify-center flex-shrink-0 shadow-md">
                    {profilePicture ? (
                      <img src={profilePicture} alt="Profile Preview" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-zinc-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold cursor-pointer transition-colors shadow-sm">
                      <Upload className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{profilePicture ? 'Change Image / DP' : 'Upload Image / DP'}</span>
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="hidden" />
                    </label>
                    <p className="text-[10px] text-zinc-400 mt-1">JPEG, PNG or WEBP (Max 2MB). Shown next to your chat messages!</p>
                  </div>
                </div>
                {profilePicError && <p className="text-[11px] text-rose-400 mt-1">{profilePicError}</p>}
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => handleModeSwitch('forgot_password')}
                      className="text-[10px] text-indigo-400 hover:underline cursor-pointer font-bold uppercase"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-password-input"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {mode === 'signup' && (
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="signup-confirm-password-input"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}

              <button
                id="auth-submit-btn"
                type="submit"
                disabled={loading}
                className="w-full py-2.5 mt-1 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{mode === 'login' ? 'Log In to AnimeFinder' : 'Create Account'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-zinc-800"></div>
                <span className="flex-shrink mx-4 text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Or</span>
                <div className="flex-grow border-t border-zinc-800"></div>
              </div>

              <button
                id="demo-login-btn"
                type="button"
                onClick={handleDemoLogin}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg shadow-cyan-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Sparkles className="w-4 h-4 text-emerald-300 animate-pulse" />
                <span>Try Demo Mode (2 Free Messages)</span>
              </button>
            </form>
          )}

          {/* 2. Forgot Password Request Form */}
          {mode === 'forgot_password' && (
            <form onSubmit={handleForgotPasswordRequest} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <span>Send Reset Code</span>}
              </button>

              <button
                type="button"
                onClick={() => handleModeSwitch('login')}
                className="w-full text-center text-xs text-zinc-400 hover:text-white pt-2 flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Log In</span>
              </button>
            </form>
          )}

          {/* 3. Verify OTP Form */}
          {mode === 'verify_otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {/* Target Gmail & Get Code Card */}
              <div className="p-4 rounded-2xl bg-zinc-900/90 border border-zinc-800 space-y-3 shadow-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Target Gmail</span>
                      <p className="text-xs font-semibold text-white truncate max-w-[210px]">{email || 'Not specified'}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleModeSwitch(otpPurpose === 'password_reset' ? 'forgot_password' : 'signup')}
                    className="text-[11px] text-zinc-400 hover:text-indigo-400 underline cursor-pointer"
                  >
                    Change
                  </button>
                </div>

                {/* The "Get Code" Button */}
                <button
                  type="button"
                  id="get-code-btn"
                  disabled={isGmailSending || cooldown > 0}
                  onClick={handleSendCodeToGmail}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-500 hover:to-rose-500 disabled:from-zinc-800 disabled:to-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed text-white font-bold text-xs shadow-lg shadow-red-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                >
                  {isGmailSending ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Mail className="w-4 h-4" />
                      <span>{cooldown > 0 ? `Resend Code in ${cooldown}s` : 'Get Code on Gmail'}</span>
                    </>
                  )}
                </button>
                <p className="text-[11px] text-zinc-400 text-center leading-relaxed">
                  Click <strong>Get Code on Gmail</strong> to dispatch your 6-digit code directly to <strong>{email}</strong>.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Enter 6-Digit Code
                  </label>
                  <span className="text-[10px] text-zinc-500 font-mono">
                    {otpCode.length}/6 digits
                  </span>
                </div>

                {/* 6 Visual Interactive Digit Boxes */}
                <div
                  className="grid grid-cols-6 gap-2 mb-2 cursor-pointer"
                  onClick={() => otpInputRef.current?.focus()}
                >
                  {[0, 1, 2, 3, 4, 5].map((index) => {
                    const char = otpCode[index] || '';
                    const isCurrent = otpCode.length === index;
                    const isFilled = Boolean(char);
                    return (
                      <div
                        key={index}
                        className={`h-12 rounded-xl border-2 flex items-center justify-center text-lg font-mono font-bold transition-all select-none ${
                          isCurrent
                            ? 'border-indigo-500 bg-indigo-950/60 text-white ring-2 ring-indigo-500/40 scale-105'
                            : isFilled
                            ? 'border-indigo-500/60 bg-zinc-900 text-cyan-300'
                            : 'border-zinc-800 bg-zinc-900/60 text-zinc-600'
                        }`}
                      >
                        {char ? (
                          char
                        ) : isCurrent ? (
                          <span className="w-1.5 h-5 bg-indigo-400 rounded-full animate-pulse" />
                        ) : (
                          <span className="text-zinc-600 font-normal">•</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Clean accessible input for keyboard/mobile typing */}
                <div className="relative">
                  <input
                    ref={otpInputRef}
                    id="otp-input-field"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoComplete="one-time-code"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => {
                      const onlyDigits = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setOtpCode(onlyDigits);
                    }}
                    placeholder="Type or paste 6 digits here..."
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 px-3 text-center text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                id="otp-verify-submit-btn"
                disabled={loading || otpCode.length !== 6}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Verify &amp; Continue</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  disabled={cooldown > 0 || isGmailSending}
                  onClick={handleSendCodeToGmail}
                  className="text-indigo-400 hover:underline disabled:opacity-50 cursor-pointer flex items-center gap-1 font-semibold"
                >
                  <RefreshCw className={`w-3 h-3 ${isGmailSending ? 'animate-spin' : ''}`} />
                  <span>{cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend Code'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleModeSwitch('login')}
                  className="text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* 4. Set New Password Form */}
          {mode === 'new_password' && (
            <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 px-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 px-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <span>Update Password</span>}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
