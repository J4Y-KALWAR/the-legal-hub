'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { bookingApi, lawyerApi, emergencyApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import { 
  Clock, Users, CheckCircle, TrendingUp, AlertCircle, ArrowRight, 
  ShieldCheck, Banknote, Calendar, Siren, Star, Award, X, Plus, Trash2, CheckCircle2, XCircle
} from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';
import toast from 'react-hot-toast';
import AnnouncementBanner from '@/components/AnnouncementBanner';
import CancelCaseModal from '@/components/CancelCaseModal';

const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function LawyerDashboard() {
  const { user } = useAuthStore();
  const qc = useQueryClient();

  const [activeTab, setActiveTab] = useState<'requests' | 'calendar' | 'sos'>('requests');
  const [courtBlockDate, setCourtBlockDate] = useState('');
  const [courtBlockReason, setCourtBlockReason] = useState('Supreme Court Division Bench Hearing');
  const [cancelTarget, setCancelTarget] = useState<any>(null);

  const { data: bookingsData } = useQuery({
    queryKey: ['lawyer-desk-bookings'],
    queryFn: () => bookingApi.list().then((r) => r.data),
  });

  const { data: analyticsData } = useQuery({
    queryKey: ['lawyer-analytics-mini'],
    queryFn: () => lawyerApi.analyticsMini().then((r) => r.data?.data),
  });

  const { data: calendarData } = useQuery({
    queryKey: ['lawyer-calendar-my'],
    queryFn: () => lawyerApi.getCalendar().then((r) => r.data?.data),
  });

  const { data: emergencyFeed } = useQuery({
    queryKey: ['emergency-feed'],
    queryFn: () => emergencyApi.feed().then((r) => r.data?.data || []),
    refetchInterval: 12000,
  });

  const blockDateMutation = useMutation({
    mutationFn: (data: any) => lawyerApi.blockDate(data),
    onSuccess: () => {
      toast.success('Court date blocked on your public calendar.');
      setCourtBlockDate('');
      qc.invalidateQueries({ queryKey: ['lawyer-calendar-my'] });
    },
    onError: () => toast.error('Failed to block date'),
  });

  const unblockDateMutation = useMutation({
    mutationFn: (idx: number) => lawyerApi.unblockDate(idx),
    onSuccess: () => {
      toast.success('Court date unblocked.');
      qc.invalidateQueries({ queryKey: ['lawyer-calendar-my'] });
    },
  });

  const respondSosMutation = useMutation({
    mutationFn: (sosId: string) => emergencyApi.respond(sosId),
    onSuccess: () => {
      toast.success('SOS accepted! Client has been notified of your immediate legal assistance.');
      qc.invalidateQueries({ queryKey: ['emergency-feed'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to accept SOS'),
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => bookingApi.cancel(id, reason),
    onSuccess: (res) => {
      toast.success(
        res.data?.settlement === 'refunded'
          ? 'Pending request cancelled. Payment refunded to client.'
          : 'Running case cancelled. Consultation fee credited to your earnings.'
      );
      setCancelTarget(null);
      qc.invalidateQueries({ queryKey: ['lawyer-desk-bookings'] });
      qc.invalidateQueries({ queryKey: ['lawyer-earnings-summary'] });
      qc.invalidateQueries({ queryKey: ['client-bookings'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to cancel case'),
  });

  const bookings = bookingsData?.data || [];
  const pending = bookings.filter((b: any) => b.status === 'pending');
  const accepted = bookings.filter((b: any) => b.status === 'confirmed');
  const completed = bookings.filter((b: any) => b.status === 'completed');
  const activeSos = (emergencyFeed || []).filter((s: any) => s.status === 'broadcasted');

  const stats = analyticsData || {
    winSettlementRatio: '94%',
    totalConsultationHours: 24.5,
    satisfactionScore: 4.9,
    totalReviews: 18,
    activeCases: accepted.length,
    completedCases: completed.length,
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-blue-950 text-white px-4 sm:px-6 py-6 border-b border-slate-800">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">⚖️</span>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">Advocate Workspace Desk</h1>
            </div>
            <p className="text-xs text-indigo-300 mt-1">
              Welcome back, {user?.name || 'Advocate'} • Nepal Bar Council Verified Litigator
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/lawyer/onboarding"
              className="bg-indigo-900/60 hover:bg-indigo-900 text-indigo-200 border border-indigo-700 text-xs font-semibold px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>KYC Verification</span>
            </Link>
            <Link
              href="/lawyer/earnings"
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Banknote className="w-3.5 h-3.5" />
              <span>Earnings & Payouts</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* System Announcements */}
        <AnnouncementBanner role="lawyer" />

        {/* ── Case Outcome Analytics Mini-Widget ── */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-900" />
              <h3 className="font-extrabold text-sm text-slate-900">
                Case Outcome Analytics & Performance Metrics
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">Live Litigator Evaluation Index</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shrink-0">
                %
              </div>
              <div>
                <div className="text-xl font-black text-emerald-900">{stats.winSettlementRatio}</div>
                <div className="text-[11px] font-semibold text-emerald-700">Win / Settlement Ratio</div>
              </div>
            </div>

            <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-900 text-white font-black text-sm flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xl font-black text-blue-900">{stats.totalConsultationHours} hrs</div>
                <div className="text-[11px] font-semibold text-blue-700">Billable Hours Logged</div>
              </div>
            </div>

            <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white font-black text-sm flex items-center justify-center shrink-0">
                <Star className="w-5 h-5 fill-white" />
              </div>
              <div>
                <div className="text-xl font-black text-amber-900">{stats.satisfactionScore} / 5.0</div>
                <div className="text-[11px] font-semibold text-amber-700">Client Satisfaction</div>
              </div>
            </div>

            <div className="bg-purple-50/70 border border-purple-100 rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-900 text-white font-black text-sm flex items-center justify-center shrink-0">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xl font-black text-purple-900">{completed.length} Cases</div>
                <div className="text-[11px] font-semibold text-purple-700">Escrow Concluded</div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 text-xs font-bold">
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'requests'
                ? 'bg-blue-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span>📥</span>
            <span>Client Consultations Queue ({pending.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'calendar'
                ? 'bg-blue-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span>📅</span>
            <span>Availability Calendar & Court Dates</span>
          </button>
          <button
            onClick={() => setActiveTab('sos')}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'sos'
                ? 'bg-rose-700 text-white shadow-sm'
                : 'bg-white border border-rose-200 text-rose-800 hover:bg-rose-50'
            }`}
          >
            <span>🚨</span>
            <span>Emergency Legal Aid SOS ({activeSos.length})</span>
          </button>
        </div>

        {/* Tab 1: Client Request Queue & Scheduled Consultations */}
        {activeTab === 'requests' && (
          <div className="space-y-8">
            {/* Pending Requests Queue */}
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>Incoming Client Requests</span>
                <span className="text-xs bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">{pending.length}</span>
              </h2>

              {pending.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
                  No pending client consultation requests at the moment.
                </div>
              ) : (
                <div className="space-y-3">
                  {pending.map((b: any) => (
                    <div
                      key={b._id}
                      className="bg-white rounded-2xl border border-amber-300 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                            {b.serviceType}
                          </span>
                          <span className="text-xs text-slate-400">•</span>
                          <span className="text-xs text-slate-500">
                            Client: <strong>{b.clientId?.name || 'Client'}</strong>
                          </span>
                        </div>
                        <h3 className="font-bold text-sm text-slate-900">{b.issueTitle}</h3>
                        <p className="text-xs text-slate-600 line-clamp-1">{b.issueDescription}</p>
                        <div className="text-[11px] text-slate-400">
                          Proposed Slot: {b.scheduledAt ? format(new Date(b.scheduledAt), 'MMM dd, yyyy • h:mm a') : 'TBD'}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="text-right">
                          <div className="text-sm font-black text-slate-900">Rs. {b.feeNPR?.toLocaleString('en-IN')}</div>
                          <div className="text-[10px] text-emerald-600 font-semibold">Held in Escrow</div>
                        </div>
                        <Link
                          href={`/client/bookings/${b._id}`}
                          className="btn-primary text-xs py-2 px-4 whitespace-nowrap"
                        >
                          Review & Accept &rarr;
                        </Link>
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b)}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs py-2 px-3 rounded-xl font-bold flex items-center gap-1 transition-colors whitespace-nowrap"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel Request</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Active Upcoming Sessions */}
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>Upcoming Consultations</span>
                <span className="text-xs bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full">{accepted.length}</span>
              </h2>

              {accepted.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
                  No accepted sessions scheduled right now.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {accepted.map((b: any) => (
                    <div key={b._id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                            {b.serviceType}
                          </span>
                          <h3 className="font-bold text-sm text-slate-900 mt-1">{b.issueTitle}</h3>
                        </div>
                        <span className="text-xs font-mono font-bold text-slate-900">Rs. {Number(b.feeNPR || 0).toLocaleString('en-IN')}</span>
                      </div>

                      <div className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl space-y-1">
                        <div><strong>Client:</strong> {b.clientId?.name || 'Client'}</div>
                        <div><strong>Scheduled:</strong> {b.scheduledAt ? format(new Date(b.scheduledAt), 'MMM dd, yyyy • h:mm a') : 'TBD'}</div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/client/bookings/${b._id}`}
                          className="flex-1 btn-primary text-xs py-2 text-center flex items-center justify-center gap-1.5"
                        >
                          <span>Open Case Room, Stopwatch & Notes</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b)}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs py-2 px-3 rounded-xl font-bold flex items-center gap-1 transition-colors whitespace-nowrap"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel Running Case</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Availability Calendar & Court Block Out Dates */}
        {activeTab === 'calendar' && (
          <div className="space-y-6">
            {/* Court Block Form */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                    <span>🏛️</span> Block Out Court Appearance Dates
                  </h3>
                  <p className="text-xs text-slate-400">
                    Dates marked here will automatically be unavailable for client booking.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Pick Court Date:</label>
                  <input
                    type="date"
                    className="input text-xs"
                    value={courtBlockDate}
                    onChange={(e) => setCourtBlockDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Reason / Bench Matter:</label>
                  <input
                    className="input text-xs"
                    placeholder="e.g. Supreme Court Division Bench"
                    value={courtBlockReason}
                    onChange={(e) => setCourtBlockReason(e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      if (!courtBlockDate) return toast.error('Please pick a date to block');
                      blockDateMutation.mutate({ date: courtBlockDate, reason: courtBlockReason });
                    }}
                    disabled={blockDateMutation.isPending}
                    className="btn-primary text-xs py-2.5 px-4 w-full flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Block Court Date</span>
                  </button>
                </div>
              </div>

              {/* Currently Blocked Dates */}
              {calendarData?.blockedDates?.length > 0 && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="text-xs font-bold text-slate-700">Currently Blocked Court Dates:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {calendarData.blockedDates.map((b: any, idx: number) => (
                      <div
                        key={idx}
                        className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-bold text-rose-950">
                            {format(new Date(b.date), 'MMM dd, yyyy')}
                          </div>
                          <div className="text-[11px] text-rose-700">{b.reason || 'Court Duty'}</div>
                        </div>
                        <button
                          onClick={() => unblockDateMutation.mutate(idx)}
                          className="text-rose-600 hover:text-rose-900 p-1"
                          title="Unblock date"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Weekly Schedule Grid */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <span>🗓️</span> Weekly Working Hours & Slot Allocation
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-7 gap-3">
                {DAYS_OF_WEEK.map((dayName, dayIndex) => {
                  const scheduleItem = calendarData?.schedule?.find((s: any) => s.dayOfWeek === dayIndex);
                  const isDayActive = scheduleItem?.isActive !== false;

                  return (
                    <div
                      key={dayName}
                      className={`p-3 rounded-xl border text-center space-y-2 ${
                        isDayActive
                          ? 'bg-blue-50/50 border-blue-200 text-slate-800'
                          : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                      }`}
                    >
                      <div className="font-bold text-xs uppercase tracking-wide">{dayName}</div>
                      <div className="text-[11px] font-mono text-blue-900 font-semibold">
                        {isDayActive ? '10:00 - 17:00' : 'Off Duty'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {isDayActive ? '45m slots' : 'Closed'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Emergency Legal Aid SOS Broadcasts */}
        {activeTab === 'sos' && (
          <div className="space-y-4">
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 text-rose-900 space-y-1">
              <h3 className="font-black text-sm flex items-center gap-2 text-rose-800">
                <Siren className="w-4 h-4 animate-bounce" />
                <span>Urgent Nepal Legal Aid SOS Broadcast Network</span>
              </h3>
              <p className="text-xs leading-relaxed text-rose-950">
                Clients facing immediate police custody, unlawful detention, or midnight bail hearings broadcast here. Verified advocates can respond immediately.
              </p>
            </div>

            {emergencyFeed?.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400">
                No active emergency SOS requests broadcasted in your district.
              </div>
            ) : (
              <div className="space-y-3">
                {emergencyFeed.map((sos: any) => {
                  const isAssigned = sos.status === 'advocate_assigned';

                  return (
                    <div
                      key={sos._id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`w-3 h-3 rounded-full ${isAssigned ? 'bg-emerald-600' : 'bg-rose-600 animate-ping'}`} />
                          <h4 className="font-extrabold text-sm text-slate-900">
                            {sos.emergencyType}
                          </h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            isAssigned ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {sos.status.replace('_', ' ')}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 font-mono">
                          {format(new Date(sos.createdAt), 'MMM dd, h:mm a')}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs bg-slate-50 p-3 rounded-xl">
                        <div><strong>Client Name:</strong> {sos.clientName}</div>
                        <div><strong>District:</strong> {sos.locationDistrict}</div>
                        <div><strong>Police Station:</strong> {sos.policeStation || 'N/A'}</div>
                        <div><strong>Phone:</strong> {sos.clientPhone}</div>
                      </div>

                      <p className="text-xs text-slate-700 bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                        {sos.details}
                      </p>

                      <div className="pt-2 flex items-center justify-between">
                        {isAssigned ? (
                          <div className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Assigned to Advocate: {sos.assignedLawyerName}</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => respondSosMutation.mutate(sos._id)}
                            disabled={respondSosMutation.isPending}
                            className="bg-rose-700 hover:bg-rose-600 text-white font-bold text-xs py-2 px-4 rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
                          >
                            <Siren className="w-3.5 h-3.5" />
                            <span>Accept SOS & Call Client</span>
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
      </div>

      <CancelCaseModal
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={(reason) => cancelTarget && cancelMutation.mutate({ id: cancelTarget._id, reason })}
        isPending={cancelMutation.isPending}
        caseTitle={cancelTarget?.issueTitle}
        feeNPR={cancelTarget?.feeNPR}
        bookingStatus={cancelTarget?.status}
      />
    </div>
  );
}
