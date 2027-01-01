import React, { useEffect, useState } from 'react';
import { ShieldCheck, Heart, LogOut, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { Donor, BloodRequest } from '../types';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile, signOut } = useAuth();
  const [myDonors, setMyDonors] = useState<Donor[]>([]);
  const [myRequests, setMyRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    const fetchUserData = async () => {
      try {
        const dSnap = await getDocs(query(collection(db, 'donors'), where('userId', '==', currentUser.uid)));
        setMyDonors(dSnap.docs.map(d => ({ id: d.id, ...d.data() } as Donor)));

        const rSnap = await getDocs(query(collection(db, 'bloodRequests'), where('requesterId', '==', currentUser.uid)));
        setMyRequests(rSnap.docs.map(d => ({ id: d.id, ...d.data() } as BloodRequest)));
      } catch (e) {
        console.error('Error fetching dashboard data:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [currentUser, navigate]);

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  if (!currentUser) return null;

  return (
    <div className="max-w-lg mx-auto px-3 py-5 pb-28 space-y-4">
      {/* Top Profile Card */}
      <div className="bg-gradient-to-br from-[#e0062f] to-[#b80324] text-white rounded-3xl p-5 shadow-lg">
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-16 h-16 rounded-full bg-white text-[#D90429] font-extrabold text-2xl flex items-center justify-center shadow-md">
            {userProfile?.fullName?.[0] || 'উ'}
          </div>
          <div>
            <h1 className="text-xl font-bold">{userProfile?.fullName || currentUser.displayName || 'ব্যবহারকারী'}</h1>
            <p className="text-xs text-red-100">{userProfile?.email || currentUser.email}</p>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-2.5">
              <span className="px-3 py-1 rounded-full bg-black/25 border border-white/30 text-white text-xs font-bold">
                রোল: {userProfile?.role || 'সদস্য'}
              </span>
              {userProfile?.role === 'admin' && (
                <button
                  onClick={() => navigate('/admin')}
                  className="px-3 py-1 rounded-full bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> অ্যাডমিন প্যানেল
                </button>
              )}
              <button
                onClick={handleLogout}
                className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white text-xs font-bold transition flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> লগআউট
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* My Donor Profile Section */}
      <div className="card border-l-[#D90429]">
        <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#D90429]" />
            <h2 className="font-bold text-gray-900 text-base">আমার রক্তদাতা প্রফাইল</h2>
          </div>
          {myDonors.length === 0 && (
            <button
              onClick={() => navigate('/register-donor')}
              className="text-xs font-bold text-[#D90429] hover:underline cursor-pointer"
            >
              + রক্তদাতা হোন
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-6 text-gray-400 text-xs">লোড হচ্ছে...</div>
        ) : myDonors.length === 0 ? (
          <div className="text-center py-6 text-gray-500 text-sm">
            আপনি এখনো রক্তদাতা হিসেবে নিবন্ধন করেননি।
          </div>
        ) : (
          <div className="space-y-3">
            {myDonors.map((d, i) => (
              <div key={d.id || i} className="p-3.5 rounded-xl bg-red-50/50 border border-red-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-gray-900 text-sm">{d.fullName}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#D90429] text-white font-bold text-xs">
                    {d.bloodGroup}
                  </span>
                </div>
                <div className="text-xs text-gray-600 space-y-1">
                  <div>এরিয়া: {d.area}, {d.upazila}, {d.district}</div>
                  <div>মোবাইল: {d.phone}</div>
                  <div className="text-emerald-600 font-semibold">
                    অবস্থা: {d.availability === 'available' ? 'রক্ত দিতে প্রস্তুত' : 'অনুপলব্ধ'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* My Blood Requests Section */}
      <div className="card border-l-amber-500">
        <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-600" />
            <h2 className="font-bold text-gray-900 text-base">আমার রক্তের আবেদনসমূহ</h2>
          </div>
          <button
            onClick={() => navigate('/request-blood')}
            className="text-xs font-bold text-[#D90429] hover:underline cursor-pointer"
          >
            + নতুন আবেদন
          </button>
        </div>

        {loading ? (
          <div className="text-center py-6 text-gray-400 text-xs">লোড হচ্ছে...</div>
        ) : myRequests.length === 0 ? (
          <div className="text-center py-6 text-gray-500 text-sm">
            আপনার কোনো রক্তের আবেদন নেই।
          </div>
        ) : (
          <div className="space-y-3">
            {myRequests.map((req, i) => (
              <div key={req.id || i} className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-gray-900 text-sm">{req.patientName}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-white font-bold text-xs">
                    {req.bloodGroup} ({req.unitsRequired} ব্যাগ)
                  </span>
                </div>
                <div className="text-xs text-gray-600">
                  <div>হাসপাতাল: {req.hospitalName}</div>
                  <div>তারিখ: {req.requiredDate}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
