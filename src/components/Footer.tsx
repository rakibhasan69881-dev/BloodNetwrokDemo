import React from 'react';
import { Heart } from 'lucide-react';
import { Facebook } from './icons';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0d1527] text-gray-300 pb-24 pt-9 border-t border-slate-800/80">
      <div className="max-w-lg mx-auto px-5">
        <div className="flex items-center gap-3.5 mb-4">
          <div className="w-11 h-11 rounded-full bg-[#D90429] text-white flex items-center justify-center shrink-0 shadow-md">
            <Heart className="w-6 h-6 fill-white" />
          </div>
          <div>
            <h3 className="text-white font-extrabold text-lg leading-tight tracking-tight">
              Blood Donation Network
            </h3>
            <p className="text-xs text-[#ff5c72] font-medium mt-0.5">
              রক্তদান নেটওয়ার্ক বাংলাদেশ
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-400 mb-5 leading-relaxed">
          &quot;আপনার একটি মহৎ দান, বাঁচাতে পারে একটি প্রাণ।&quot; রক্তের প্রয়োজনে একে অপরের পাশে দাঁড়াই।
        </p>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#450a14] border border-[#8f1d2e] text-red-100 text-xs font-bold rounded-lg">
          <Facebook size={14} />
          <span>
            উদ্যোক্তা:{' '}
            <a
              href="https://www.facebook.com/share/1AVSkK6pY6/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-white transition"
            >
              ইব্রাহীম খান সালেহ
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
};

