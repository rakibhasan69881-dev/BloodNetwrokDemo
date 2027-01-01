import React, { useEffect, useState } from 'react';
import { Plus, MapPin, Calendar, Phone, Filter } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { BloodRequest, BloodGroup } from '../types';
import { INITIAL_REQUESTS } from '../data/bangladeshData';

export const BloodRequestsPage: React.FC = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [bloodGroupFilter, setBloodGroupFilter] = useState('');

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const snap = await getDocs(collection(db, 'bloodRequests'));
        if (!snap.empty) {
          const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as BloodRequest));
          setRequests(list);
        } else {
          setRequests(INITIAL_REQUESTS as any);
        }
      } catch (e) {
        console.error('Error fetching blood requests:', e);
        setRequests(INITIAL_REQUESTS as any);
      } finally {
        setLoading(false);
      }
    };
    fetchRequests();
  }, []);

  const filtered = requests.filter(r => {
    if (bloodGroupFilter && r.bloodGroup !== bloodGroupFilter) return false;
    return true;
  });

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  return (
    <div className="max-w-lg mx-auto px-3 py-4 pb-28 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-gray-600">জরুরি রক্তের প্রয়োজনে রোগীদের আবেদন ও বিস্তারিত</p>
        <button
          onClick={() => navigate('/request-blood')}
          className="px-3.5 py-2.5 rounded-xl bg-[#D90429] hover:bg-[#b00522] text-white font-bold text-xs shadow-sm transition flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>নতুন আবেদন</span>
        </button>
      </div>

      {/* Filter Card */}
      <div className="card border-l-blue-500 flex items-center justify-between gap-3 py-3">
        <div className="flex items-center gap-2 text-xs font-bold text-gray-700 shrink-0">
          <Filter className="w-4 h-4 text-blue-500" />
          <span>গ্রুপ ফিল্টার</span>
        </div>
        <select
          value={bloodGroupFilter}
          onChange={(e) => setBloodGroupFilter(e.target.value)}
          className="text-sm font-medium flex-1 max-w-[180px]"
        >
          <option value="">সকল রক্তের গ্রুপ</option>
          {bloodGroups.map(bg => (
            <option key={bg} value={bg}>{bg}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="card border-l-blue-500 text-center py-8 text-gray-500 text-sm">আবেদন লোড হচ্ছে...</div>
      ) : filtered.length === 0 ? (
        <div className="card border-l-amber-500 text-center py-10">
          <p className="text-gray-500 text-sm">কোনো রক্তের আবেদন পাওয়া যায়নি।</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((req, idx) => (
            <div
              key={req.id || idx}
              className={`card ${req.priority === 'critical' ? 'border-l-[#D90429]' : req.priority === 'high' ? 'border-l-amber-500' : 'border-l-emerald-500'}`}
            >
              <div className="flex items-start justify-between gap-2.5 mb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#D90429] text-white flex items-center justify-center font-extrabold text-sm shadow-sm shrink-0">
                    {req.bloodGroup}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-gray-900 text-sm truncate">{req.patientName}</h3>
                    <div className="text-[11px] text-gray-500 truncate">আবেদনকারী: {req.requesterName}</div>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                  req.priority === 'critical' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {req.priority === 'critical' ? 'অতি জরুরি' : 'জরুরি'} · {req.unitsRequired} ব্যাগ
                </span>
              </div>

              <div className="text-xs text-gray-600 space-y-1.5 mb-3 bg-[#f8fafc] border border-gray-100 p-3 rounded-xl">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="font-medium text-gray-800">{req.hospitalName}</span>
                </div>
                <div className="text-gray-500 pl-5">{req.hospitalAddress}, {req.upazila}, {req.district}</div>
                <div className="flex items-center gap-1.5 pt-1.5 border-t border-gray-200/60">
                  <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span>তারিখ: {req.requiredDate} ({req.requiredTime})</span>
                </div>
                {req.additionalDetails && (
                  <p className="text-gray-600 pt-1 italic">"{req.additionalDetails}"</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-gray-100">
                <div className="text-xs text-gray-500">মোবাইল: <span className="font-bold text-gray-900">{req.contactPhone}</span></div>
                <a
                  href={`tel:${req.contactPhone}`}
                  className="px-3.5 py-2 rounded-xl bg-[#D90429] hover:bg-[#b00522] text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5" /> কল করুন
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
