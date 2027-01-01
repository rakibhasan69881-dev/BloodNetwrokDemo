import React, { useEffect, useState } from 'react';
import { MessageSquare, Send, Copy, Sparkles, Check, ShieldCheck, Reply, Trash2, X } from 'lucide-react';
import { collection, addDoc, deleteDoc, doc, getDocs } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { INITIAL_COMMUNITY_MESSAGES } from '../data/bangladeshData';
import { CommunityMessage } from '../types';
import { useAuth } from '../context/AuthContext';

const ADMIN_ROLE_LABELS = new Set([
  'অফিসিয়াল এডমিন',
  'অফিসিয়াল অ্যাডমিন',
  'অ্যাডমিন',
  'এডমিন',
  'অ্যাডমিন রিপ্লাই',
  'এডমিন রিপ্লাই',
  'সর্বশেষ বার্তা',
  'Admin',
  'admin',
]);

const isAdminMessage = (msg: CommunityMessage) =>
  Boolean(msg.userRole && ADMIN_ROLE_LABELS.has(msg.userRole));

export const CommunityPage: React.FC = () => {
  const { currentUser, userProfile, isAuthorizedAdmin } = useAuth();
  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [newMsgText, setNewMsgText] = useState('');
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [postError, setPostError] = useState('');
  const [actionNotice, setActionNotice] = useState('');

  // Admin reply & delete states (only accessible to authorized admins)
  const [replyingTo, setReplyingTo] = useState<CommunityMessage | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const colors = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899', '#D90429'];

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const snap = await getDocs(collection(db, 'communityMessages'));
      if (!snap.empty) {
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as CommunityMessage));
        list.sort((a, b) => a.createdAt - b.createdAt);
        setMessages(list);
      } else {
        setMessages(INITIAL_COMMUNITY_MESSAGES as any);
      }
    } catch (e) {
      console.error('Error fetching community messages:', e);
      setMessages(INITIAL_COMMUNITY_MESSAGES as any);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newMsgText.trim();
    if (!trimmed) return;
    setPostError('');

    try {
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      const effectiveUserId = auth?.currentUser?.uid || currentUser?.uid || 'guest_' + Date.now();
      const msg: CommunityMessage = {
        userId: effectiveUserId,
        userName: (isAuthorizedAdmin
          ? (userProfile?.fullName || 'অফিসিয়াল অ্যাডমিন')
          : (userProfile?.fullName || currentUser?.displayName || 'শুভাকাঙ্ক্ষী বার্তা')
        ).trim().slice(0, 120),
        userRole: isAuthorizedAdmin ? 'অফিসিয়াল অ্যাডমিন' : 'সদস্য',
        message: trimmed.slice(0, 2000),
        createdAt: Date.now(),
        reactions: { '❤️': 1 },
        pinned: false,
        borderColor: isAuthorizedAdmin ? '#059669' : randomColor,
      };

      await addDoc(collection(db, 'communityMessages'), msg);
      setNewMsgText('');
      fetchMessages();
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'communityMessages');
      setPostError('বার্তা পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।');
    }
  };

  const handleAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorizedAdmin || !replyingTo?.id) return;
    const trimmed = replyText.trim();
    if (!trimmed) return;

    setReplySubmitting(true);
    setPostError('');
    try {
      const fbUid = auth?.currentUser?.uid;
      if (!fbUid) throw new Error('Unauthorized');

      const replyMsg: CommunityMessage = {
        userId: fbUid,
        userName: (userProfile?.fullName || 'অফিসিয়াল অ্যাডমিন').trim().slice(0, 120),
        userRole: 'অ্যাডমিন রিপ্লাই',
        message: trimmed.slice(0, 2000),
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
      setActionNotice('অ্যাডমিন রিপ্লাই সফলভাবে প্রকাশ করা হয়েছে।');
      setTimeout(() => setActionNotice(''), 3000);
      fetchMessages();
    } catch (err: any) {
      handleFirestoreError(err, OperationType.CREATE, 'communityMessages');
      setPostError('রিপ্লাই পাঠানো যায়নি। শুধুমাত্র অনুমোদিত অ্যাডমিন রিপ্লাই দিতে পারবেন।');
    } finally {
      setReplySubmitting(false);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!isAuthorizedAdmin) return;
    setPostError('');
    try {
      await deleteDoc(doc(db, 'communityMessages', id));
      setConfirmDeleteId(null);
      setActionNotice('বার্তাটি সফলভাবে ডিলিট করা হয়েছে।');
      setTimeout(() => setActionNotice(''), 3000);
      fetchMessages();
    } catch (err: any) {
      handleFirestoreError(err, OperationType.DELETE, `communityMessages/${id}`);
      setConfirmDeleteId(null);
      setPostError('বার্তা ডিলিট করার অনুমতি নেই।');
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (timestamp: number) => {
    const d = new Date(timestamp);
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return d.toLocaleDateString('bn-BD', options);
  };

  // Group replies beneath their parent message while preserving orphan replies
  const parentIds = new Set(messages.filter(m => m.id).map(m => m.id as string));
  const repliesByParent = new Map<string, CommunityMessage[]>();
  const topLevelMessages: CommunityMessage[] = [];

  for (const msg of messages) {
    if (msg.replyToId && parentIds.has(msg.replyToId)) {
      const existing = repliesByParent.get(msg.replyToId) || [];
      existing.push(msg);
      repliesByParent.set(msg.replyToId, existing);
    } else {
      topLevelMessages.push(msg);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-3 py-4 pb-36 space-y-3">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs text-gray-600 flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4 text-[#D90429] shrink-0" />
          <span>লাইভ চ্যাট কমিউনিটি · মোট বার্তা: <span className="font-bold text-[#D90429] tabular-nums">{messages.length}</span> টি</span>
        </p>
        {isAuthorizedAdmin && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
            <ShieldCheck className="w-3 h-3" /> অ্যাডমিন মোড
          </span>
        )}
      </div>

      {actionNotice && (
        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold text-center">
          {actionNotice}
        </div>
      )}

      {/* Messages List */}
      <div className="space-y-3 mb-16">
        {loading ? (
          <div className="card border-l-blue-500 text-center py-8 text-gray-500 text-sm">বার্তা লোড হচ্ছে...</div>
        ) : (
          topLevelMessages.map((msg, index) => {
            const leftColor = msg.borderColor || colors[index % colors.length];
            const replies = msg.id ? (repliesByParent.get(msg.id) || []) : [];
            const msgIsAdmin = isAdminMessage(msg);

            return (
              <div
                key={msg.id || index}
                className="card"
                style={{ borderLeftColor: leftColor }}
              >
                {/* Top info */}
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                    <span className="w-6 h-6 rounded-full bg-gray-100 font-bold text-xs text-gray-700 flex items-center justify-center shrink-0 tabular-nums">
                      {index + 1}
                    </span>
                    <span className="text-xs font-bold text-gray-900">{msg.userName}</span>
                    {msg.userRole && (
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md font-semibold ${
                          msgIsAdmin
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-red-50 text-[#D90429]'
                        }`}
                      >
                        {msgIsAdmin && <ShieldCheck className="w-3 h-3" />}
                        {msg.userRole}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-gray-400 shrink-0">
                    {msg.pinned && (
                      <span className="px-2 py-0.5 rounded-full bg-[#D90429] text-white font-bold text-[10px] flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> সর্বশেষ
                      </span>
                    )}
                    <span className="whitespace-nowrap">{formatDate(msg.createdAt)}</span>
                  </div>
                </div>

                {/* Message Content */}
                <div className="text-gray-800 text-sm leading-relaxed mb-3 whitespace-pre-wrap break-words">
                  {msg.message}
                </div>

                {/* Nested Admin Replies */}
                {replies.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {replies.map((rep, rIdx) => {
                      const repIsAdmin = isAdminMessage(rep);
                      return (
                        <div
                          key={rep.id || rIdx}
                          className={`rounded-xl p-3 border-l-4 ${
                            repIsAdmin
                              ? 'bg-emerald-50/90 border border-emerald-200 border-l-emerald-600'
                              : 'bg-gray-50 border border-gray-200 border-l-blue-500'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                                repIsAdmin ? 'text-emerald-800' : 'text-gray-800'
                              }`}
                            >
                              {repIsAdmin && <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />}
                              <span>{repIsAdmin ? 'অফিসিয়াল অ্যাডমিন রিপ্লাই' : rep.userName}</span>
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] text-gray-400 whitespace-nowrap">{formatDate(rep.createdAt)}</span>
                              {isAuthorizedAdmin && rep.id && (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(rep.id!)}
                                  className="p-1 rounded-md text-red-500 hover:bg-red-100 transition cursor-pointer"
                                  title="রিপ্লাই ডিলিট করুন"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-gray-800 leading-relaxed whitespace-pre-wrap break-words">
                            {rep.message}
                          </p>
                          {confirmDeleteId === rep.id && rep.id && (
                            <div className="mt-2 pt-2 border-t border-red-200 flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-red-700">রিপ্লাইটি ডিলিট করবেন?</span>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMessage(rep.id!)}
                                  className="px-2.5 py-1 rounded-lg bg-[#D90429] text-white text-[11px] font-bold cursor-pointer"
                                >
                                  ডিলিট
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-gray-700 text-[11px] font-bold cursor-pointer"
                                >
                                  বাতিল
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Inline Admin Reply Composer */}
                {isAuthorizedAdmin && replyingTo?.id === msg.id && (
                  <form onSubmit={handleAdminReply} className="mb-3 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> অ্যাডমিন রিপ্লাই লিখুন
                      </span>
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
                      placeholder="আপনার অফিসিয়াল রিপ্লাই লিখুন..."
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      className="w-full text-xs bg-white border border-emerald-300 rounded-lg p-2 focus:outline-hidden focus:border-emerald-600"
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
                        disabled={replySubmitting}
                        className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                      >
                        {replySubmitting ? 'পাঠানো হচ্ছে...' : 'রিপ্লাই পাঠান'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Inline Delete Confirmation */}
                {isAuthorizedAdmin && confirmDeleteId === msg.id && msg.id && (
                  <div className="mb-3 p-2.5 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-red-700">বার্তাটি ডিলিট করবেন?</span>
                    <div className="flex gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDeleteMessage(msg.id!)}
                        className="px-2.5 py-1 rounded-lg bg-[#D90429] text-white text-xs font-bold cursor-pointer"
                      >
                        হ্যাঁ, ডিলিট
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-gray-300 text-gray-700 text-xs font-bold cursor-pointer"
                      >
                        বাতিল
                      </button>
                    </div>
                  </div>
                )}

                {/* Footer Action: Reactions + Admin Actions + Copy button */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 text-xs text-gray-500">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {msg.reactions && Object.entries(msg.reactions).map(([emoji, count], rIdx) => (
                      <span key={rIdx} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-50 text-gray-700 font-semibold tabular-nums">
                        <span>{emoji}</span>
                        <span>{count}</span>
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isAuthorizedAdmin && msg.id && (
                      <>
                        <button
                          type="button"
                          onClick={() => { setReplyingTo(msg); setReplyText(''); setConfirmDeleteId(null); }}
                          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold transition cursor-pointer"
                          title="অ্যাডমিন রিপ্লাই"
                        >
                          <Reply className="w-3.5 h-3.5" />
                          <span>রিপ্লাই</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { setConfirmDeleteId(msg.id!); setReplyingTo(null); }}
                          className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition cursor-pointer"
                          title="ডিলিট করুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => handleCopy(msg.message, msg.id || String(index))}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold transition cursor-pointer"
                    >
                      {copiedId === (msg.id || String(index)) ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-600 font-bold">কপি</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>কপি</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Floating Message Input Bar */}
      <div className="fixed bottom-[calc(72px+env(safe-area-inset-bottom))] left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200 p-2.5 max-w-lg mx-auto">
        {postError && (
          <div className="mb-2 px-3 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
            {postError}
          </div>
        )}
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <input
            type="text"
            placeholder="আপনার প্রশ্ন বা বার্তা লিখুন..."
            value={newMsgText}
            onChange={(e) => setNewMsgText(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-full border border-gray-300 bg-gray-50 font-medium focus:outline-hidden focus:border-[#D90429] focus:bg-white"
          />
          <button
            type="submit"
            className="w-11 h-11 rounded-full bg-[#D90429] hover:bg-[#b00522] text-white flex items-center justify-center shadow-md active:scale-95 transition shrink-0 cursor-pointer"
            title="পাঠান"
          >
            <Send className="w-5 h-5 ml-0.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
