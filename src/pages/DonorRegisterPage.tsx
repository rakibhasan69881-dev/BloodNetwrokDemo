import React, { useState } from 'react';
import { UserPlus, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { BANGLADESH_LOCATIONS } from '../data/bangladeshData';
import { BloodGroup } from '../types';
import { useAuth } from '../context/AuthContext';

export const DonorRegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();

  const [fullName, setFullName] = useState(userProfile?.fullName || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('A+');
  const [division, setDivision] = useState('');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [availability, setAvailability] = useState<'available' | 'unavailable'>('available');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  const currentDivisionObj = BANGLADESH_LOCATIONS.find(d => d.name === division);
  const currentDistrictObj = currentDivisionObj?.districts.find(di => di.name === district);
  const currentUpazilaObj = currentDistrictObj?.upazilas.find(u => u.name === upazila);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedArea = area.trim();

    if (!trimmedName || !trimmedPhone || !bloodGroup || !division || !district || !upazila || !trimmedArea) {
      setError('দয়া করে সকল বাধ্যতামূলক (*) ঘর পূরণ করুন।');
      return;
    }

    if (trimmedPhone.length < 5) {
      setError('দয়া করে একটি সঠিক মোবাইল নম্বর দিন।');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const fbUid = auth?.currentUser?.uid || null;
      const now = Date.now();
      const donorData = {
        userId: fbUid || currentUser?.uid || 'guest_donor_' + now,
        fullName: trimmedName.slice(0, 120),
        phone: trimmedPhone.slice(0, 30),
        bloodGroup,
        division: division.slice(0, 80),
        district: district.slice(0, 80),
        upazila: upazila.slice(0, 80),
        area: trimmedArea.slice(0, 100),
        address: address.trim().slice(0, 240),
        whatsapp: whatsapp.trim().slice(0, 30),
        lastDonationDate: lastDonationDate.trim().slice(0, 30),
        availability,
        verified: true,
        contactVisibility: 'public' as const,
        createdAt: now,
        updatedAt: now,
      };

      await addDoc(collection(db, 'donors'), donorData);

      // Update user profile only when a real Firebase Auth session exists
      if (fbUid) {
        try {
          const userRef = doc(db, 'users', fbUid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const existing = userSnap.data();
            const safeRole = existing.role === 'admin' || existing.role === 'superadmin' || existing.role === 'moderator'
              ? existing.role
              : 'donor';
            await setDoc(userRef, {
              ...existing,
              role: safeRole,
              phone: trimmedPhone.slice(0, 30),
              fullName: trimmedName.slice(0, 120),
              updatedAt: now,
            });
          } else {
            await setDoc(userRef, {
              uid: fbUid,
              fullName: trimmedName.slice(0, 120),
              phone: trimmedPhone.slice(0, 30),
              email: auth.currentUser?.email || '',
              role: 'donor',
              photoURL: auth.currentUser?.photoURL || '',
              accountStatus: 'active',
              createdAt: now,
              updatedAt: now,
            });
          }
        } catch (profileErr) {
          handleFirestoreError(profileErr, OperationType.WRITE, `users/${fbUid}`);
        }
      }

      setSuccess(true);
    } catch (err: any) {
      const info = handleFirestoreError(err, OperationType.CREATE, 'donors');
      if (err?.code === 'permission-denied' || info.error.includes('PERMISSION_DENIED')) {
        setError('নিবন্ধনের অনুমতি পাওয়া যায়নি। পেজটি রিলোড করে আবার চেষ্টা করুন।');
      } else if (err?.code === 'unavailable' || info.error.includes('offline')) {
        setError('ইন্টারনেট সংযোগ পাওয়া যাচ্ছে না। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।');
      } else {
        setError(`রেজিস্ট্রেশন করতে সমস্যা হয়েছে। (${err?.code || 'ত্রুটি'}) আবার চেষ্টা করুন।`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-3 py-10 pb-28">
        <div className="card border-l-emerald-500 text-center py-8">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-5 shadow-sm">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h2 className="text-xl font-extrabold text-gray-900 mb-2">অভিনন্দন! আপনি সফলভাবে রক্তদাতা হিসেবে রেজিস্টার্ড হয়েছেন।</h2>
          <p className="text-sm text-gray-600 mb-6">
            আপনার রক্তদানের মহৎ উদ্যোগ মানবতার সেবায় একটি বড় অবদান। জরুরি প্রয়োজনে আপনার সাথে যোগাযোগ করা হবে।
          </p>
          <div className="space-y-2.5">
            <button
              onClick={() => navigate('/donors')}
              className="w-full py-3 rounded-xl bg-[#D90429] text-white font-bold text-sm hover:bg-[#b00522] transition shadow-sm cursor-pointer"
            >
              রক্তদাতা তালিকা দেখুন
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold text-sm hover:bg-gray-200 transition cursor-pointer"
            >
              হোমে ফিরে যান
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-3 py-4 pb-28 space-y-4">
      <p className="text-xs text-gray-600 px-1 flex items-center gap-1.5">
        <UserPlus className="w-4 h-4 text-[#D90429] shrink-0" />
        <span>আপনার সঠিক তথ্য দিয়ে রক্তদাতা হিসেবে নিবন্ধন করুন</span>
      </p>

      <div className="card border-l-[#D90429]">
        {error && (
          <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium mb-4 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">পূর্ণ নাম *</label>
              <input
                type="text"
                required
                placeholder="আপনার নাম লিখুন"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">মোবাইল নম্বর *</label>
              <input
                type="tel"
                required
                placeholder="017xxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Blood Group */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">রক্তের গ্রুপ *</label>
              <select
                required
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                className="w-full text-sm font-medium"
              >
                {bloodGroups.map(bg => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            {/* WhatsApp Number */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">WhatsApp (ঐচ্ছিক)</label>
              <input
                type="tel"
                placeholder="017xxxxxxxx"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>
          </div>

          {/* Location Selection */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">বিভাগ *</label>
              <select
                required
                value={division}
                onChange={(e) => {
                  setDivision(e.target.value);
                  setDistrict('');
                  setUpazila('');
                  setArea('');
                }}
                className="w-full text-sm font-medium"
              >
                <option value="">নির্বাচন করুন</option>
                {BANGLADESH_LOCATIONS.map(div => (
                  <option key={div.name} value={div.name}>{div.bnName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">জেলা *</label>
              <select
                required
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setUpazila('');
                  setArea('');
                }}
                disabled={!division}
                className="w-full text-sm font-medium disabled:opacity-50"
              >
                <option value="">নির্বাচন করুন</option>
                {currentDivisionObj?.districts.map(dist => (
                  <option key={dist.name} value={dist.name}>{dist.bnName}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">উপজেলা *</label>
              <select
                required
                value={upazila}
                onChange={(e) => {
                  setUpazila(e.target.value);
                  setArea('');
                }}
                disabled={!district}
                className="w-full text-sm font-medium disabled:opacity-50"
              >
                <option value="">নির্বাচন করুন</option>
                {currentDistrictObj?.upazilas.map((u: any) => {
                  const v = typeof u === 'string' ? u : u.name;
                  return <option key={v} value={v}>{typeof u === 'string' ? u : u.bnName}</option>;
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">এরিয়া / জোন *</label>
              {upazila && (!currentUpazilaObj || currentUpazilaObj.areas.length === 0) ? (
                <input
                  type="text"
                  required
                  placeholder="এলাকার নাম লিখুন"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full text-sm font-medium"
                />
              ) : (
                <select
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  disabled={!upazila}
                  className="w-full text-sm font-medium disabled:opacity-50"
                >
                  <option value="">নির্বাচন করুন</option>
                  {currentUpazilaObj?.areas.map(ar => (
                    <option key={ar} value={ar}>{ar}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">সর্বশেষ রক্তদানের তারিখ</label>
              <input
                type="date"
                value={lastDonationDate}
                onChange={(e) => setLastDonationDate(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">উপলব্ধতা *</label>
              <select
                required
                value={availability}
                onChange={(e) => setAvailability(e.target.value as any)}
                className="w-full text-sm font-medium"
              >
                <option value="available">রক্ত দিতে আগ্রহী</option>
                <option value="unavailable">সাময়িকভাবে অনুপলব্ধ</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">বিস্তারিত ঠিকানা (ঐচ্ছিক)</label>
            <input
              type="text"
              placeholder="যেমন: রোড নং, বাসা নং, এলাকার নাম"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full text-sm font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-[#D90429] text-white font-bold text-sm hover:bg-[#b00522] transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'নিবন্ধন হচ্ছে...' : 'রক্তদাতা হিসেবে নিবন্ধন সম্পন্ন করুন'}
          </button>
        </form>
      </div>
    </div>
  );
};
