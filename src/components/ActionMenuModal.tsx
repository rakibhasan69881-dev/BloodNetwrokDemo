import React, { useEffect } from 'react';
import { X, UserPlus, FileText, MessageSquarePlus, HeartHandshake } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ActionMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ActionMenuModal: React.FC<ActionMenuModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="জরুরি সেবা ও কার্যক্রম"
    >
      <div
        className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6 shadow-2xl border-t-4 border-[#D90429]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-gray-300 mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-[#FCE8EC] text-[#D90429] flex items-center justify-center shrink-0">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 leading-tight">জরুরি সেবা ও কার্যক্রম</h3>
              <p className="text-xs text-gray-500">আপনার পছন্দসই অপশনটি বেছে নিন</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 mb-4">
          <button
            type="button"
            onClick={() => { onClose(); navigate('/register-donor'); }}
            className="w-full flex items-center gap-4 p-4 rounded-xl bg-red-50 hover:bg-red-100 text-[#D90429] border border-red-200 transition font-medium group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-[#D90429] text-white flex items-center justify-center shadow-md group-hover:scale-105 transition shrink-0">
              <UserPlus className="w-6 h-6" />
            </div>
            <div className="text-left flex-1">
              <div className="font-bold text-gray-900 text-base">রক্তদাতা হোন</div>
              <div className="text-xs text-gray-600">আপনার রক্তদানের তথ্য রেজিস্টার করুন</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => { onClose(); navigate('/request-blood'); }}
            className="w-full flex items-center gap-4 p-4 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 transition font-medium group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div className="text-left flex-1">
              <div className="font-bold text-gray-900 text-base">রক্তের আবেদন</div>
              <div className="text-xs text-gray-600">রোগীর জন্য জরুরি রক্তের আবেদন করুন</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => { onClose(); navigate('/community'); }}
            className="w-full flex items-center gap-4 p-4 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 transition font-medium group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition shrink-0">
              <MessageSquarePlus className="w-6 h-6" />
            </div>
            <div className="text-left flex-1">
              <div className="font-bold text-gray-900 text-base">মতামত দিন</div>
              <div className="text-xs text-gray-600">কমিউনিটি চ্যাট ও সহায়তা ফিডে পোস্ট করুন</div>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition text-sm cursor-pointer"
        >
          বাতিল করুন
        </button>
      </div>
    </div>
  );
};
