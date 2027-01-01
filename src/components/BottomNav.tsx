import React, { useState } from 'react';
import { House, CommentDots, UserShield, Plus } from './icons';
import { HeartHandshake } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ActionMenuModal } from './ActionMenuModal';
import { useAuth } from '../context/AuthContext';

export const BottomNav: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { currentUser } = useAuth();

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <nav
        aria-label="প্রধান নেভিগেশন"
        className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200/90 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] max-w-lg mx-auto pb-[env(safe-area-inset-bottom)] overflow-visible"
      >
        <div className="grid grid-cols-5 h-[72px] px-1 relative overflow-visible">
          {/* Home */}
          <button
            type="button"
            onClick={() => navigate('/')}
            className={`flex flex-col items-center justify-end pb-2.5 gap-1.5 h-full transition cursor-pointer ${
              isActive('/') ? 'text-[#D90429]' : 'text-slate-500 hover:text-gray-900'
            }`}
          >
            <span className="flex items-center justify-center h-6"><House size={21} /></span>
            <span className="text-[11px] leading-none font-bold">হোম</span>
          </button>

          {/* Community */}
          <button
            type="button"
            onClick={() => navigate('/community')}
            className={`flex flex-col items-center justify-end pb-2.5 gap-1.5 h-full transition cursor-pointer ${
              isActive('/community') ? 'text-[#D90429]' : 'text-slate-500 hover:text-gray-900'
            }`}
          >
            <span className="flex items-center justify-center h-6"><CommentDots size={21} /></span>
            <span className="text-[11px] leading-none font-bold">মতামত</span>
          </button>

          {/* Central Floating Plus Button */}
          <div className="relative h-full flex flex-col items-center justify-end pb-2.5">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              aria-label="যোগ করুন"
              aria-expanded={isModalOpen}
              className="absolute -top-6 left-1/2 -translate-x-1/2 w-14 h-14 rounded-full bg-[#D90429] hover:bg-[#b00522] text-white flex items-center justify-center shadow-[0_6px_18px_rgba(217,4,41,0.45)] hover:scale-105 active:scale-95 transition focus:outline-hidden ring-4 ring-white cursor-pointer z-10"
              title="যোগ করুন"
            >
              <Plus size={24} />
            </button>
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="text-[11px] leading-none font-bold text-[#D90429] cursor-pointer whitespace-nowrap"
            >
              যোগ করুন
            </button>
          </div>

          {/* Donation */}
          <button
            type="button"
            onClick={() => navigate('/donate')}
            className={`flex flex-col items-center justify-end pb-2.5 gap-1.5 h-full transition cursor-pointer ${
              isActive('/donate') ? 'text-[#D90429]' : 'text-slate-500 hover:text-gray-900'
            }`}
          >
            <span className="flex items-center justify-center h-6"><HeartHandshake className="w-[22px] h-[22px]" /></span>
            <span className="text-[11px] leading-none font-bold whitespace-nowrap">অনুদান</span>
          </button>

          {/* Login / Profile */}
          <button
            type="button"
            onClick={() => navigate(currentUser ? '/dashboard' : '/login')}
            className={`flex flex-col items-center justify-end pb-2.5 gap-1.5 h-full transition cursor-pointer ${
              isActive('/login') || isActive('/dashboard') || isActive('/admin')
                ? 'text-[#D90429]'
                : 'text-slate-500 hover:text-gray-900'
            }`}
          >
            <span className="flex items-center justify-center h-6"><UserShield size={21} /></span>
            <span className="text-[11px] leading-none font-bold whitespace-nowrap">{currentUser ? 'প্রোফাইল' : 'লগইন'}</span>
          </button>
        </div>
      </nav>

      <ActionMenuModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
};
