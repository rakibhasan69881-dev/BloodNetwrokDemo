import React, { useState } from 'react';
import { FileText, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { BANGLADESH_LOCATIONS } from '../data/bangladeshData';
import { BloodGroup } from '../types';
import { useAuth } from '../context/AuthContext';

export const BloodRequestCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, userProfile } = useAuth();

  const [patientName, setPatientName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('B+');
  const [unitsRequired, setUnitsRequired] = useState(1);
  const [hospitalName, setHospitalName] = useState('');
  const [hospitalAddress, setHospitalAddress] = useState('');
  const [division, setDivision] = useState('');
  const [district, setDistrict] = useState('');
  const [upazila, setUpazila] = useState('');
  const [requiredDate, setRequiredDate] = useState('');
  const [requiredTime, setRequiredTime] = useState('');
  const [contactPhone, setContactPhone] = useState(userProfile?.phone || '');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [priority, setPriority] = useState<'critical' | 'high' | 'normal'>('critical');

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  const currentDivisionObj = BANGLADESH_LOCATIONS.find(d => d.name === division);
  const currentDistrictObj = currentDivisionObj?.districts.find(di => di.name === district);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPatient = patientName.trim();
    const trimmedHospital = hospitalName.trim();
    const trimmedPhone = contactPhone.trim();
    const safeUnits = Number(unitsRequired);

    if (!trimmedPatient || !trimmedHospital || !division || !district || !upazila || !requiredDate || !trimmedPhone) {
      setError('দয়া করে সকল বাধ্যতামূলক (*) ঘর পূরণ করুন।');
      return;
    }

    if (trimmedPhone.length < 5) {
      setError('দয়া করে একটি সঠিক মোবাইল নম্বর দিন।');
      return;
    }

    if (!Number.isFinite(safeUnits) || safeUnits < 1 || safeUnits > 20) {
      setError('রক্তের ব্যাগ সংখ্যা ১ থেকে ২০ এর মধ্যে হতে হবে।');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const fbUid = auth?.currentUser?.uid || null;
      const now = Date.now();
      const requestData = {
        requesterId: fbUid || currentUser?.uid || 'guest_req_' + now,
        requesterName: (userProfile?.fullName || currentUser?.displayName || 'সচেতন নাগরিক').trim().slice(0, 120),
        patientName: trimmedPatient.slice(0, 120),
        bloodGroup,
        unitsRequired: safeUnits,
        hospitalName: trimmedHospital.slice(0, 160),
        hospitalAddress: hospitalAddress.trim().slice(0, 240),
        division: division.slice(0, 80),
        district: district.slice(0, 80),
        upazila: upazila.slice(0, 80),
        area: upazila.slice(0, 100),
        requiredDate: requiredDate.trim().slice(0, 40),
        requiredTime: (requiredTime.trim() || 'জরুরি').slice(0, 60),
        contactPhone: trimmedPhone.slice(0, 30),
        additionalDetails: additionalDetails.trim().slice(0, 1000),
        priority,
        status: 'active' as const,
        createdAt: now,
        updatedAt: now,
      };

      await addDoc(collection(db, 'bloodRequests'), requestData);
      setSuccess(true);
    } catch (err: any) {
      const info = handleFirestoreError(err, OperationType.CREATE, 'bloodRequests');
      if (err?.code === 'permission-denied' || info.error.includes('PERMISSION_DENIED')) {
        setError('আবেদন জমা দেওয়ার অনুমতি পাওয়া যায়নি। পেজটি রিলোড করে আবার চেষ্টা করুন।');
      } else if (err?.code === 'unavailable' || info.error.includes('offline')) {
        setError('ইন্টারনেট সংযোগ পাওয়া যাচ্ছে না। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।');
      } else {
        setError(`আবেদন জমা দিতে সমস্যা হয়েছে। (${err?.code || 'ত্রুটি'}) আবার চেষ্টা করুন।`);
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
          <h2 className="text-xl font-extrabold text-gray-900 mb-2">রক্তের আবেদন সফলভাবে জমা হয়েছে!</h2>
          <p className="text-sm text-gray-600 mb-6">
            আপনার আবেদনটি লাইভ ফিডে প্রকাশিত হয়েছে। খুব শীঘ্রই রক্তদাতাগণ আপনার সাথে যোগাযোগ করবেন।
          </p>
          <div className="space-y-2.5">
            <button
              onClick={() => navigate('/blood-requests')}
              className="w-full py-3 rounded-xl bg-[#D90429] text-white font-bold text-sm hover:bg-[#b00522] transition shadow-sm cursor-pointer"
            >
              আবেদনসমূহ দেখুন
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
        <FileText className="w-4 h-4 text-[#D90429] shrink-0" />
        <span>রোগীর সঠিক তথ্য প্রদান করে জরুরি রক্তের আবেদন করুন</span>
      </p>

      <div className="card border-l-amber-500">
        {error && (
          <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium mb-4 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">রোগীর নাম / পরিচয় *</label>
              <input
                type="text"
                required
                placeholder="রোগীর নাম লিখুন"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">প্রয়োজনীয় রক্তের গ্রুপ *</label>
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
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">কত ব্যাগ রক্ত? *</label>
              <input
                type="number"
                min="1"
                max="10"
                required
                value={unitsRequired}
                onChange={(e) => setUnitsRequired(Number(e.target.value))}
                className="w-full text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">জরুরি মাত্রা *</label>
              <select
                required
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full text-sm font-medium"
              >
                <option value="critical">অত্যন্ত জরুরি</option>
                <option value="high">জরুরি</option>
                <option value="normal">সাধারণ</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">হাসপাতালের নাম *</label>
              <input
                type="text"
                required
                placeholder="যেমন: ঢাকা মেডিকেল কলেজ"
                value={hospitalName}
                onChange={(e) => setHospitalName(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">হাসপাতালের ঠিকানা *</label>
              <input
                type="text"
                required
                placeholder="যেমন: বখশীবাজার, ঢাকা"
                value={hospitalAddress}
                onChange={(e) => setHospitalAddress(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>
          </div>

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
                onChange={(e) => setUpazila(e.target.value)}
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
              <label className="block text-xs font-bold text-gray-700 mb-1">মোবাইল নম্বর *</label>
              <input
                type="tel"
                required
                placeholder="017xxxxxxxx"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">প্রয়োজনীয় তারিখ *</label>
              <input
                type="date"
                required
                value={requiredDate}
                onChange={(e) => setRequiredDate(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">সময় (ঐচ্ছিক)</label>
              <input
                type="text"
                placeholder="সকাল ১০:০০ টা"
                value={requiredTime}
                onChange={(e) => setRequiredTime(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">বিস্তারিত বিবরণ (অন্যান্য তথ্য)</label>
            <textarea
              rows={3}
              placeholder="রোগীর অবস্থা বা অন্যান্য জরুরি তথ্য লিখুন..."
              value={additionalDetails}
              onChange={(e) => setAdditionalDetails(e.target.value)}
              className="w-full text-sm font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-xl bg-[#D90429] text-white font-bold text-sm hover:bg-[#b00522] transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'জমা দেওয়া হচ্ছে...' : 'রক্তের আবেদন প্রকাশ করুন'}
          </button>
        </form>
      </div>
    </div>
  );
};
