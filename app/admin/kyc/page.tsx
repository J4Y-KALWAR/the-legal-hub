'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import toast from 'react-hot-toast';
import {
  CheckCircle, XCircle, Info, ExternalLink, ArrowLeft,
  Eye, FileText, AlertTriangle, X, ShieldCheck, Phone, Scale
} from 'lucide-react';
import Link from 'next/link';

const BACKEND_ORIGIN = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

interface PreviewDoc {
  lawyerId: string;
  lawyerName: string;
  barCouncilId: string;
  kycStatus: string;
  docLabel: string;
  docUrl: string;
}

function buildDocUrl(path?: string) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
}

function isPdfUrl(url: string) {
  return /\.pdf(\?|$)/i.test(url);
}

export default function AdminKycPage() {
  const qc = useQueryClient();
  const [status, setStatus] = useState<'pending' | 'verified' | 'rejected' | 'more_info_required'>('pending');
  const [rejectModal, setRejectModal] = useState<{ id: string; type: 'reject' | 'info' } | null>(null);
  const [reason, setReason] = useState('');
  const [previewDoc, setPreviewDoc] = useState<PreviewDoc | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['kyc-queue', status],
    queryFn: () => adminApi.kycQueue(status).then((r) => r.data),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => adminApi.approveKyc(id),
    onSuccess: () => {
      toast.success('Advocate approved and verified!');
      setPreviewDoc(null);
      qc.invalidateQueries({ queryKey: ['kyc-queue'] });
    },
    onError: () => toast.error('Failed to approve advocate'),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, type }: { id: string; type: 'reject' | 'info' }) =>
      type === 'reject' ? adminApi.rejectKyc(id, reason) : adminApi.requestKycInfo(id, reason),
    onSuccess: (_, { type }) => {
      toast.success(type === 'reject' ? 'Advocate KYC rejected' : 'More information requested');
      qc.invalidateQueries({ queryKey: ['kyc-queue'] });
      setRejectModal(null);
      setPreviewDoc(null);
      setReason('');
    },
    onError: () => toast.error('Action failed'),
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-slate-950 text-white px-4 sm:px-6 py-6 border-b border-slate-800">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin/dashboard" className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-xl font-black">⚖️ Nepal Bar Council KYC Verification Queue</h1>
              <p className="text-xs text-slate-400">Inspect uploaded Bar Council &amp; National ID documents before approving</p>
            </div>
          </div>
          <Link href="/admin/dashboard" className="btn-secondary text-xs">
            Back to Command Center
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Status Tabs */}
        <div className="flex flex-wrap gap-2">
          {(['pending', 'verified', 'rejected', 'more_info_required'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase tracking-wider ${
                status === s ? 'bg-blue-900 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {s.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card animate-pulse h-28" />
            ))}
          </div>
        ) : data?.data?.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400">
            No advocates found in {status.replace(/_/g, ' ')} status.
          </div>
        ) : (
          <div className="space-y-4">
            {data?.data?.map((lawyer: any) => {
              const docs = [
                { key: 'barIdDocUrl', label: 'Bar Council ID Certificate', url: lawyer.kycDocuments?.barIdDocUrl },
                { key: 'nationalIdUrl', label: 'Citizenship / National ID', url: lawyer.kycDocuments?.nationalIdUrl },
                { key: 'licenseDocUrl', label: 'Practice License', url: lawyer.kycDocuments?.licenseDocUrl },
              ];
              const uploadedCount = docs.filter((d) => Boolean(d.url)).length;
              const canReview = status === 'pending' || status === 'more_info_required';

              return (
                <div key={lawyer._id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
                  {/* Top Summary + Action Buttons */}
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-900 font-black flex items-center justify-center shrink-0">
                          {lawyer.userId?.name?.replace('Adv. ', '').charAt(0) || 'A'}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-base text-slate-900">{lawyer.userId?.name}</h3>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              uploadedCount > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {uploadedCount}/3 Documents Uploaded
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 font-mono mt-0.5 flex flex-wrap items-center gap-2">
                            <span>Bar ID: <strong>{lawyer.barCouncilId}</strong></span>
                            {lawyer.licenseNumber && (
                              <>
                                <span>•</span>
                                <span>License: <strong>{lawyer.licenseNumber}</strong></span>
                              </>
                            )}
                            <span>•</span>
                            <span>{lawyer.userId?.email}</span>
                            {lawyer.userId?.phone && (
                              <>
                                <span>•</span>
                                <span className="inline-flex items-center gap-1">
                                  <Phone className="w-3 h-3" /> {lawyer.userId.phone}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-600 pt-2">
                        <div><span className="text-slate-400">District:</span> {lawyer.district || 'Kathmandu'}</div>
                        <div><span className="text-slate-400">Experience:</span> {lawyer.yearsExperience || 0} Years</div>
                        <div><span className="text-slate-400">Base Fee:</span> Rs. {Number(lawyer.consultationFee || 0).toLocaleString('en-IN')}</div>
                        <div><span className="text-slate-400">Practice:</span> {lawyer.practiceAreas?.slice(0, 2).join(', ') || 'General'}</div>
                      </div>

                      {lawyer.courtsJurisdiction?.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 pt-1">
                          <Scale className="w-3.5 h-3.5 text-slate-400" />
                          <span>Jurisdiction:</span>
                          {lawyer.courtsJurisdiction.map((c: string) => (
                            <span key={c} className="bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded-full">
                              {c}
                            </span>
                          ))}
                        </div>
                      )}

                      {lawyer.bio && (
                        <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-3 border border-slate-100">
                          {lawyer.bio}
                        </p>
                      )}

                      {lawyer.kycAdminNotes && (
                        <div className="text-xs bg-amber-50 p-2.5 rounded-xl border border-amber-200 text-amber-900">
                          <strong>Audit Notes:</strong> {lawyer.kycAdminNotes}
                        </div>
                      )}
                    </div>

                    {canReview && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          onClick={() => approveMutation.mutate(lawyer._id)}
                          disabled={approveMutation.isPending}
                          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => { setRejectModal({ id: lawyer._id, type: 'info' }); setReason(''); }}
                          className="bg-amber-500 hover:bg-amber-400 text-white font-bold text-xs px-3 py-2.5 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <Info className="w-4 h-4" />
                          <span>Need Info</span>
                        </button>
                        <button
                          onClick={() => { setRejectModal({ id: lawyer._id, type: 'reject' }); setReason(''); }}
                          className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-3 py-2.5 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Reject</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Submitted KYC Documents Inspection Panel */}
                  <div className="border-t border-slate-100 pt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-blue-900" />
                        <span>Submitted Verification Documents</span>
                      </h4>
                      {uploadedCount === 0 && (
                        <span className="text-[11px] font-semibold text-amber-700 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          No scanned files uploaded yet — use &ldquo;Need Info&rdquo; to request uploads
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {docs.map((doc) => {
                        const fullUrl = buildDocUrl(doc.url);
                        const isImg = fullUrl && !isPdfUrl(fullUrl);
                        return (
                          <div
                            key={doc.key}
                            className={`rounded-xl border p-3.5 flex flex-col justify-between gap-3 ${
                              fullUrl
                                ? 'border-slate-200 bg-slate-50/70'
                                : 'border-dashed border-slate-200 bg-slate-50/30 opacity-75'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                                fullUrl ? 'bg-blue-100 text-blue-900' : 'bg-slate-200 text-slate-400'
                              }`}>
                                <FileText className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-xs text-slate-900">{doc.label}</div>
                                <div className={`text-[10px] font-semibold mt-0.5 ${
                                  fullUrl ? 'text-emerald-700' : 'text-slate-400'
                                }`}>
                                  {fullUrl ? 'Uploaded & Ready to Inspect' : 'Not Uploaded'}
                                </div>
                              </div>
                            </div>

                            {isImg && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewDoc({
                                    lawyerId: lawyer._id,
                                    lawyerName: lawyer.userId?.name || 'Advocate',
                                    barCouncilId: lawyer.barCouncilId,
                                    kycStatus: lawyer.kycStatus,
                                    docLabel: doc.label,
                                    docUrl: fullUrl,
                                  })
                                }
                                className="w-full h-28 rounded-lg overflow-hidden border border-slate-200 bg-white group relative"
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={fullUrl}
                                  alt={doc.label}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                />
                                <span className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/35 transition-colors flex items-center justify-center">
                                  <span className="opacity-0 group-hover:opacity-100 bg-white text-slate-900 text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-sm flex items-center gap-1">
                                    <Eye className="w-3.5 h-3.5" /> Inspect
                                  </span>
                                </span>
                              </button>
                            )}

                            {fullUrl ? (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPreviewDoc({
                                      lawyerId: lawyer._id,
                                      lawyerName: lawyer.userId?.name || 'Advocate',
                                      barCouncilId: lawyer.barCouncilId,
                                      kycStatus: lawyer.kycStatus,
                                      docLabel: doc.label,
                                      docUrl: fullUrl,
                                    })
                                  }
                                  className="flex-1 bg-blue-900 hover:bg-blue-800 text-white text-[11px] font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5" /> View Document
                                </button>
                                <a
                                  href={fullUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors"
                                  title="Open in new tab"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            ) : (
                              <div className="text-[11px] text-slate-400 italic py-1">
                                No file submitted
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Document Viewer Modal */}
      {previewDoc && (
        <div
          className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-slate-950 text-white flex items-center justify-between gap-3">
              <div>
                <div className="font-black text-sm">{previewDoc.docLabel}</div>
                <div className="text-xs text-slate-400 font-mono">
                  {previewDoc.lawyerName} • Bar ID: {previewDoc.barCouncilId}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={previewDoc.docUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open Full Tab
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 overflow-auto p-4 flex items-center justify-center min-h-[420px]">
              {isPdfUrl(previewDoc.docUrl) ? (
                <iframe
                  src={previewDoc.docUrl}
                  title={previewDoc.docLabel}
                  className="w-full h-[65vh] rounded-xl border border-slate-200 bg-white"
                />
              ) : (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={previewDoc.docUrl}
                  alt={previewDoc.docLabel}
                  className="max-w-full max-h-[68vh] object-contain rounded-xl shadow-sm bg-white"
                />
              )}
            </div>

            {(previewDoc.kycStatus === 'pending' || previewDoc.kycStatus === 'more_info_required') && (
              <div className="px-5 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Verify that the document name &amp; Bar ID match <strong>{previewDoc.barCouncilId}</strong>.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setRejectModal({ id: previewDoc.lawyerId, type: 'info' });
                      setReason('');
                    }}
                    className="bg-amber-500 hover:bg-amber-400 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5"
                  >
                    <Info className="w-4 h-4" /> Need Info
                  </button>
                  <button
                    onClick={() => {
                      setRejectModal({ id: previewDoc.lawyerId, type: 'reject' });
                      setReason('');
                    }}
                    className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                  <button
                    onClick={() => approveMutation.mutate(previewDoc.lawyerId)}
                    disabled={approveMutation.isPending}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" /> Approve &amp; Verify
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl">
            <h3 className="font-bold text-base text-slate-900">
              {rejectModal.type === 'reject' ? 'Reject Advocate Verification' : 'Request Additional Documentation'}
            </h3>
            <textarea
              className="input h-28 resize-none text-xs"
              placeholder={rejectModal.type === 'reject' ? 'Specify reason for rejection...' : 'Specify what additional documents are needed from the advocate...'}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="flex gap-2">
              <button onClick={() => setRejectModal(null)} className="btn-secondary text-xs flex-1">
                Cancel
              </button>
              <button
                onClick={() => rejectMutation.mutate({ id: rejectModal.id, type: rejectModal.type })}
                disabled={!reason || rejectMutation.isPending}
                className="btn-primary text-xs flex-1"
              >
                Confirm Decision
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
