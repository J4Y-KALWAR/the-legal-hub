'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { useState } from 'react';
import { format } from 'date-fns';
import Link from 'next/link';
import { ArrowLeft, ShieldAlert } from 'lucide-react';

export default function AdminDisputesPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('open');
  const [resolving, setResolving] = useState<{ id: string; bookingId: string } | null>(null);
  const [form, setForm] = useState({ resolution: '', action: 'REFUND_CLIENT' });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-disputes-queue', statusFilter],
    queryFn: () => adminApi.disputes(statusFilter).then((r) => r.data),
  });

  const resolveMutation = useMutation({
    mutationFn: ({ id }: { id: string }) => adminApi.resolveDispute(id, form),
    onSuccess: () => {
      toast.success('Dispute resolved successfully!');
      qc.invalidateQueries({ queryKey: ['admin-disputes-queue'] });
      setResolving(null);
      setForm({ resolution: '', action: 'REFUND_CLIENT' });
    },
    onError: () => toast.error('Failed to resolve dispute'),
  });

  const ACTIONS = [
    { value: 'REFUND_CLIENT', label: '💰 Refund Escrow to Client' },
    { value: 'RELEASE_TO_LAWYER', label: '⚖️ Release Escrow to Advocate' },
    { value: 'DISMISS', label: '🚫 Dismiss Dispute Without Action' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-slate-950 text-white px-4 sm:px-6 py-6 border-b border-slate-800">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin/dashboard" className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-xl font-black">🚨 Platform Dispute & Arbitration Desk</h1>
              <p className="text-xs text-slate-400">Review missed consultations, user grievances, and release escrow funds</p>
            </div>
          </div>
          <Link href="/admin/dashboard" className="btn-secondary text-xs">
            Back to Dashboard
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex gap-2">
          {['open', 'under_review', 'resolved', 'dismissed'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                statusFilter === s ? 'bg-blue-900 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <div key={i} className="card animate-pulse h-28" />)}
          </div>
        ) : data?.data?.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400">
            No {statusFilter.replace('_', ' ')} disputes found.
          </div>
        ) : (
          <div className="space-y-4">
            {data?.data?.map((dispute: any) => (
              <div key={dispute._id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900">{dispute.reason}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 uppercase">
                      {dispute.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{dispute.description}</p>
                  <div className="text-[11px] text-slate-400 space-y-0.5 pt-1">
                    <div>Client: {dispute.raisedByClientId?.name || 'Client'} ({dispute.raisedByClientId?.email})</div>
                    <div>Booking ID: {dispute.bookingId?._id || dispute.bookingId}</div>
                  </div>
                  {dispute.resolution && (
                    <div className="mt-2 text-xs bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-emerald-800">
                      <strong>Resolution:</strong> {dispute.resolution}
                    </div>
                  )}
                </div>

                {dispute.status === 'open' && (
                  <button
                    onClick={() => setResolving({ id: dispute._id, bookingId: dispute.bookingId?._id || dispute.bookingId })}
                    className="btn-primary text-xs py-2 px-4 whitespace-nowrap"
                  >
                    Resolve Dispute
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {resolving && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl">
            <h3 className="font-bold text-base text-slate-900">⚖️ Arbitrate Case Dispute</h3>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">Arbitration Action</label>
              <div className="space-y-1.5">
                {ACTIONS.map((a) => (
                  <label
                    key={a.value}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                      form.action === a.value ? 'border-blue-700 bg-blue-50 text-blue-900 font-bold' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name="action"
                      value={a.value}
                      checked={form.action === a.value}
                      onChange={(e) => setForm({ ...form, action: e.target.value })}
                    />
                    <span>{a.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Arbitration Notes</label>
              <textarea
                className="input h-24 resize-none text-xs"
                placeholder="State reason and finding..."
                value={form.resolution}
                onChange={(e) => setForm({ ...form, resolution: e.target.value })}
              />
            </div>

            <div className="flex gap-2">
              <button onClick={() => setResolving(null)} className="btn-secondary text-xs flex-1">
                Cancel
              </button>
              <button
                onClick={() => resolveMutation.mutate({ id: resolving.id })}
                disabled={!form.resolution || resolveMutation.isPending}
                className="btn-primary text-xs flex-1"
              >
                Confirm Resolution
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
