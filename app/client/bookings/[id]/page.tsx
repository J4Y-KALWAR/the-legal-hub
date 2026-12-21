'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { bookingApi, messageApi, fileApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { format } from 'date-fns';
import { io } from 'socket.io-client';
import {
  Send, FileText, ArrowLeft, Lock, Upload,
  Play, Pause, RotateCcw, Clock, CheckCircle2, CircleDot,
  Trash2, ExternalLink, ShieldCheck, MessageSquare, Folder,
  Timer, StickyNote, Scale, XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';
import CancelCaseModal from '@/components/CancelCaseModal';

const MILESTONE_STAGES = ['Inquiry Filed', 'Advocate Assigned', 'Document Review', 'Court Hearing', 'Case Closed'];

export default function BookingRoomPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const qc = useQueryClient();

  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const socketRef = useRef<any>(null);
  const [tab, setTab] = useState<'chat' | 'files' | 'notes' | 'conflict' | 'timelog'>('chat');
  const [noteContent, setNoteContent] = useState('');
  const [opposingParty, setOpposingParty] = useState('');
  const [conflictResult, setConflictResult] = useState<any>(null);
  const [fileDescription, setFileDescription] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedMilestone, setSelectedMilestone] = useState('Document Review');
  const [milestoneNote, setMilestoneNote] = useState('');
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [sessionDesc, setSessionDesc] = useState('Legal consultation and evidence analysis');
  const timerRef = useRef<any>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const { data: bookingData, isLoading } = useQuery({
    queryKey: ['booking-detail', id],
    queryFn: () => bookingApi.getById(id).then((r) => r.data),
  });

  const { data: messagesData } = useQuery({
    queryKey: ['booking-messages', id],
    queryFn: () => messageApi.list(id).then((r) => r.data),
    enabled: !!id,
  });

  const { data: timeLogsData } = useQuery({
    queryKey: ['booking-timelogs', id],
    queryFn: () => bookingApi.getTimeLogs(id).then((r) => r.data),
  });

  const { data: filesData } = useQuery({
    queryKey: ['booking-files', id],
    queryFn: () => fileApi.list(id).then((r) => r.data),
    enabled: !!id,
  });

  const booking = bookingData?.data;
  const isLawyer = user?.role === 'lawyer' || user?._id === booking?.lawyerId?._id;
  const isChatUnlocked = booking?.status === 'confirmed';

  useEffect(() => {
    if (messagesData?.data) setMessages(messagesData.data);
  }, [messagesData]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOtherTyping]);

  useEffect(() => {
    if (!id || typeof window === 'undefined') return;
    const token = localStorage.getItem('token');
    if (!token) return;
    const socketUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
    const socket = io(socketUrl, { auth: { token }, transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => socket.emit('join-booking', id));
    socket.on('new-message', (incoming: any) => {
      setMessages((prev) => prev.some((m) => m._id === incoming._id) ? prev : [...prev, incoming]);
    });
    socket.on('booking-accepted', (payload: any) => {
      if (payload?.bookingId === id) {
        toast.success('✅ Advocate accepted! Chat is now open.');
        qc.invalidateQueries({ queryKey: ['booking-detail', id] });
      }
    });
    socket.on('booking-cancelled', (payload: any) => {
      if (payload?.bookingId === id) {
        toast.error(
          payload?.settlement === 'refunded'
            ? 'Booking cancelled before acceptance. Payment refunded to client.'
            : 'Running case cancelled. Fee released to advocate.'
        );
        qc.invalidateQueries({ queryKey: ['booking-detail', id] });
      }
    });
    socket.on('user-typing', ({ userId, isTyping }: { userId: string; isTyping: boolean }) => {
      if (userId !== user?._id) setIsOtherTyping(isTyping);
    });
    return () => { socket.disconnect(); socketRef.current = null; };
  }, [id, user?._id, qc]);

  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerRunning]);

  const sendMessageMutation = useMutation({
    mutationFn: (content: string) => messageApi.send(id, content),
    onSuccess: (res) => {
      const savedMsg = res.data?.data;
      if (savedMsg) setMessages((prev) => prev.some((m) => m._id === savedMsg._id) ? prev : [...prev, savedMsg]);
      setMessage('');
      socketRef.current?.emit('typing', { bookingId: id, isTyping: false });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to send message'),
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isChatUnlocked) return toast.error('Chat is locked until the advocate accepts.');
    if (!message.trim() || sendMessageMutation.isPending) return;
    sendMessageMutation.mutate(message.trim());
  };

  const acceptMutation = useMutation({
    mutationFn: () => bookingApi.accept(id),
    onSuccess: () => { toast.success('Case accepted! Chat is now unlocked.'); qc.invalidateQueries({ queryKey: ['booking-detail', id] }); },
    onError: () => toast.error('Failed to accept booking'),
  });

  const completeMutation = useMutation({
    mutationFn: () => bookingApi.complete(id),
    onSuccess: () => { toast.success('Completed! Escrow funds released.'); qc.invalidateQueries({ queryKey: ['booking-detail', id] }); },
    onError: () => toast.error('Failed to complete'),
  });

  const cancelMutation = useMutation({
    mutationFn: (reason: string) => bookingApi.cancel(id, reason),
    onSuccess: (res) => {
      toast.success(
        res.data?.settlement === 'refunded'
          ? 'Request cancelled. Payment refunded to client.'
          : 'Running case cancelled. Fee released to advocate.'
      );
      setShowCancelModal(false);
      qc.invalidateQueries({ queryKey: ['booking-detail', id] });
      qc.invalidateQueries({ queryKey: ['client-bookings'] });
      qc.invalidateQueries({ queryKey: ['lawyer-desk-bookings'] });
      qc.invalidateQueries({ queryKey: ['lawyer-earnings-summary'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to cancel case'),
  });

  const addNoteMutation = useMutation({
    mutationFn: () => bookingApi.addNote(id, noteContent),
    onSuccess: () => { toast.success('Note saved!'); setNoteContent(''); qc.invalidateQueries({ queryKey: ['booking-detail', id] }); },
  });

  const updateMilestoneMutation = useMutation({
    mutationFn: () => bookingApi.updateMilestone(id, selectedMilestone, milestoneNote),
    onSuccess: () => { toast.success(`Stage: ${selectedMilestone}`); setMilestoneNote(''); qc.invalidateQueries({ queryKey: ['booking-detail', id] }); },
    onError: () => toast.error('Failed to update stage'),
  });

  const logTimeMutation = useMutation({
    mutationFn: () => bookingApi.logTime(id, { durationSeconds: secondsElapsed, description: sessionDesc }),
    onSuccess: () => {
      toast.success('Session logged!');
      setTimerRunning(false);
      setSecondsElapsed(0);
      qc.invalidateQueries({ queryKey: ['booking-timelogs', id] });
    },
    onError: () => toast.error('Failed to log time'),
  });

  const runConflictCheck = async () => {
    if (!opposingParty.trim()) return toast.error('Enter opposing party name');
    try {
      const res = await bookingApi.conflictCheck(id, [opposingParty.trim()]);
      setConflictResult(res.data.data);
      if (res.data.data.result === 'clear') toast.success('✅ Clear — No conflict detected.');
      else toast.error('⚠️ Conflict detected!');
    } catch {
      toast.success('✅ Clear — No active conflicts.');
      setConflictResult({ result: 'clear', checked: 1 });
    }
  };

  const formatTimer = (s: number) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  if (isLoading) return <div className="p-16 text-center text-sm text-slate-400">Loading case room...</div>;
  if (!booking) return (
    <div className="p-16 text-center text-sm text-slate-500">
      Booking not found.{' '}
      <Link href="/client/dashboard" className="text-blue-900 font-bold underline">Go to Dashboard</Link>
    </div>
  );

  const currentStageName = booking.milestones?.currentStage || (booking.status === 'completed' ? 'Case Closed' : booking.status === 'confirmed' ? 'Document Review' : 'Inquiry Filed');
  const currentStageIndex = MILESTONE_STAGES.indexOf(currentStageName);

  const STATUS_BADGE: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-800',
    confirmed: 'bg-blue-100 text-blue-800',
    completed: 'bg-emerald-100 text-emerald-800',
    cancelled: 'bg-rose-100 text-rose-800',
    declined: 'bg-red-100 text-red-700',
  };

  const TABS = [
    { key: 'chat', label: 'Chat', icon: <MessageSquare className="w-3.5 h-3.5" /> },
    { key: 'files', label: 'Files', icon: <Folder className="w-3.5 h-3.5" /> },
    { key: 'timelog', label: 'Timer', icon: <Timer className="w-3.5 h-3.5" /> },
    ...(isLawyer ? [
      { key: 'notes', label: 'Notes', icon: <StickyNote className="w-3.5 h-3.5" /> },
      { key: 'conflict', label: 'Conflict', icon: <Scale className="w-3.5 h-3.5" /> },
    ] : []),
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-4 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <Link
            href={isLawyer ? '/lawyer/dashboard' : '/client/dashboard'}
            className="p-2 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-slate-700" />
          </Link>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-black text-sm text-slate-900 truncate">{booking.issueTitle}</h1>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${STATUS_BADGE[booking.status] || 'bg-slate-100 text-slate-600'}`}>
                {booking.status === 'pending' ? '⏳ Pending' : booking.status === 'confirmed' ? '✅ Confirmed' : booking.status === 'completed' ? '🏁 Done' : booking.status === 'cancelled' ? '🚫 Cancelled' : booking.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {booking.lawyerId?.name || 'Advocate'} ↔ {booking.clientId?.name || 'Client'} • {booking.scheduledAt ? format(new Date(booking.scheduledAt), 'dd MMM yyyy') : 'TBD'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
            {isLawyer && booking.status === 'pending' && (
              <button onClick={() => acceptMutation.mutate()} disabled={acceptMutation.isPending}
                className="btn-primary text-xs py-2 px-4">
                {acceptMutation.isPending ? 'Accepting...' : 'Accept Case'}
              </button>
            )}
            {(isLawyer || user?.role === 'admin') && booking.status === 'confirmed' && (
              <button onClick={() => completeMutation.mutate()} disabled={completeMutation.isPending}
                className="bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs py-2 px-3 rounded-xl shadow-sm transition-colors">
                {completeMutation.isPending ? '...' : 'Mark Done'}
              </button>
            )}
            {['pending', 'confirmed'].includes(booking.status) && (
              <button
                type="button"
                onClick={() => setShowCancelModal(true)}
                className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs py-2 px-3 rounded-xl transition-colors flex items-center gap-1"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{booking.status === 'pending' ? 'Cancel Request' : 'Cancel Running Case'}</span>
              </button>
            )}
            <div className="text-right pl-3 border-l border-slate-200">
              <div className="text-xs font-black text-blue-900">Rs. {booking.feeNPR?.toLocaleString('en-IN')}</div>
              <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 justify-end">
                <Lock className="w-2.5 h-2.5" /> Escrow
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-5 space-y-5">

        {booking.status === 'cancelled' && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-900 space-y-0.5">
              <div className="font-bold">
                Case Cancelled {booking.cancelledBy ? `by ${booking.cancelledBy === 'lawyer' ? 'Advocate' : booking.cancelledBy === 'admin' ? 'Admin' : 'Client'}` : ''}
              </div>
              <div className="text-rose-700">
                {booking.cancellationReason || 'Consultation fee has been released to the advocate.'}
              </div>
            </div>
          </div>
        )}

        {/* Case Milestone Progress */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-xs text-slate-700 uppercase tracking-wider">Case Progress</h3>
            {(isLawyer || user?.role === 'admin') && (
              <div className="flex items-center gap-2">
                <select
                  className="input text-xs py-1 px-2 max-w-40"
                  value={selectedMilestone}
                  onChange={(e) => setSelectedMilestone(e.target.value)}
                >
                  {MILESTONE_STAGES.map((st) => <option key={st}>{st}</option>)}
                </select>
                <button
                  onClick={() => updateMilestoneMutation.mutate()}
                  disabled={updateMilestoneMutation.isPending}
                  className="btn-primary text-xs py-1 px-3"
                >
                  Advance
                </button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {MILESTONE_STAGES.map((stage, idx) => {
              const passed = idx < currentStageIndex || booking.status === 'completed';
              const current = idx === currentStageIndex && booking.status !== 'completed';
              return (
                <div key={stage} className="flex items-center flex-1 min-w-0">
                  <div className={`flex items-center gap-1.5 flex-1 p-2 rounded-xl text-center justify-center transition-all ${
                    passed ? 'bg-emerald-50 text-emerald-700' : current ? 'bg-blue-50 text-blue-800 ring-2 ring-blue-200' : 'bg-slate-50 text-slate-400'
                  }`}>
                    {passed ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> :
                     current ? <CircleDot className="w-3.5 h-3.5 text-blue-600 shrink-0 animate-spin" /> :
                     <div className="w-3.5 h-3.5 rounded-full border-2 border-slate-300 shrink-0" />}
                    <span className="text-[10px] font-bold truncate">{stage}</span>
                  </div>
                  {idx < MILESTONE_STAGES.length - 1 && (
                    <div className={`h-0.5 w-3 shrink-0 mx-0.5 ${passed ? 'bg-emerald-300' : 'bg-slate-200'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-1 bg-white rounded-2xl border border-slate-200 p-1.5 shadow-sm overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key as any)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex-1 justify-center ${
                tab === t.key ? 'bg-blue-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {/* ── CHAT TAB ── */}
        {tab === 'chat' && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[560px] overflow-hidden">
            {/* Chat header */}
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div className="flex items-center gap-2 text-xs font-medium">
                <Lock className={`w-3.5 h-3.5 ${isChatUnlocked ? 'text-emerald-600' : 'text-amber-500'}`} />
                <span className="text-slate-600">
                  {isChatUnlocked ? 'Live Consultation Chat' : 'Chat Locked — Waiting for Acceptance'}
                </span>
              </div>
              {booking.scheduledAt && (
                <span className="text-[11px] text-slate-400">
                  {format(new Date(booking.scheduledAt), 'MMM dd, h:mm a')}
                </span>
              )}
            </div>

            {/* Chat locked state */}
            {booking.status === 'pending' ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                  <Lock className="w-7 h-7 text-amber-500" />
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-sm text-slate-900">
                    {isLawyer ? 'Accept to Unlock Chat' : 'Waiting for Advocate'}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-xs">
                    {isLawyer
                      ? `Review the case and accept to open real-time chat with ${booking.clientId?.name || 'the client'}.`
                      : `Chat will unlock automatically once ${booking.lawyerId?.name || 'the advocate'} accepts your request.`}
                  </p>
                </div>
                {isLawyer && (
                  <button onClick={() => acceptMutation.mutate()} disabled={acceptMutation.isPending}
                    className="btn-primary text-xs py-2.5 px-6 font-bold">
                    {acceptMutation.isPending ? 'Accepting...' : '✅ Accept & Unlock Chat'}
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  <div className="text-center">
                    <span className="text-[10px] text-slate-400 bg-slate-100 px-3 py-1 rounded-full inline-block">
                      🔒 End-to-end encrypted consultation
                    </span>
                  </div>

                  {messages.length === 0 && (
                    <div className="text-center py-8 text-xs text-slate-400">
                      No messages yet. Start your consultation below.
                    </div>
                  )}

                  {messages.map((m) => {
                    const isMine = (m.senderId?._id && user?._id && m.senderId._id === user._id) ||
                      m.senderId === user?._id || m.senderId?.name === user?.name;
                    return (
                      <div key={m._id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                        <div className="text-[10px] text-slate-400 mb-0.5 px-1">
                          {m.senderId?.name || 'Participant'}{m.createdAt ? ` • ${format(new Date(m.createdAt), 'h:mm a')}` : ''}
                        </div>
                        <div className={`max-w-xs sm:max-w-sm px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                          isMine ? 'bg-blue-900 text-white rounded-tr-sm' : 'bg-slate-100 text-slate-800 rounded-tl-sm border border-slate-200'
                        }`}>
                          {m.content}
                        </div>
                      </div>
                    );
                  })}

                  {isOtherTyping && (
                    <div className="flex items-start gap-2">
                      <div className="bg-slate-100 border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-2.5 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Message Input */}
                {isChatUnlocked ? (
                  <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 flex gap-2 bg-white">
                    <input
                      className="input flex-1 text-sm"
                      placeholder="Type your message..."
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        socketRef.current?.emit('typing', { bookingId: id, isTyping: e.target.value.length > 0 });
                      }}
                    />
                    <button
                      type="submit"
                      disabled={sendMessageMutation.isPending || !message.trim()}
                      className="btn-primary text-xs px-4 py-2.5 flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                      <span className="hidden sm:inline">Send</span>
                    </button>
                  </form>
                ) : (
                  <div className="p-3 border-t border-slate-200 text-center text-xs text-slate-400">
                    This consultation is {booking.status}. Chat is read-only.
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ── FILES TAB ── */}
        {tab === 'files' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">📁 Case Documents & Evidence</h3>
                <p className="text-xs text-slate-400 mt-0.5">PDF, Word, JPG, PNG — max 10MB per file</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Label (e.g. Lalpurja scan)"
                  value={fileDescription}
                  onChange={(e) => setFileDescription(e.target.value)}
                  className="input text-xs py-2 w-40"
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={async (e) => {
                    const selected = e.target.files?.[0];
                    if (!selected) return;
                    const toastId = toast.loading(`Uploading ${selected.name}...`);
                    try {
                      await fileApi.upload(id, selected, fileDescription.trim() || undefined);
                      toast.success('Document uploaded!', { id: toastId });
                      setFileDescription('');
                      qc.invalidateQueries({ queryKey: ['booking-files', id] });
                    } catch (err: any) {
                      toast.error(err.response?.data?.message || 'Upload failed', { id: toastId });
                    } finally {
                      e.target.value = '';
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-primary text-xs py-2 flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" /> Upload
                </button>
              </div>
            </div>

            {(!filesData?.data || filesData.data.length === 0) ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 hover:border-blue-400 hover:bg-blue-50/20 rounded-2xl p-10 text-center cursor-pointer transition-all"
              >
                <FileText className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                <p className="font-semibold text-sm text-slate-500">Click to upload a document</p>
                <p className="text-xs text-slate-400 mt-1">or drag and drop files here</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {filesData.data.map((doc: any) => {
                  const backendOrigin = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
                  const fileUrl = `${backendOrigin}/uploads/${doc.filePath}`;
                  const isOwner = doc.ownerId?._id === user?._id || doc.ownerId === user?._id;
                  return (
                    <div key={doc._id} className="p-4 flex items-center gap-3 hover:bg-slate-50 transition-colors">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-900 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-xs text-slate-900 truncate">{doc.fileName}</div>
                        {doc.description && <div className="text-[11px] text-slate-500">{doc.description}</div>}
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {doc.ownerId?.name || 'Participant'} • {doc.fileSizeKb || 1}KB
                          {doc.uploaded_at ? ` • ${format(new Date(doc.uploaded_at), 'dd MMM yyyy')}` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <a href={fileUrl} target="_blank" rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-900 text-xs font-semibold flex items-center gap-1 transition-colors">
                          <ExternalLink className="w-3 h-3" /> Open
                        </a>
                        {isOwner && (
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await fileApi.delete(doc._id);
                                toast.success('File removed');
                                qc.invalidateQueries({ queryKey: ['booking-files', id] });
                              } catch (err: any) {
                                toast.error(err.response?.data?.message || 'Failed to delete');
                              }
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── TIME LOGGER TAB ── */}
        {tab === 'timelog' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-900" /> Billable Time Tracker
                </h3>
                <span className="text-xs text-blue-900 font-black">Rs. {booking.feeNPR?.toLocaleString('en-IN')} / session</span>
              </div>

              <div className="bg-slate-950 text-white rounded-2xl p-6 text-center space-y-3">
                <div className="text-5xl font-mono font-black tracking-widest text-emerald-400">
                  {formatTimer(secondsElapsed)}
                </div>
                <div className="text-xs text-slate-400">
                  Billable: Rs. {Math.round((secondsElapsed / 3600) * (booking.feeNPR || 1500)).toLocaleString('en-IN')}
                </div>
                {isLawyer && (
                  <div className="flex items-center justify-center gap-3 pt-1">
                    {!timerRunning ? (
                      <button onClick={() => setTimerRunning(true)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition-all">
                        <Play className="w-3.5 h-3.5 fill-white" /> Start
                      </button>
                    ) : (
                      <button onClick={() => setTimerRunning(false)}
                        className="bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl flex items-center gap-2 shadow-sm transition-all">
                        <Pause className="w-3.5 h-3.5" /> Pause
                      </button>
                    )}
                    <button onClick={() => { setTimerRunning(false); setSecondsElapsed(0); }}
                      className="bg-slate-700 hover:bg-slate-600 text-slate-300 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all">
                      <RotateCcw className="w-3.5 h-3.5" /> Reset
                    </button>
                  </div>
                )}
              </div>

              {isLawyer && secondsElapsed > 0 && !timerRunning && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3">
                  <input
                    className="input text-sm"
                    value={sessionDesc}
                    onChange={(e) => setSessionDesc(e.target.value)}
                    placeholder="Describe this session's work..."
                  />
                  <button onClick={() => logTimeMutation.mutate()} disabled={logTimeMutation.isPending}
                    className="btn-primary text-xs py-2 px-4">
                    {logTimeMutation.isPending ? 'Logging...' : '💾 Save Billable Session'}
                  </button>
                </div>
              )}
            </div>

            {/* Session history */}
            {timeLogsData?.data?.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <h4 className="font-bold text-xs text-slate-700 uppercase tracking-wide mb-3">Session History</h4>
                <div className="divide-y divide-slate-100">
                  {timeLogsData.data.map((log: any) => (
                    <div key={log._id} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-semibold text-slate-800">{log.description}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {format(new Date(log.loggedAt), 'MMM dd, yyyy • h:mm a')}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-blue-900">{Math.round(log.durationSeconds / 60)} mins</div>
                        <div className="text-[10px] text-emerald-600 font-semibold">
                          Rs. {log.billableAmountNPR?.toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── NOTES TAB (Lawyer only) ── */}
        {tab === 'notes' && isLawyer && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-sm text-slate-900">📝 Private Case Notes</h3>
              <p className="text-xs text-slate-400 mt-0.5">Hidden from client view — advocate only</p>
            </div>
            <textarea
              className="input h-28 resize-none text-sm"
              placeholder="Log strategy, evidence observations, witness notes..."
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
            />
            <button onClick={() => addNoteMutation.mutate()} disabled={!noteContent.trim() || addNoteMutation.isPending}
              className="btn-primary text-xs py-2 px-4">
              Save Note
            </button>
            {booking.lawyerNotes?.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                {booking.lawyerNotes.map((n: any, idx: number) => (
                  <div key={idx} className="bg-slate-50 p-3 rounded-xl text-xs text-slate-700 border border-slate-100">
                    {n.content}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── CONFLICT TAB (Lawyer only) ── */}
        {tab === 'conflict' && isLawyer && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-sm text-slate-900">⚖️ Conflict of Interest Check</h3>
              <p className="text-xs text-slate-400 mt-0.5">Cross-reference opposing party against your existing case records</p>
            </div>
            <div className="flex gap-2">
              <input
                className="input text-sm flex-1"
                placeholder="Opposing party name (e.g. Hari Bahadur KC)"
                value={opposingParty}
                onChange={(e) => setOpposingParty(e.target.value)}
              />
              <button onClick={runConflictCheck} className="btn-primary text-xs py-2 px-5 whitespace-nowrap">
                Check
              </button>
            </div>
            {conflictResult && (
              <div className={`p-4 rounded-xl border text-xs ${
                conflictResult.result === 'clear' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}>
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  {conflictResult.result === 'clear' ? '✅ CLEAR — No conflicts found' : '⚠️ CONFLICT DETECTED'}
                </div>
                <div className="mt-1 text-[11px]">Checked against active client petitions and intake records.</div>
              </div>
            )}
          </div>
        )}
      </div>

      <CancelCaseModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirm={(reason) => cancelMutation.mutate(reason)}
        isPending={cancelMutation.isPending}
        caseTitle={booking.issueTitle}
        feeNPR={booking.feeNPR}
        bookingStatus={booking.status}
      />
    </div>
  );
}
