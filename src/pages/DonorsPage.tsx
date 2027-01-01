import React, { useEffect, useState } from 'react';
import { Phone, MessageCircle, MapPin, Calendar, CheckCircle2, Filter, User, RefreshCw } from 'lucide-react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { BANGLADESH_LOCATIONS, INITIAL_DONORS } from '../data/bangladeshData';
import { Donor, BloodGroup } from '../types';
import { useSearchParams } from 'react-router-dom';

const formatWhatsAppUrl = (raw: string) => {
  const digits = raw.replace(/\D/g, '');
  const normalized = digits.startsWith('880') ? digits : `880${digits.replace(/^0+/, '')}`;
  return `https://wa.me/${normalized}`;
};

export const DonorsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [bloodGroup, setBloodGroup] = useState<string>(searchParams.get('bg') || '');
  const [division, setDivision] = useState<string>(searchParams.get('div') || '');
  const [district, setDistrict] = useState<string>(searchParams.get('dist') || '');
  const [upazila, setUpazila] = useState<string>(searchParams.get('upz') || '');
  const [availability, setAvailability] = useState<string>('');

  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

  useEffect(() => {
    fetchDonors();
  }, []);

  const fetchDonors = async () => {
    setLoading(true);
    try {
      const colRef = collection(db, 'donors');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Donor));
        setDonors(list);
      } else {
        setDonors(INITIAL_DONORS as any);
      }
    } catch (e) {
      console.error('Error fetching donors:', e);
      setDonors(INITIAL_DONORS as any);
    } finally {
      setLoading(false);
    }
  };

  const filteredDonors = donors.filter(d => {
    if (bloodGroup && d.bloodGroup !== bloodGroup) return false;
    if (division && d.division !== division) return false;
    if (district && d.district !== district) return false;
    if (upazila && d.upazila !== upazila) return false;
    if (availability && d.availability !== availability) return false;
    return true;
  });

  const currentDivisionObj = BANGLADESH_LOCATIONS.find(d => d.name === division);
  const currentDistrictObj = currentDivisionObj?.districts.find(di => di.name === district);

  const resetFilters = () => {
    setBloodGroup('');
    setDivision('');
    setDistrict('');
    setUpazila('');
    setAvailability('');
    setSearchParams({});
  };

  return (
    <div className="max-w-lg mx-auto px-3 py-4 pb-28 space-y-4">
      <p className="text-xs text-gray-600 px-1">
        বাংলাদেশের যেকোনো জেলা বা উপজেলা থেকে যাচাইকৃত রক্তদাতা খুঁজে নিন।
      </p>

      {/* Filter Card */}
      <div className="card border-l-[#D90429]">
        <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-gray-100">
          <div className="flex items-center gap-2 text-gray-900 font-bold text-sm">
            <Filter className="w-4 h-4 text-[#D90429]" />
            <span>ফিল্টার অপশন</span>
          </div>
          <button
            onClick={resetFilters}
            className="text-xs font-semibold text-gray-500 hover:text-[#D90429] flex items-center gap-1 transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> রিসেট
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Blood Group */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">রক্তের গ্রুপ</label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full text-sm font-medium"
            >
              <option value="">সকল গ্রুপ</option>
              {bloodGroups.map(bg => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>

          {/* Division */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">বিভাগ</label>
            <select
              value={division}
              onChange={(e) => {
                setDivision(e.target.value);
                setDistrict('');
                setUpazila('');
              }}
              className="w-full text-sm font-medium"
            >
              <option value="">সকল বিভাগ</option>
              {BANGLADESH_LOCATIONS.map(div => (
                <option key={div.name} value={div.name}>{div.bnName}</option>
              ))}
            </select>
          </div>

          {/* District */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">জেলা</label>
            <select
              value={district}
              onChange={(e) => {
                setDistrict(e.target.value);
                setUpazila('');
              }}
              disabled={!division}
              className="w-full text-sm font-medium disabled:opacity-50"
            >
              <option value="">সকল জেলা</option>
              {currentDivisionObj?.districts.map(dist => (
                <option key={dist.name} value={dist.name}>{dist.bnName}</option>
              ))}
            </select>
          </div>

          {/* Upazila */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">উপজেলা</label>
            <select
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
              disabled={!district}
              className="w-full text-sm font-medium disabled:opacity-50"
            >
              <option value="">সকল উপজেলা</option>
              {currentDistrictObj?.upazilas.map((u: any) => {
                const v = typeof u === 'string' ? u : u.name;
                return <option key={v} value={v}>{typeof u === 'string' ? u : u.bnName}</option>;
              })}
            </select>
          </div>

          {/* Availability */}
          <div className="col-span-2">
            <label className="block text-xs font-bold text-gray-700 mb-1">উপলব্ধতা</label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="w-full text-sm font-medium"
            >
              <option value="">সকল অবস্থা</option>
              <option value="available">রক্ত দিতে আগ্রহী (Available)</option>
              <option value="unavailable">সাময়িকভাবে অনুপলব্ধ</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between pt-1">
        <h2 className="font-bold text-gray-900 text-sm">
          অনুসন্ধানের ফলাফল (<span className="tabular-nums">{filteredDonors.length}</span> জন ডোনার)
        </h2>
      </div>

      {loading ? (
        <div className="card border-l-blue-500 text-center py-8 text-gray-500 text-sm font-medium">তথ্য লোড হচ্ছে...</div>
      ) : filteredDonors.length === 0 ? (
        <div className="card border-l-amber-500 text-center py-10">
          <div className="w-14 h-14 rounded-full bg-red-50 text-[#D90429] flex items-center justify-center mx-auto mb-3">
            <User className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-gray-800 text-base mb-1">কোনো রক্তদাতা পাওয়া যায়নি</h3>
          <p className="text-xs text-gray-500">অন্য ফিল্টার দিয়ে চেষ্টা করুন অথবা আপনার এলাকায় ডোনার হোন।</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDonors.map((donor, idx) => (
            <div
              key={donor.id || idx}
              className={`card ${donor.availability === 'available' ? 'border-l-emerald-500' : 'border-l-gray-400'}`}
            >
              <div className="flex items-start justify-between gap-2.5 mb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#D90429] text-white flex items-center justify-center font-extrabold text-sm shadow-sm shrink-0">
                    {donor.bloodGroup}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-gray-900 text-sm truncate">{donor.fullName}</h3>
                      {donor.verified && <CheckCircle2 className="w-4 h-4 text-emerald-600 fill-emerald-100 shrink-0" />}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="truncate">{donor.area}, {donor.upazila}, {donor.district}</span>
                    </div>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                  donor.availability === 'available' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {donor.availability === 'available' ? 'প্রস্তুত' : 'অনুপলব্ধ'}
                </span>
              </div>

              {(donor.lastDonationDate || donor.address) && (
                <div className="text-xs text-gray-600 space-y-1 mb-3 bg-[#f8fafc] border border-gray-100 p-2.5 rounded-xl">
                  {donor.lastDonationDate && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span>সর্বশেষ রক্তদান: {donor.lastDonationDate}</span>
                    </div>
                  )}
                  {donor.address && (
                    <div className="text-xs text-gray-500">ঠিকানা: {donor.address}</div>
                  )}
                </div>
              )}

              <div className="flex items-center gap-2 pt-2.5 border-t border-gray-100">
                <a
                  href={`tel:${donor.phone}`}
                  className="flex-1 py-2.5 rounded-xl bg-[#D90429] hover:bg-[#b00522] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5" /> কল করুন
                </a>
                {donor.whatsapp && (
                  <a
                    href={formatWhatsAppUrl(donor.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
