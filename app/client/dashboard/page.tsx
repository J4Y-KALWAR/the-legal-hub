'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { bookingApi, emergencyApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import {
  Calendar, MessageSquare, ArrowRight, Siren, X,
  CheckCircle2, Clock, FileText, Search, ChevronDown, AlertCircle,
  Phone, XCircle
} from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import AnnouncementBanner from '@/components/AnnouncementBanner';
import CancelCaseModal from '@/components/CancelCaseModal';
import { NEPAL_DISTRICTS } from '@/lib/nepal-districts';

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  completed: 'bg-emerald-100 text-emerald-800',
  declined: 'bg-red-100 text-red-700',
  cancelled: 'bg-slate-100 text-slate-600',
};

const STATUS_LABEL: Record<string, string> = {
  pending: '⏳ Waiting for Advocate',
  confirmed: '✅ Accepted — Chat Open',
  completed: '🏁 Completed',
  declined: '❌ Declined',
  cancelled: '🚫 Cancelled',
};

export default function ClientDashboard() {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const [showSosModal, setShowSosModal] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<any>(null);

  const [sosForm, setSosForm] = useState({
    emergencyType: 'Police Custody',
    locationDistrict: 'Kathmandu',
    policeStation: '',
    details: '',
    clientPhone: user?.phone || '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['client-bookings'],
    queryFn: () => bookingApi.list({}).then((r) => r.data),
  });

  const { data: mySosData } = useQuery({
    queryKey: ['my-emergency-requests'],
    queryFn: () => emergencyApi.myRequests().then((r) => r.data?.data || []),
    refetchInterval: 10000,
  });

  const sosMutation = useMutation({
    mutationFn: (payload: any) => emergencyApi.broadcast(payload),
    onSuccess: () => {
      toast.success('SOS Broadcasted! Advocates in your district have been alerted.');
      setShowSosModal(false);
      qc.invalidateQueries({ queryKey: ['my-emergency-requests'] });
      setSosForm((f) => ({ ...f, details: '', policeStation: '' }));
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to send SOS'),
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => bookingApi.cancel(id, reason),
    onSuccess: (res) => {
      toast.success(
        res.data?.settlement === 'refunded'
          ? 'Booking cancelled before advocate acceptance. Payment refunded to your account.'
          : 'Running case cancelled. Fee released to advocate.'
      );
      setCancelTarget(null);
      qc.invalidateQueries({ queryKey: ['client-bookings'] });
      qc.invalidateQueries({ queryKey: ['lawyer-desk-bookings'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to cancel case'),
  });

  const handleSosSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sosForm.details.trim()) return toast.error('Please describe the situation.');
    if (sosForm.clientPhone.length !== 10) return toast.error('Phone number must be exactly 10 digits.');
    sosMutation.mutate(sosForm);
  };

  const bookings = data?.data || [];
  const active = bookings.filter((b: any) => ['pending', 'confirmed'].includes(b.status));
  const past = bookings.filter((b: any) => ['completed', 'declined', 'cancelled'].includes(b.status));
  const activeSos = (mySosData || []).filter((s: any) => s.status !== 'resolved' && s.status !== 'cancelled');

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* ── Header ── */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-5 shadow-sm">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-black text-slate-900">
              👋 Hello, {user?.name?.split(' ')[0] || 'Client'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">Your legal cases & consultations</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSosModal(true)}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold px-3 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5"
            >
              <Siren className="w-4 h-4" />
              <span className="hidden sm:inline">Emergency SOS</span>
            </button>
            <Link
              href="/client/search"
              className="btn-primary text-xs flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              Find Advocate
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <AnnouncementBanner role="client" />

        {/* Active SOS Alert */}
        {activeSos.length > 0 && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
            <Siren className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-sm text-rose-800">SOS Active — Advocates Notified</div>
              <div className="text-xs text-rose-600 mt-0.5">{activeSos[0]?.emergencyType} • {activeSos[0]?.locationDistrict}</div>
            </div>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 text-center shadow-sm">
            <div className="text-2xl font-black text-blue-900">{active.length}</div>
            <div className="text-[11px] text-slate-500 mt-0.5 font-medium">Active Cases</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 text-center shadow-sm">
            <div className="text-2xl font-black text-emerald-700">
              {bookings.filter((b: any) => b.status === 'completed').length}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 font-medium">Completed</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 text-center shadow-sm">
            <div className="text-2xl font-black text-slate-800">{bookings.length}</div>
            <div className="text-[11px] text-slate-500 mt-0.5 font-medium">Total Bookings</div>
          </div>
        </div>

        {/* Active / Pending Bookings */}
        <div>
          <h2 className="text-sm font-extrabold text-slate-800 mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-900" /> Active Consultations
          </h2>

          {isLoading ? (
            <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center text-xs text-slate-400">Loading...</div>
          ) : active.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-10 text-center space-y-3">
              <FileText className="w-8 h-8 text-slate-200 mx-auto" />
              <p className="text-sm font-semibold text-slate-500">No active consultations</p>
              <Link href="/client/search" className="btn-primary text-xs inline-flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" /> Find an Advocate
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {active.map((b: any) => (
                <div key={b._id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:border-blue-300 transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-slate-900 truncate">{b.issueTitle}</div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Advocate: <strong>{b.lawyerId?.name || '—'}</strong>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {b.scheduledAt ? format(new Date(b.scheduledAt), 'dd MMM yyyy, h:mm a') : 'TBD'}
                      </div>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS_STYLES[b.status]}`}>
                      {STATUS_LABEL[b.status] || b.status}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {b.status === 'confirmed' ? (
                      <Link
                        href={`/client/bookings/${b._id}`}
                        className="flex-1 btn-primary text-xs py-2 text-center flex items-center justify-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Open Chat & Case Room
                      </Link>
                    ) : (
                      <Link
                        href={`/client/bookings/${b._id}`}
                        className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs py-2 rounded-xl font-semibold text-center flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <ArrowRight className="w-3.5 h-3.5" /> View Request
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => setCancelTarget(b)}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>{b.status === 'pending' ? 'Cancel Request' : 'Cancel Running Case'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Past Bookings */}
        {past.length > 0 && (
          <div>
            <h2 className="text-sm font-extrabold text-slate-800 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Past Consultations
            </h2>
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100">
              {past.map((b: any) => (
                <div key={b._id} className="p-4 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-xs text-slate-800 truncate">{b.issueTitle}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {b.lawyerId?.name || '—'} • {b.scheduledAt ? format(new Date(b.scheduledAt), 'dd MMM yyyy') : 'TBD'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_STYLES[b.status]}`}>
                      {b.status}
                    </span>
                    <Link href={`/client/bookings/${b._id}`} className="text-blue-900 hover:underline text-xs font-semibold">
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Document Promo */}
        <div className="bg-gradient-to-r from-blue-950 to-indigo-900 rounded-2xl p-5 text-white flex items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-blue-300 mb-1">✨ Free Tool</div>
            <div className="font-black text-sm">AI Legal Document Generator</div>
            <div className="text-xs text-blue-200 mt-0.5">Create legal notices, rental agreements & more instantly</div>
          </div>
          <Link href="/client/document-generator" className="bg-white text-blue-900 font-bold text-xs px-4 py-2.5 rounded-xl hover:bg-blue-50 transition-colors whitespace-nowrap">
            Generate →
          </Link>
        </div>
      </div>

      {/* ── Emergency SOS Modal ── */}
      {showSosModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-4" onClick={() => setShowSosModal(false)}>
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="bg-rose-600 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <Siren className="w-5 h-5" />
                <span className="font-black text-sm">Emergency Legal SOS</span>
              </div>
              <button onClick={() => setShowSosModal(false)} className="text-white/80 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSosSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Emergency Type</label>
                <select
                  className="input text-sm"
                  value={sosForm.emergencyType}
                  onChange={(e) => setSosForm({ ...sosForm, emergencyType: e.target.value })}
                >
                  <option>Police Custody (प्रहरी हिरासत)</option>
                  <option>Urgent Bail Hearing (तत्काल धरौटी)</option>
                  <option>Unlawful Detention (गैरकानूनी थुना)</option>
                  <option>Domestic Violence / Harassment (घरेलु हिंसा)</option>
                  <option>Search / Seizure (तलासी तथा जफत)</option>
                  <option>Other Urgent Legal Aid (अन्य आपतकालीन)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">District (जिल्ला)</label>
                  <select
                    className="input text-sm"
                    value={sosForm.locationDistrict}
                    onChange={(e) => setSosForm({ ...sosForm, locationDistrict: e.target.value })}
                  >
                    {NEPAL_DISTRICTS.map((d) => (
                      <option key={d.value} value={d.value}>{d.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Police Station / Thana</label>
                  <input
                    className="input text-sm"
                    placeholder="e.g. Singhadurbar"
                    value={sosForm.policeStation}
                    onChange={(e) => setSosForm({ ...sosForm, policeStation: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Contact Phone
                  <span className={`ml-2 text-[10px] font-mono px-1.5 py-0.5 rounded-full ${sosForm.clientPhone.length === 10 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {sosForm.clientPhone.length}/10
                  </span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    className="input text-sm pl-9"
                    placeholder="98XXXXXXXX"
                    value={sosForm.clientPhone}
                    onChange={(e) => setSosForm({ ...sosForm, clientPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Situation Details</label>
                <textarea
                  className="input h-24 resize-none text-sm"
                  placeholder="Briefly describe: who is held, charges cited, exact location..."
                  value={sosForm.details}
                  onChange={(e) => setSosForm({ ...sosForm, details: e.target.value })}
                  required
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button type="button" onClick={() => setShowSosModal(false)} className="btn-secondary flex-1 text-sm">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sosMutation.isPending}
                  className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Siren className="w-4 h-4" />
                  {sosMutation.isPending ? 'Sending...' : 'Broadcast SOS'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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
