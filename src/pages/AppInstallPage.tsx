import React, { useEffect, useState } from 'react';
import {
  Smartphone,
  Download,
  CheckCircle,
  HeartHandshake,
  Copy,
  Check,
  Info,
  Target,
  Eye,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  Settings,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { DonationSettings } from '../types';
import { useAuth } from '../context/AuthContext';
import { Facebook } from '../components/icons';

export const AppInstallPage: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile, isAuthorizedAdmin } = useAuth();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showManualTip, setShowManualTip] = useState(false);

  const [settings, setSettings] = useState<DonationSettings | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowManualTip(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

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
        setLoadingSettings(false);
      }
    };
    fetchSettings();
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      setShowManualTip(true);
    }
  };

  const handleCopyNumber = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const activeMethods = settings?.enabled ? (settings.methods || []) : [];
  const hasContactInfo = Boolean(
    settings?.contactPhone || settings?.contactEmail || settings?.contactAddress
  );

  return (
    <div className="max-w-lg mx-auto px-3 py-4 pb-28 space-y-4">
      {/* PWA Install Card */}
      <div className="card border-l-[#D90429] text-center py-7 px-5">
        <div className="w-16 h-16 rounded-full bg-red-50 text-[#D90429] flex items-center justify-center mx-auto mb-4 border border-red-100">
          <Smartphone className="w-8 h-8" />
        </div>

        <h2 className="text-xl font-extrabold text-gray-900 mb-1.5">Blood Donation Network অ্যাপ</h2>
        <p className="text-xs text-gray-500 mb-5 leading-relaxed">
          অ্যান্ড্রয়েড বা আইফোনে খুব সহজেই আমাদের অ্যাপটি ইনস্টল করুন এবং যেকোনো সময় দ্রুত রক্তদাতা খুঁজুন।
        </p>

        {isInstalled ? (
          <div className="flex items-center justify-center gap-2 text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 py-3 rounded-xl text-sm">
            <CheckCircle className="w-5 h-5" />
            <span>অ্যাপটি ইতিমধ্যে ইনস্টল করা আছে!</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleInstallClick}
            className="w-full py-3 rounded-xl bg-[#D90429] text-white font-bold text-sm hover:bg-[#b00522] transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-5 h-5" />
            <span>অ্যাপ ইনস্টল করুন (Install App)</span>
          </button>
        )}

        {showManualTip && (
          <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium text-left">
            আপনার ব্রাউজার মেনু (⋮) অথবা শেয়ার আইকন থেকে <b>&quot;Add to Home screen&quot;</b> বা <b>&quot;Install app&quot;</b> সিলেক্ট করুন।
          </div>
        )}
      </div>

      {/* Instructions Card */}
      <div className="card border-l-blue-500 space-y-3">
        <h3 className="font-bold text-gray-900 text-sm">ইনস্টলেশন নির্দেশিকা (Android / iPhone)</h3>

        <div className="flex items-start gap-3 text-xs text-gray-600 leading-relaxed">
          <div className="w-5 h-5 rounded-full bg-red-100 text-[#D90429] font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">1</div>
          <div>Google Chrome বা Safari ব্রাউজারে এই ওয়েবসাইটটি ওপেন করুন।</div>
        </div>

        <div className="flex items-start gap-3 text-xs text-gray-600 leading-relaxed">
          <div className="w-5 h-5 rounded-full bg-red-100 text-[#D90429] font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">2</div>
          <div>ব্রাউজারের ওপরের ডানকোণায় তিন বিন্দু মেনু (⋮) অথবা শেয়ার আইকনে ক্লিক করুন।</div>
        </div>

        <div className="flex items-start gap-3 text-xs text-gray-600 leading-relaxed">
          <div className="w-5 h-5 rounded-full bg-red-100 text-[#D90429] font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">3</div>
          <div><span className="font-bold text-gray-800">&quot;Add to Home screen&quot;</span> বা <span className="font-bold text-gray-800">&quot;Install app&quot;</span> অপশনটি বেছে নিন।</div>
        </div>
      </div>

      {/* Voluntary Donation Section */}
      <div className="card border-l-emerald-500 space-y-4">
        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-gray-900 text-base leading-tight">
                {settings?.title || 'স্বেচ্ছা অনুদান ও সহযোগিতা'}
              </h3>
              <p className="text-[11px] text-gray-500">প্ল্যাটফর্মের সচল কার্যক্রম ও মানবিক সেবায় সহায়তা করুন</p>
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-600 leading-relaxed">
          {settings?.description || 'রক্তদান নেটওয়ার্ক সম্পূর্ণ স্বেচ্ছাসেবী ও অলাভজনক একটি উদ্যোগ। প্ল্যাটফর্মটির সার্ভার, রক্ষণাবেক্ষণ ও মানবিক কার্যক্রম চালিয়ে নিতে আপনি স্বেচ্ছায় সহযোগিতা করতে পারেন।'}
        </p>

        {loadingSettings ? (
          <div className="text-center py-5 text-xs text-gray-400">অনুদান তথ্য লোড হচ্ছে...</div>
        ) : activeMethods.length === 0 ? (
          <div className="p-4 rounded-xl bg-gray-50 border border-dashed border-gray-300 text-center text-xs text-gray-600 space-y-1.5">
            <p className="font-semibold text-gray-700">বর্তমানে কোনো পেমেন্ট মাধ্যম যুক্ত করা হয়নি</p>
            <p>অ্যাডমিন প্যানেল থেকে অনুদান গ্রহণের তথ্য যুক্ত করা হলে তা এখানে প্রদর্শিত হবে।</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {activeMethods.map((method) => (
              <div
                key={method.id}
                className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 space-y-2"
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

      {/* About Us Section */}
      <div className="card border-l-amber-500 space-y-4">
        <div className="flex items-center gap-2.5 pb-2.5 border-b border-gray-100">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-gray-900 text-base leading-tight">আমাদের সম্পর্কে</h3>
            <p className="text-[11px] text-gray-500">Blood Donation Network বাংলাদেশ</p>
          </div>
        </div>

        <p className="text-xs text-gray-700 leading-relaxed">
          রক্তদান নেটওয়ার্ক (Blood Donation Network) হলো জরুরি মুহূর্তে দ্রুত ও নিরাপদে রক্তদাতা খুঁজে পাওয়ার জন্য তৈরি একটি সম্পূর্ণ মানবিক ও অলাভজনক অনলাইন প্ল্যাটফর্ম।
        </p>

        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-[#f8fafc] border border-gray-200/70">
            <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5 mb-1">
              <Target className="w-4 h-4 text-[#D90429]" />
              <span>আমাদের লক্ষ্য (Mission)</span>
            </h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              জরুরি রক্তের প্রয়োজনে রোগী ও রক্তদাতার মধ্যে দ্রুত, নির্ভরযোগ্য এবং বিনামূল্যে যোগাযোগ স্থাপন করা যাতে কোনো প্রাণ রক্তের অভাবে ঝুঁকিতে না পড়ে।
            </p>
          </div>

          <div className="p-3 rounded-xl bg-[#f8fafc] border border-gray-200/70">
            <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5 mb-1">
              <Eye className="w-4 h-4 text-blue-600" />
              <span>আমাদের ভিশন (Vision)</span>
            </h4>
            <p className="text-xs text-gray-600 leading-relaxed">
              বাংলাদেশের প্রতিটি জেলা, উপজেলা ও গ্রামে স্বেচ্ছায় রক্তদাতাদের একটি শক্তিশালী ও সচেতন কমিউনিটি গড়ে তোলা।
            </p>
          </div>

          <div className="p-3 rounded-xl bg-red-50/60 border border-red-100">
            <h4 className="font-bold text-gray-900 text-xs flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-4 h-4 text-[#D90429]" />
              <span>প্ল্যাটফর্ম পরিচিতি</span>
            </h4>
            <p className="text-xs text-gray-700 leading-relaxed">
              রক্তদাতা নিবন্ধন, এলাকা ভিত্তিক সার্চ, জরুরি রক্তের আবেদন ফিড এবং লাইভ কমিউনিটি সহায়তা চ্যাটের মাধ্যমে সেবাটি পরিচালিত হয়।
            </p>
            <p className="text-xs font-bold text-[#D90429] mt-1.5 inline-flex items-center gap-1.5">
              <Facebook size={13} />
              <span>
                উদ্যোক্তা:{' '}
                <a
                  href="https://www.facebook.com/share/1AVSkK6pY6/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:opacity-80"
                >
                  ইব্রাহীম খান সালেহ
                </a>
              </span>
            </p>
          </div>
        </div>

        {/* Contact Details */}
        <div className="pt-2 border-t border-gray-100 space-y-2">
          <h4 className="font-bold text-gray-900 text-xs">যোগাযোগের তথ্য</h4>
          {hasContactInfo ? (
            <div className="space-y-2 text-xs text-gray-700">
              {settings?.contactPhone && (
                <a
                  href={`tel:${settings.contactPhone}`}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-200/70 hover:bg-red-50 hover:border-red-200 transition"
                >
                  <Phone className="w-4 h-4 text-[#D90429] shrink-0" />
                  <span className="font-semibold">{settings.contactPhone}</span>
                </a>
              )}
              {settings?.contactEmail && (
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-200/70 hover:bg-red-50 hover:border-red-200 transition"
                >
                  <Mail className="w-4 h-4 text-[#D90429] shrink-0" />
                  <span className="font-semibold break-all">{settings.contactEmail}</span>
                </a>
              )}
              {settings?.contactAddress && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-gray-50 border border-gray-200/70">
                  <MapPin className="w-4 h-4 text-[#D90429] shrink-0" />
                  <span>{settings.contactAddress}</span>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-gray-500">
              যোগাযোগের তথ্য শীঘ্রই অ্যাডমিন প্যানেল থেকে যুক্ত করা হবে।
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
