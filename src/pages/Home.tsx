import React, { useEffect, useState } from 'react';
import './home.css';
import { useAuth } from '../context/AuthContext';
import { Phone, Users, MagnifyingGlass, Sliders, LocationDot, CalendarCheck, CircleCheck, User, MobileScreen, Facebook } from '../components/icons';
import { useNavigate } from 'react-router-dom';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { BANGLADESH_LOCATIONS } from '../data/bangladeshData';
import { Donor, BloodRequest } from '../types';

// নিজের লিংক ও নম্বর এখানে বসান
const HOTLINE = '';
const OWNER_FB = 'https://www.facebook.com/share/1AVSkK6pY6/';
const AD_IMAGE = '';
const AD_LINK = '';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [tab, setTab] = useState<'donors' | 'requests'>('donors');
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('');
  const [district, setDistrict] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch donors
        const donorsRef = collection(db, 'donors');
        const donorSnap = await getDocs(donorsRef);
        if (!donorSnap.empty) {
          const list = donorSnap.docs.map(d => ({ id: d.id, ...d.data() } as Donor));
          setDonors(list);
        } else {
          setDonors([]);
        }

        // Fetch requests
        const reqRef = collection(db, 'bloodRequests');
        const reqSnap = await getDocs(reqRef);
        if (!reqSnap.empty) {
          const list = reqSnap.docs.map(d => ({ id: d.id, ...d.data() } as BloodRequest));
          setRequests(list.filter(r => r.status === 'active'));
        } else {
          setRequests([]);
        }
      } catch (e) {
        console.error('Error fetching home data:', e);
        setFailed(true);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const showNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(prev => (prev === msg ? '' : prev)), 2500);
  };

  const { currentUser: user } = useAuth();
  const bn = (n: number) => n.toLocaleString('bn-BD');
  const open = (url: string) => {
    if (url) {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.click();
    } else {
      showNotice('লিংক এখনও যোগ করা হয়নি');
    }
  };
  const match = (text: string, bg: string, dist: string) =>
    (!group || bg === group) && (!district || dist === district) && text.toLowerCase().includes(search.trim().toLowerCase());
  const donorList = donors.filter(d => match(`${d.fullName} ${d.area} ${d.upazila} ${d.district}`, d.bloodGroup, d.district));
  const requestList = requests.filter((r: any) => match(Object.values(r).join(' '), r.bloodGroup, r.district));
  const source: any[] = tab === 'donors' ? donors : requests;
  const districts = BANGLADESH_LOCATIONS.flatMap(d => d.districts);

  const addDate = async (d: Donor, date: string) => {
    if (!date || !d.id) return;
    try {
      await updateDoc(doc(db, 'donors', d.id), { lastDonationDate: date, updatedAt: Date.now() });
      setDonors(all => all.map(x => x.id === d.id ? { ...x, lastDonationDate: date } : x));
      showNotice('রক্তদানের তারিখ সেভ হয়েছে');
    } catch {
      showNotice('তারিখ সেভ করা যায়নি');
    }
  };

  return (
    <div className="hm">
      <header className="hm-head">
        <div className="hm-top">
          <button onClick={() => navigate('/app')}><MobileScreen size={14} />মোবাইল অ্যাপ</button>
          <button onClick={() => HOTLINE ? (window.location.href = `tel:${HOTLINE}`) : showNotice('হটলাইন নম্বর যোগ করা হয়নি')}><Phone size={13} />হটলাইন</button>
        </div>
        <div className="hm-logo"><i><span>DONATE<b>BLOOD</b></span></i></div>
        <h1>রক্তদান জোন</h1>
        <p>আপনার একটি মহৎ দান, বাঁচাতে পারে একটি তাজা প্রাণ</p>
        <div className="hm-count"><Users size={20} />মোট ডোনার: <b>{loading ? '…' : bn(donors.length)}</b> জন</div>
        <div className="hm-owner">
          <Facebook size={14} />
          <span>
            উদ্যোক্তা:{' '}
            <a
              href={OWNER_FB}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:opacity-90"
            >
              ইব্রাহীম খান সালেহ
            </a>
          </span>
        </div>
      </header>

      {notice && (
        <div className="mx-[14px] mt-3 px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold text-center">
          {notice}
        </div>
      )}

      <div className="hm-ad" onClick={() => AD_LINK && open(AD_LINK)}>
        {AD_IMAGE ? <img src={AD_IMAGE} alt="বিজ্ঞাপন" /> : <span>বিজ্ঞাপন / ADS</span>}
      </div>

      <div className="hm-tabs">
        <button className={tab === 'donors' ? 'on' : ''} onClick={() => setTab('donors')}>ডোনার তালিকা</button>
        <button className={tab === 'requests' ? 'on' : ''} onClick={() => setTab('requests')}>রক্তের আবেদন</button>
      </div>

      <div className="hm-search">
        <label><MagnifyingGlass size={19} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="নাম বা ঠিকানা দিয়ে খুঁজুন..." /></label>
        <button aria-label="ফিল্টার" onClick={() => setShowFilter(!showFilter)}><Sliders size={19} /></button>
      </div>
      {showFilter && (
        <select className="hm-filter" value={district} onChange={e => setDistrict(e.target.value)}>
          <option value="">সকল জেলা</option>
          {districts.map(d => <option key={d.name} value={d.name}>{d.bnName}</option>)}
        </select>
      )}

      <div className="hm-groups">
        {['', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(g => (
          <button key={g} className={group === g ? 'on' : ''} onClick={() => setGroup(g)}>
            <small>{bn(g ? source.filter(x => x.bloodGroup === g).length : source.length)}</small>
            <i><span>{g || 'সকল'}</span></i>
          </button>
        ))}
      </div>

      {loading && <p className="hm-empty">লোড হচ্ছে…</p>}
      {failed && <p className="hm-empty">তথ্য আনা যায়নি। আবার চেষ্টা করুন।</p>}
      {!loading && !failed && !(tab === 'donors' ? donorList : requestList).length && <p className="hm-empty">কিছু পাওয়া যায়নি</p>}

      {tab === 'donors' ? donorList.map(d => {
        const ok = d.availability === 'available';
        return (
          <article key={d.id} className={ok ? 'hm-card' : 'hm-card off'}>
            <i className="hm-drop"><span>{d.bloodGroup}</span></i>
            <div className="hm-info">
              <h3><User size={13} />{d.fullName}</h3>
              <p><LocationDot size={13} />{[d.area, d.upazila, d.district].filter(Boolean).join(', ')}</p>
              <p className="st"><CircleCheck size={13} />{ok ? 'তিনি রক্ত দিতে পারবেন' : 'এখন দিতে পারবেন না'}</p>
              <p><CalendarCheck size={13} />শেষ রক্তদান: {d.lastDonationDate ? new Date(d.lastDonationDate).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) : 'জানা নেই'}</p>
              {user && user.uid === d.userId && (
                <label className="hm-add">+ রক্তদানের নতুন তারিখ যুক্ত করুন<input type="date" onChange={e => addDate(d, e.target.value)} /></label>
              )}
            </div>
            {d.contactVisibility !== 'request_only' && <a className="hm-call" href={`tel:${d.phone}`}><Phone size={22} />কল দিন</a>}
          </article>
        );
      }) : requestList.map((r: any) => (
        <article key={r.id} className="hm-card req" onClick={() => navigate('/blood-requests')}>
          <i className="hm-drop"><span>{r.bloodGroup}</span></i>
          <div className="hm-info">
            <h3>{r.patientName || 'রক্ত প্রয়োজন'}</h3>
            <p><LocationDot size={13} />{[r.hospitalName, r.district].filter(Boolean).join(', ')}</p>
            <p><CalendarCheck size={13} />{r.requiredDate || ''}</p>
          </div>
        </article>
      ))}
    </div>
  );
};
