import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { DonationSettings } from '../types';
import { Facebook } from '../components/icons';

export const StaticPages: React.FC = () => {
  const [settings, setSettings] = useState<DonationSettings | null>(null);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const snap = await getDoc(doc(db, 'siteSettings', 'donation'));
        if (snap.exists()) {
          setSettings(snap.data() as DonationSettings);
        }
      } catch (e) {
        console.error('Error loading contact settings:', e);
      }
    };
    loadSettings();
  }, []);

  const hasContact = Boolean(
    settings?.contactPhone || settings?.contactEmail || settings?.contactAddress
  );

  return (
    <div className="max-w-lg mx-auto px-3 py-5 pb-28 space-y-4">
      <div className="card border-l-[#D90429] space-y-5 text-gray-700 text-sm leading-relaxed">
        <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
          <div className="w-10 h-10 rounded-full bg-red-50 text-[#D90429] flex items-center justify-center shrink-0">
            <Heart className="w-5 h-5 fill-[#D90429]" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Blood Donation Network</h3>
            <p className="text-xs text-gray-500 inline-flex items-center gap-1.5 mt-0.5">
              <Facebook size={12} />
              <span>
                উদ্যোক্তা:{' '}
                <a
                  href="https://www.facebook.com/share/1AVSkK6pY6/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#D90429] hover:opacity-80 font-semibold"
                >
                  ইব্রাহীম খান সালেহ
                </a>
              </span>
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <p>
            রক্তদান নেটওয়ার্ক (Blood Donation Network) হলো বাংলাদেশের মানুষের জরুরি রক্তের চাহিদা মেটাতে তৈরি একটি সম্পূর্ণ অলাভজনক ও মানবিক প্ল্যাটফর্ম।
          </p>
          <h4 className="font-bold text-gray-900 text-base pt-1">আমাদের মূল উদ্দেশ্য:</h4>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>জরুরি মুহূর্তে সঠিক রক্তদাতা খুঁজে পাওয়া সহজ করা।</li>
            <li>স্বেচ্ছায় রক্তদানে সাধারণ মানুষকে উদ্বুদ্ধ করা।</li>
            <li>রক্তদাতাদের সঠিক তথ্য ও গোপনীয়তা রক্ষা করা।</li>
            <li>কমিউনিটির মাধ্যমে পারস্পরিক সহযোগিতা নিশ্চিত করা।</li>
          </ul>

          <h4 className="font-bold text-gray-900 text-base pt-1">যোগাযোগ ও সহায়তা:</h4>
          {hasContact ? (
            <div className="space-y-1">
              {settings?.contactPhone && <div>হেল্পলাইন: {settings.contactPhone}</div>}
              {settings?.contactEmail && <div>ইমেইল: {settings.contactEmail}</div>}
              {settings?.contactAddress && <div>ঠিকানা: {settings.contactAddress}</div>}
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

