import React, { useEffect, useState } from 'react';
import { HeartHandshake, Copy, Check, Heart, Settings, Smartphone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { DonationSettings } from '../types';
import { useAuth } from '../context/AuthContext';

export const DonatePage: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile, isAuthorizedAdmin } = useAuth();
  const [settings, setSettings] = useState<DonationSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const snap = await getDoc(doc(db, 'siteSettings', 'donation'));
        if (snap.exists()) {
          setSettings(snap.data() as DonationSettings);
        } else {
          setSettings(null);
        }
      } catch (e) {
        console.error('Error loading donation settings:', e);
        setSettings(null);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleCopyNumber = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const activeMethods = settings?.enabled ? (settings.methods || []) : [];

  return (
    <div className="max-w-lg mx-auto px-3 py-4 pb-28 space-y-4">
      <div className="card border-l-[#D90429] text-center py-6 px-5 space-y-3">
        <div className="w-16 h-16 rounded-full bg-red-50 text-[#D90429] flex items-center justify-center mx-auto border border-red-100">
          <HeartHandshake className="w-8 h-8" />
        </div>

        <h2 className="text-xl font-extrabold text-gray-900">
          {settings?.title || 'ধন্যবাদ স্বরূপ স্বেচ্ছা অনুদান'}
        </h2>

        <p className="text-xs text-gray-600 leading-relaxed">
          {settings?.description || 'আমাদের সেবা আপনার উপকারে এসে থাকলে ধন্যবাদ স্বরূপ স্বেচ্ছায় সামান্য সহযোগিতা করতে পারেন। আপনার এই অবদান প্ল্যাটফর্মটি সচল ও সবার জন্য বিনামূল্যে রাখতে সাহায্য করবে।'}
        </p>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
          <Heart className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
          <span>সম্পূর্ণ স্বেচ্ছামূলক ও অলাভজনক উদ্যোগ</span>
        </div>
      </div>

      <div className="card border-l-emerald-500 space-y-3">
        <h3 className="font-bold text-gray-900 text-sm">পেমেন্ট মাধ্যমসমূহ</h3>

        {loading ? (
          <div className="text-center py-6 text-xs text-gray-400">অনুদান তথ্য লোড হচ্ছে...</div>
        ) : activeMethods.length === 0 ? (
          <div className="p-4 rounded-xl bg-gray-50 border border-dashed border-gray-300 text-center text-xs text-gray-600 space-y-1.5">
            <p className="font-semibold text-gray-700">বর্তমানে কোনো পেমেন্ট মাধ্যম যুক্ত করা হয়নি</p>
            <p>অ্যাডমিন প্যানেল থেকে অনুদান গ্রহণের আসল তথ্য যুক্ত করা হলে তা এখানে প্রদর্শিত হবে।</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {activeMethods.map((method) => (
              <div
                key={method.id}
                className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-extrabold text-gray-900 text-sm truncate">{method.label}</span>
                    {method.accountType && (
                      <span className="px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-emerald-700 text-[10px] font-bold shrink-0">
                        {method.accountType}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyNumber(method.accountNumber, method.id)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition shrink-0 cursor-pointer"
                  >
                    {copiedId === method.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>কপি হয়েছে</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>কপি</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="text-base font-extrabold text-gray-900 tracking-wide tabular-nums break-all">
                  {method.accountNumber}
                </div>

                {method.accountName && (
                  <div className="text-xs text-gray-600">
                    অ্যাকাউন্ট নাম: <span className="font-semibold text-gray-800">{method.accountName}</span>
                  </div>
                )}

                {method.instructions && (
                  <div className="text-xs text-gray-600 bg-white/80 rounded-lg p-2 border border-emerald-100">
                    {method.instructions}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {(isAuthorizedAdmin || userProfile?.role === 'admin') && (
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="w-full py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>অ্যাডমিন প্যানেল থেকে অনুদান তথ্য পরিচালনা করুন</span>
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => navigate('/app')}
        className="w-full py-3 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
      >
        <Smartphone className="w-4 h-4 text-[#D90429]" />
        <span>অ্যাপ ইনস্টল ও আমাদের সম্পর্কে দেখুন</span>
      </button>
    </div>
  );
};
