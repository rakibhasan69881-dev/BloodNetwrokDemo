import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Users,
  FileText,
  MessageSquare,
  Trash2,
  Reply,
  X,
  Plus,
  HeartHandshake,
  Save,
  AlertTriangle,
} from 'lucide-react';
import { collection, getDocs, deleteDoc, doc, addDoc, getDoc, setDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { Donor, BloodRequest, CommunityMessage, DonationMethod, DonationSettings } from '../types';
import { useAuth } from '../context/AuthContext';

type AdminTab = 'stats' | 'donors' | 'requests' | 'community' | 'announcements' | 'donation';

export const AdminPage: React.FC = () => {
  const { userProfile, isAuthorizedAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('stats');

  const [donors, setDonors] = useState<Donor[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState<{ type: 'donor' | 'request' | 'message'; id: string } | null>(null);

  // Admin message reply state
  const [replyingTo, setReplyingTo] = useState<CommunityMessage | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replySaving, setReplySaving] = useState(false);

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annSuccess, setAnnSuccess] = useState(false);

  // Donation & contact settings state
  const [donEnabled, setDonEnabled] = useState(true);
  const [donTitle, setDonTitle] = useState('');
  const [donDesc, setDonDesc] = useState('');
  const [donMethods, setDonMethods] = useState<DonationMethod[]>([]);
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactAddress, setContactAddress] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // New payment method draft
  const [mLabel, setMLabel] = useState('');
  const [mType, setMType] = useState('Personal');
  const [mNumber, setMNumber] = useState('');
  const [mName, setMName] = useState('');
  const [mInstructions, setMInstructions] = useState('');

  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [dSnap, rSnap, mSnap, sSnap] = await Promise.all([
        getDocs(collection(db, 'donors')),
        getDocs(collection(db, 'bloodRequests')),
        getDocs(collection(db, 'communityMessages')),
        getDoc(doc(db, 'siteSettings', 'donation')),
      ]);

      setDonors(dSnap.docs.map(d => ({ id: d.id, ...d.data() } as Donor)));
      setRequests(rSnap.docs.map(d => ({ id: d.id, ...d.data() } as BloodRequest)));

      const msgList = mSnap.docs.map(d => ({ id: d.id, ...d.data() } as CommunityMessage));
      msgList.sort((a, b) => a.createdAt - b.createdAt);
      setMessages(msgList);

      if (sSnap.exists()) {
        const data = sSnap.data() as DonationSettings;
        setDonEnabled(Boolean(data.enabled));
        setDonTitle(data.title || '');
        setDonDesc(data.description || '');
        setDonMethods(Array.isArray(data.methods) ? data.methods : []);
        setContactPhone(data.contactPhone || '');
        setContactEmail(data.contactEmail || '');
        setContactAddress(data.contactAddress || '');
      }
    } catch (e) {
      console.error('Error fetching admin data:', e);
    } finally {
      setLoading(false);
    }
  };

  const showTempSuccess = (msg: string) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(''), 3000);
  };

  const executeDelete = async () => {
    if (!confirmDelete) return;
    setActionError('');
    const colMap = {
      donor: 'donors',
      request: 'bloodRequests',
      message: 'communityMessages',
    };
    const path = `${colMap[confirmDelete.type]}/${confirmDelete.id}`;
    try {
      await deleteDoc(doc(db, colMap[confirmDelete.type], confirmDelete.id));
      setConfirmDelete(null);
      showTempSuccess('সফলভাবে ডিলিট করা হয়েছে।');
      fetchAdminData();
    } catch (e: any) {
      handleFirestoreError(e, OperationType.DELETE, path);
      setConfirmDelete(null);
      if (e?.code === 'permission-denied') {
        setActionError('ডিলিট করার অনুমতি নেই। অনুগ্রহ করে অনুমোদিত অ্যাডমিন Google অ্যাকাউন্ট দিয়ে লগইন করুন।');
      } else {
        setActionError('ডিলিট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      }
    }
  };

  const handleAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyingTo?.id || !replyText.trim()) return;
    setActionError('');

    const fbUid = auth?.currentUser?.uid;
    if (!isAuthorizedAdmin || !fbUid) {
      setActionError('রিপ্লাই দেওয়ার অনুমতি নেই। অনুগ্রহ করে অনুমোদিত অ্যাডমিন Google অ্যাকাউন্ট দিয়ে লগইন করুন।');
      return;
    }

    setReplySaving(true);
    try {
      const replyMsg: CommunityMessage = {
        userId: fbUid,
        userName: (userProfile?.fullName || 'অফিসিয়াল অ্যাডমিন').trim().slice(0, 120),
        userRole: 'অ্যাডমিন রিপ্লাই',
        message: replyText.trim().slice(0, 2000),
        createdAt: Date.now(),
        reactions: { '✅': 1 },
        pinned: false,
        borderColor: '#059669',
        replyToId: replyingTo.id.slice(0, 128),
        replyToName: (replyingTo.userName || '').slice(0, 120),
        replyToText: (replyingTo.message || '').slice(0, 500),
      };
      await addDoc(collection(db, 'communityMessages'), replyMsg);
      setReplyingTo(null);
      setReplyText('');
      showTempSuccess('অ্যাডমিন রিপ্লাই সফলভাবে প্রকাশ করা হয়েছে।');
      fetchAdminData();
    } catch (err: any) {
      handleFirestoreError(err, OperationType.CREATE, 'communityMessages');
      if (err?.code === 'permission-denied') {
        setActionError('রিপ্লাই দেওয়ার অনুমতি নেই। অনুগ্রহ করে অনুমোদিত অ্যাডমিন Google অ্যাকাউন্ট দিয়ে লগইন করুন।');
      } else {
        setActionError('রিপ্লাই প্রকাশ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      }
    } finally {
      setReplySaving(false);
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;
    setActionError('');

    const fbUid = auth?.currentUser?.uid;
    if (!isAuthorizedAdmin || !fbUid) {
      setActionError('ঘোষণা প্রকাশ করার অনুমতি নেই। অনুগ্রহ করে অনুমোদিত অ্যাডমিন Google অ্যাকাউন্ট দিয়ে লগইন করুন।');
      return;
    }

    try {
      const annMsg = {
        userId: fbUid,
        userName: 'অফিসিয়াল অ্যাডমিন ঘোষণা',
        userRole: 'সর্বশেষ বার্তা',
        message: `📢 ${annTitle.trim()}\n\n${annContent.trim()}`.slice(0, 2000),
        createdAt: Date.now(),
        reactions: { '❤️': 5 },
        pinned: true,
        borderColor: '#D90429',
      };
      await addDoc(collection(db, 'communityMessages'), annMsg);
      setAnnTitle('');
      setAnnContent('');
      setAnnSuccess(true);
      setTimeout(() => setAnnSuccess(false), 3000);
      fetchAdminData();
    } catch (e: any) {
      handleFirestoreError(e, OperationType.CREATE, 'communityMessages');
      if (e?.code === 'permission-denied') {
        setActionError('ঘোষণা প্রকাশ করার অনুমতি নেই। অনুগ্রহ করে অনুমোদিত অ্যাডমিন Google অ্যাকাউন্ট দিয়ে লগইন করুন।');
      } else {
        setActionError('ঘোষণা প্রকাশ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      }
    }
  };

  const handleAddMethod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mLabel.trim() || !mNumber.trim()) {
      setActionError('পেমেন্ট মাধ্যমের নাম এবং অ্যাকাউন্ট নম্বর আবশ্যক।');
      return;
    }
    if (donMethods.length >= 10) {
      setActionError('সর্বোচ্চ ১০টি পেমেন্ট মাধ্যম যুক্ত করা যাবে।');
      return;
    }
    setActionError('');
    const newMethod: DonationMethod = {
      id: 'm_' + Date.now(),
      label: mLabel.trim().slice(0, 60),
      accountType: mType.trim().slice(0, 40),
      accountNumber: mNumber.trim().slice(0, 80),
      accountName: mName.trim().slice(0, 120),
      instructions: mInstructions.trim().slice(0, 300),
    };
    setDonMethods(prev => [...prev, newMethod]);
    setMLabel('');
    setMType('Personal');
    setMNumber('');
    setMName('');
    setMInstructions('');
  };

  const handleRemoveMethod = (id: string) => {
    setDonMethods(prev => prev.filter(m => m.id !== id));
  };

  const handleSaveDonationSettings = async () => {
    setActionError('');
    setSettingsSaved(false);

    const fbUid = auth?.currentUser?.uid;
    if (!isAuthorizedAdmin || !fbUid) {
      setActionError('সেটিংস সংরক্ষণ করার অনুমতি নেই। অনুগ্রহ করে অনুমোদিত অ্যাডমিন Google অ্যাকাউন্ট দিয়ে লগইন করুন।');
      return;
    }

    setSavingSettings(true);
    try {
      const payload: DonationSettings = {
        enabled: donEnabled,
        title: donTitle.trim().slice(0, 160),
        description: donDesc.trim().slice(0, 1000),
        methods: donMethods.slice(0, 10),
        contactPhone: contactPhone.trim().slice(0, 30),
        contactEmail: contactEmail.trim().slice(0, 160),
        contactAddress: contactAddress.trim().slice(0, 240),
        updatedAt: Date.now(),
        updatedBy: fbUid,
      };
      await setDoc(doc(db, 'siteSettings', 'donation'), payload);
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 3000);
    } catch (e: any) {
      handleFirestoreError(e, OperationType.WRITE, 'siteSettings/donation');
      if (e?.code === 'permission-denied') {
        setActionError('সেটিংস সংরক্ষণ করার অনুমতি নেই। অনুগ্রহ করে অনুমোদিত অ্যাডমিন Google অ্যাকাউন্ট দিয়ে লগইন করুন।');
      } else {
        setActionError('সেটিংস সংরক্ষণ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      }
    } finally {
      setSavingSettings(false);
    }
  };

  // Group replies per parent message in admin community view
  const parentIds = new Set(messages.filter(m => m.id).map(m => m.id as string));
  const repliesByParent = new Map<string, CommunityMessage[]>();
  const topLevelMessages: CommunityMessage[] = [];
  for (const msg of messages) {
    if (msg.replyToId && parentIds.has(msg.replyToId)) {
      const list = repliesByParent.get(msg.replyToId) || [];
      list.push(msg);
      repliesByParent.set(msg.replyToId, list);
    } else {
      topLevelMessages.push(msg);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-3 py-4 pb-28 space-y-4">
      <p className="text-xs text-gray-600 px-1 flex items-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-[#D90429] shrink-0" />
        <span>প্ল্যাটফর্মের সামগ্রিক নিয়ন্ত্রণ, মডারেশন ও অনুদান সেটিংস</span>
      </p>

      {!isAuthorizedAdmin && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            পরিবর্তন (ডিলিট, অ্যাডমিন রিপ্লাই, ঘোষণা ও অনুদান সেটিংস সংরক্ষণ) করতে অনুগ্রহ করে অনুমোদিত অ্যাডমিন Google অ্যাকাউন্ট দিয়ে লগইন করুন।
          </span>
        </div>
      )}

      {/* Admin Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-1">
        {(
          [
            ['stats', 'পরিসংখ্যান'],
            ['donors', `ডোনার (${donors.length})`],
            ['requests', `আবেদন (${requests.length})`],
            ['community', `বার্তা (${messages.length})`],
            ['announcements', 'ঘোষণা'],
            ['donation', 'অনুদান'],
          ] as [AdminTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              activeTab === key
                ? 'bg-[#D90429] text-white shadow-sm'
                : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {actionError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
          {actionError}
        </div>
      )}

      {actionSuccess && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
          {actionSuccess}
        </div>
      )}

      {/* Inline delete confirmation bar */}
      {confirmDelete && (
        <div className="card border-l-[#D90429] bg-red-50 flex items-center justify-between gap-3 py-3">
          <span className="text-xs font-bold text-red-800">আপনি কি নিশ্চিতভাবে ডিলিট করতে চান?</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={executeDelete}
              className="px-3 py-1.5 rounded-lg bg-[#D90429] text-white text-xs font-bold cursor-pointer"
            >
              হ্যাঁ, ডিলিট
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(null)}
              className="px-3 py-1.5 rounded-lg bg-white border border-gray-300 text-gray-700 text-xs font-bold cursor-pointer"
            >
              বাতিল
            </button>
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="space-y-3">
          <div className="card border-l-[#D90429] flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-red-50 text-[#D90429] flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-gray-900 tabular-nums">{loading ? '…' : donors.length}</div>
              <div className="text-xs text-gray-500 font-medium">মোট রক্তদাতা</div>
            </div>
          </div>

          <div className="card border-l-amber-500 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-gray-900 tabular-nums">{loading ? '…' : requests.length}</div>
              <div className="text-xs text-gray-500 font-medium">রক্তের আবেদন</div>
            </div>
          </div>

          <div className="card border-l-blue-500 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-gray-900 tabular-nums">{loading ? '…' : messages.length}</div>
              <div className="text-xs text-gray-500 font-medium">কমিউনিটি বার্তা</div>
            </div>
          </div>

          <div className="card border-l-emerald-500 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-extrabold text-gray-900 tabular-nums">{loading ? '…' : donMethods.length}</div>
              <div className="text-xs text-gray-500 font-medium">যুক্ত অনুদান মাধ্যম</div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'donors' && (
        <div className="card border-l-[#D90429]">
          <h3 className="font-bold text-gray-900 text-sm mb-3">সকল রক্তদাতা তালিকা</h3>
          {donors.length === 0 ? (
            <p className="text-xs text-gray-500 py-4 text-center">কোনো ডোনার রেকর্ড নেই।</p>
          ) : (
            <div className="space-y-2.5">
              {donors.map((d, idx) => (
                <div key={d.id || idx} className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#f8fafc] border border-gray-200/70">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900 text-sm truncate">{d.fullName}</span>
                      <span className="px-2 py-0.5 bg-[#D90429] text-white text-[11px] font-bold rounded-md shrink-0">{d.bloodGroup}</span>
                    </div>
                    <div className="text-xs text-gray-500 truncate">{d.area}, {d.district} · {d.phone}</div>
                  </div>
                  {d.id && (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete({ type: 'donor', id: d.id! })}
                      className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition shrink-0 cursor-pointer"
                      title="ডিলিট করুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="card border-l-amber-500">
          <h3 className="font-bold text-gray-900 text-sm mb-3">সকল রক্তের আবেদন</h3>
          {requests.length === 0 ? (
            <p className="text-xs text-gray-500 py-4 text-center">কোনো রক্তের আবেদন নেই।</p>
          ) : (
            <div className="space-y-2.5">
              {requests.map((r, idx) => (
                <div key={r.id || idx} className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#f8fafc] border border-gray-200/70">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-900 text-sm truncate">{r.patientName}</span>
                      <span className="px-2 py-0.5 bg-amber-500 text-white text-[11px] font-bold rounded-md shrink-0">{r.bloodGroup}</span>
                    </div>
                    <div className="text-xs text-gray-500 truncate">{r.hospitalName}, {r.district} · {r.contactPhone}</div>
                  </div>
                  {r.id && (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete({ type: 'request', id: r.id! })}
                      className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition shrink-0 cursor-pointer"
                      title="ডিলিট করুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'community' && (
        <div className="card border-l-blue-500 space-y-3">
          <h3 className="font-bold text-gray-900 text-sm">কমিউনিটি বার্তা মডারেশন ও রিপ্লাই</h3>
          {topLevelMessages.length === 0 ? (
            <p className="text-xs text-gray-500 py-4 text-center">কোনো কমিউনিটি বার্তা নেই।</p>
          ) : (
            <div className="space-y-3">
              {topLevelMessages.map((m, idx) => {
                const replies = m.id ? (repliesByParent.get(m.id) || []) : [];
                return (
                  <div key={m.id || idx} className="p-3 rounded-xl bg-[#f8fafc] border border-gray-200/70 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap mb-1">
                          <span className="font-bold text-gray-900 text-xs">{m.userName}</span>
                          {m.userRole && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-gray-200/80 text-gray-700 font-semibold">
                              {m.userRole}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-700 break-words whitespace-pre-wrap">{m.message}</p>
                      </div>

                      {m.id && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => { setReplyingTo(m); setReplyText(''); }}
                            className="p-2 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200 transition cursor-pointer"
                            title="অ্যাডমিন রিপ্লাই দিন"
                          >
                            <Reply className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete({ type: 'message', id: m.id! })}
                            className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition cursor-pointer"
                            title="বার্তা ডিলিট করুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Existing Admin Replies */}
                    {replies.length > 0 && (
                      <div className="space-y-1.5 pl-2 border-l-2 border-emerald-400">
                        {replies.map((rep, rIdx) => (
                          <div key={rep.id || rIdx} className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-[10px] font-bold text-emerald-800 flex items-center gap-1 mb-0.5">
                                <ShieldCheck className="w-3 h-3" /> অ্যাডমিন রিপ্লাই
                              </div>
                              <p className="text-xs text-gray-800 break-words whitespace-pre-wrap">{rep.message}</p>
                            </div>
                            {rep.id && (
                              <button
                                type="button"
                                onClick={() => setConfirmDelete({ type: 'message', id: rep.id! })}
                                className="p-1.5 rounded-md bg-red-100 text-red-600 hover:bg-red-200 shrink-0 cursor-pointer"
                                title="রিপ্লাই ডিলিট করুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Inline Reply Form */}
                    {replyingTo?.id === m.id && (
                      <form onSubmit={handleAdminReply} className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-emerald-800">অ্যাডমিন রিপ্লাই লিখুন</span>
                          <button
                            type="button"
                            onClick={() => { setReplyingTo(null); setReplyText(''); }}
                            className="text-gray-400 hover:text-gray-600 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          required
                          placeholder="আপনার উত্তর লিখুন..."
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          className="w-full text-xs bg-white"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => { setReplyingTo(null); setReplyText(''); }}
                            className="px-3 py-1 rounded-lg bg-white border border-gray-300 text-gray-700 text-xs font-bold cursor-pointer"
                          >
                            বাতিল
                          </button>
                          <button
                            type="submit"
                            disabled={replySaving}
                            className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                          >
                            {replySaving ? 'পাঠানো হচ্ছে...' : 'রিপ্লাই প্রকাশ করুন'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'announcements' && (
        <div className="card border-l-emerald-500">
          <h3 className="font-bold text-gray-900 text-sm mb-3">জরুরি ঘোষণা বা পিন বার্তা প্রকাশ</h3>
          {annSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium mb-4">
              ঘোষণা সফলভাবে প্রকাশিত হয়েছে!
            </div>
          )}
          <form onSubmit={handlePostAnnouncement} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">ঘোষণার শিরোনাম</label>
              <input
                type="text"
                required
                placeholder="যেমন: বিশেষ রক্তদান ক্যাম্পেইন"
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">ঘোষণার বিবরণ</label>
              <textarea
                rows={4}
                required
                placeholder="ঘোষণার বিস্তারিত লিখুন..."
                value={annContent}
                onChange={(e) => setAnnContent(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#D90429] text-white font-bold text-sm hover:bg-[#b00522] transition shadow-sm cursor-pointer"
            >
              ঘোষণা প্রকাশ করুন
            </button>
          </form>
        </div>
      )}

      {activeTab === 'donation' && (
        <div className="space-y-4">
          <div className="card border-l-emerald-500 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-emerald-600" />
                <span>অনুদান ও যোগাযোগ সেটিংস</span>
              </h3>
              <label className="flex items-center gap-2 text-xs font-bold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={donEnabled}
                  onChange={(e) => setDonEnabled(e.target.checked)}
                  className="w-4 h-4 accent-emerald-600"
                />
                <span>সক্রিয়</span>
              </label>
            </div>

            {settingsSaved && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                অনুদান ও যোগাযোগের তথ্য সফলভাবে সংরক্ষণ করা হয়েছে!
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">অনুদান শিরোনাম</label>
                <input
                  type="text"
                  placeholder="যেমন: স্বেচ্ছা অনুদান ও সহযোগিতা"
                  value={donTitle}
                  onChange={(e) => setDonTitle(e.target.value)}
                  className="w-full text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">বিবরণ / অনুরোধ বার্তা</label>
                <textarea
                  rows={3}
                  placeholder="কেন অনুদান প্রয়োজন এবং কীভাবে ব্যয় হবে..."
                  value={donDesc}
                  onChange={(e) => setDonDesc(e.target.value)}
                  className="w-full text-sm font-medium"
                />
              </div>
            </div>

            {/* Contact info fields */}
            <div className="pt-3 border-t border-gray-100 space-y-3">
              <h4 className="font-bold text-gray-900 text-xs">প্ল্যাটফর্ম যোগাযোগের তথ্য (আমাদের সম্পর্কে পেজে দেখাবে)</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">হেল্পলাইন নম্বর</label>
                  <input
                    type="tel"
                    placeholder="আপনার আসল নম্বর লিখুন"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">ইমেইল</label>
                  <input
                    type="email"
                    placeholder="যোগাযোগের ইমেইল"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="w-full text-sm font-medium"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">ঠিকানা</label>
                <input
                  type="text"
                  placeholder="শহর / ঠিকানা"
                  value={contactAddress}
                  onChange={(e) => setContactAddress(e.target.value)}
                  className="w-full text-sm font-medium"
                />
              </div>
            </div>

            {/* Existing methods */}
            <div className="pt-3 border-t border-gray-100 space-y-2.5">
              <h4 className="font-bold text-gray-900 text-xs">যুক্ত পেমেন্ট মাধ্যমসমূহ ({donMethods.length}/10)</h4>
              {donMethods.length === 0 ? (
                <p className="text-xs text-gray-500 bg-gray-50 p-3 rounded-xl border border-dashed border-gray-300 text-center">
                  এখনো কোনো পেমেন্ট মাধ্যম যুক্ত করা হয়নি। নিচের ফর্ম দিয়ে যুক্ত করুন।
                </p>
              ) : (
                <div className="space-y-2">
                  {donMethods.map((m) => (
                    <div key={m.id} className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-start justify-between gap-2">
                      <div className="min-w-0 text-xs">
                        <div className="font-bold text-gray-900">
                          {m.label} <span className="text-emerald-700 font-semibold">({m.accountType})</span>
                        </div>
                        <div className="font-extrabold text-gray-800 tabular-nums break-all">{m.accountNumber}</div>
                        {m.accountName && <div className="text-gray-600">নাম: {m.accountName}</div>}
                        {m.instructions && <div className="text-gray-600 mt-0.5">{m.instructions}</div>}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveMethod(m.id)}
                        className="p-1.5 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 shrink-0 cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSaveDonationSettings}
              disabled={savingSettings}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition shadow-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{savingSettings ? 'সংরক্ষণ হচ্ছে...' : 'সকল সেটিংস সংরক্ষণ করুন'}</span>
            </button>
          </div>

          {/* Add new payment method card */}
          <form onSubmit={handleAddMethod} className="card border-l-blue-500 space-y-3">
            <h4 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-blue-600" />
              <span>নতুন পেমেন্ট মাধ্যম যুক্ত করুন</span>
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">মাধ্যমের নাম *</label>
                <input
                  type="text"
                  required
                  placeholder="bKash / Nagad / Bank"
                  value={mLabel}
                  onChange={(e) => setMLabel(e.target.value)}
                  className="w-full text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">ধরন</label>
                <select
                  value={mType}
                  onChange={(e) => setMType(e.target.value)}
                  className="w-full text-sm font-medium"
                >
                  <option value="Personal">Personal</option>
                  <option value="Agent">Agent</option>
                  <option value="Merchant">Merchant</option>
                  <option value="Bank Account">Bank Account</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">নম্বর / অ্যাকাউন্ট নম্বর *</label>
              <input
                type="text"
                required
                placeholder="আপনার আসল পেমেন্ট নম্বর লিখুন"
                value={mNumber}
                onChange={(e) => setMNumber(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">অ্যাকাউন্টের নাম (ঐচ্ছিক)</label>
              <input
                type="text"
                placeholder="ব্যাংক বা অ্যাকাউন্ট হোল্ডারের নাম"
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">অতিরিক্ত নির্দেশনা (ঐচ্ছিক)</label>
              <input
                type="text"
                placeholder="যেমন: রেফারেন্সে আপনার নাম লিখুন"
                value={mInstructions}
                onChange={(e) => setMInstructions(e.target.value)}
                className="w-full text-sm font-medium"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>তালিকায় যুক্ত করুন (তারপর সংরক্ষণ করুন)</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
