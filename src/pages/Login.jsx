import React, { useState } from 'react';
import { supabase } from '../supabase';
import { LogIn, Mail, Lock, ArrowLeft } from 'lucide-react';

export default function Login({ language }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);

  const t = {
    bn: { 
      login: 'লগইন', 
      signup: 'সাইন আপ', 
      email: 'ইমেইল', 
      password: 'পাসওয়ার্ড', 
      submit: 'প্রবেশ করুন', 
      noAccount: 'অ্যাকাউন্ট নেই? সাইন আপ করুন', 
      hasAccount: 'অ্যাকাউন্ট আছে? লগইন করুন', 
      error: 'ভুল ইমেইল বা পাসওয়ার্ড!', 
      success: 'সফলভাবে সাইন আপ হয়েছে! এখন লগইন করুন।',
      forgotPassword: 'পাসওয়ার্ড ভুলে গেছেন?',
      resetPassword: 'পাসওয়ার্ড রিসেট করুন',
      sendResetLink: 'রিসেট লিংক পাঠান',
      resetSent: 'পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে! 📧',
      backToLogin: 'লগইনে ফিরে যান'
    },
    en: { 
      login: 'Login', 
      signup: 'Sign Up', 
      email: 'Email', 
      password: 'Password', 
      submit: 'Sign In', 
      noAccount: "Don't have an account? Sign Up", 
      hasAccount: 'Already have an account? Login', 
      error: 'Invalid email or password!', 
      success: 'Signed up successfully! Please login now.',
      forgotPassword: 'Forgot Password?',
      resetPassword: 'Reset Password',
      sendResetLink: 'Send Reset Link',
      resetSent: 'Password reset link sent to your email! 📧',
      backToLogin: 'Back to Login'
    }
  }[language];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Forgot Password হ্যান্ডলার
    if (isForgotPassword) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) setError(error.message);
      else {
        alert(t.resetSent);
        setIsForgotPassword(false);
      }
      setLoading(false);
      return;
    }

    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else {
        alert(t.success);
        setIsSignUp(false);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(t.error);
      else window.location.reload();
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-indigo-600 mb-2">RetailFlow</h1>
          <p className="text-gray-500">
            {isForgotPassword 
              ? t.resetPassword 
              : (isSignUp ? t.signup : t.login)
            }
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.email}</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="you@example.com"
              />
            </div>
          </div>

          {/* Password (hidden during forgot password) */}
          {!isForgotPassword && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.password}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="••••••••"
                />
              </div>
            </div>
          )}

          {/* Forgot Password Link (only on login mode) */}
          {!isSignUp && !isForgotPassword && (
            <div className="flex justify-end">
              <button 
                type="button"
                onClick={() => { setIsForgotPassword(true); setError(''); }}
                className="text-sm text-indigo-600 hover:underline"
              >
                {t.forgotPassword}
              </button>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2"
          >
            <LogIn className="w-5 h-5" /> 
            {loading 
              ? 'Loading...' 
              : (isForgotPassword 
                  ? t.sendResetLink 
                  : (isSignUp ? t.signup : t.submit)
                )
            }
          </button>
        </form>

        {/* Footer links */}
        <div className="mt-4 text-center space-y-2">
          {isForgotPassword ? (
            <button 
              onClick={() => { setIsForgotPassword(false); setError(''); }} 
              className="text-sm text-indigo-600 hover:underline flex items-center justify-center gap-1 mx-auto"
            >
              <ArrowLeft className="w-4 h-4" /> {t.backToLogin}
            </button>
          ) : (
            <button 
              onClick={() => { setIsSignUp(!isSignUp); setError(''); }} 
              className="text-sm text-indigo-600 hover:underline"
            >
              {isSignUp ? t.hasAccount : t.noAccount}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}