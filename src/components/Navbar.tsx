import React from 'react';
import { ArrowLeft, Home, ShieldCheck } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PAGE_TITLES: Record<string, string> = {
  '/donors': 'রক্তদাতা খুঁজুন',
  '/register-donor': 'রক্তদাতা নিবন্ধন',
  '/blood-requests': 'রক্তের আবেদনসমূহ',
  '/request-blood': 'জরুরি রক্তের আবেদন',
  '/community': 'মতামত ও সহায়তা চ্যাট',
  '/login': 'লগইন',
  '/dashboard': 'আমার ড্যাশবোর্ড',
  '/admin': 'অ্যাডমিন প্যানেল',
  '/app': 'অ্যাপ ও আমাদের সম্পর্কে',
  '/donate': 'স্বেচ্ছা অনুদান',
  '/privacy-policy': 'গোপনীয়তা নীতি',
  '/terms': 'ব্যবহারের শর্তাবলী',
  '/community-guidelines': 'কমিউনিটি নির্দেশিকা',
  '/about': 'আমাদের সম্পর্কে',
  '/contact': 'যোগাযোগ করুন',
};

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { userProfile, isAuthorizedAdmin } = useAuth();

  if (pathname === '/') return null;

  const title = PAGE_TITLES[pathname] || 'রক্তদান নেটওয়ার্ক';

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-200/90 shadow-[0_1px_8px_rgba(15,23,42,0.06)]">
      <div className="max-w-lg mx-auto px-3 h-14 flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleBack}
          aria-label="পিছনে যান"
          className="w-9 h-9 rounded-full bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-[#D90429] flex items-center justify-center transition shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-base font-extrabold text-gray-900 truncate flex-1 leading-tight">
          {title}
        </h1>

        <div className="flex items-center gap-1.5 shrink-0">
          {(isAuthorizedAdmin || userProfile?.role === 'admin') && pathname !== '/admin' && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 text-xs font-bold transition cursor-pointer"
              title="অ্যাডমিন প্যানেল"
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden sm:inline">অ্যাডমিন</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="হোমে যান"
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-[#D90429] flex items-center justify-center transition cursor-pointer"
            title="হোম"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

