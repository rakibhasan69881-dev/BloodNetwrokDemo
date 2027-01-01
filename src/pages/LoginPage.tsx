import React, { useState } from 'react';
import { Heart, ShieldCheck, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { signInWithGoogle, loginAsDemoAdmin, loginAsDemoUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithGoogle();
      navigate('/dashboard');
    } catch (e: any) {
      console.error('Google login error:', e);
      setError('লগইন করতে সমস্যা হয়েছে। ডেমো লগইন ব্যবহার করতে পারেন।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-3 py-6 pb-28 space-y-4">
      <div className="card border-l-[#D90429] text-center py-8 px-5">
        <div className="w-16 h-16 rounded-full bg-red-50 text-[#D90429] flex items-center justify-center mx-auto mb-4 border border-red-100">
          <Heart className="w-8 h-8 fill-[#D90429]" />
        </div>

        <h2 className="text-2xl font-extrabold text-gray-900 mb-1">রক্তদান নেটওয়ার্ক</h2>
        <p className="text-xs text-gray-500 mb-6">আপনার অ্যাকাউন্টে প্রবেশ করুন</p>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium mb-4 border border-red-200">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 font-bold text-sm shadow-xs transition flex items-center justify-center gap-3 cursor-pointer"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.18v3.15C3.15 21.32 7.23 24 12 24z"/>
              <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.18C.43 8.13 0 9.87 0 11.7s.43 3.57 1.18 5.09l4.09-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.15 2.68 1.18 6.61l4.09 3.15c.95-2.85 3.6-4.96 6.73-4.96z"/>
            </svg>
            <span>Google দিয়ে লগইন করুন</span>
          </button>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-gray-200"></div>
            <span className="flex-shrink mx-3 text-gray-400 text-xs">অথবা দ্রুত প্রবেশ</span>
            <div className="flex-grow border-t border-gray-200"></div>
          </div>

          <button
            onClick={() => { loginAsDemoAdmin(); navigate('/admin'); }}
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>অ্যাডমিন হিসেবে প্রবেশ করুন (Demo Admin)</span>
          </button>

          <button
            onClick={() => { loginAsDemoUser(); navigate('/dashboard'); }}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            <span>ডোনার হিসেবে প্রবেশ করুন (Demo Donor)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
