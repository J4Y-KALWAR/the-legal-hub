'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Upload, CheckCircle, AlertCircle, ArrowLeft, ShieldCheck, FileText, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { fileApi } from '@/lib/api';

const BACKEND_ORIGIN = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

export default function LawyerOnboardingPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [files, setFiles] = useState<{ barId?: File; nationalId?: File; license?: File }>({});
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const { data: myKycData } = useQuery({
    queryKey: ['my-kyc-profile'],
    queryFn: () => fileApi.myKyc().then((r) => r.data?.data),
  });

  const existingDocs = myKycData?.kycDocuments || {};

  const handleSubmit = async () => {
    if (!files.barId && !files.nationalId && !files.license) {
      return toast.error('Please select at least one document to upload.');
    }
    setLoading(true);
    try {
      await fileApi.uploadKyc(files);
      toast.success('KYC documents uploaded! Sent to Admin verification queue.');
      qc.invalidateQueries({ queryKey: ['my-kyc-profile'] });
      qc.invalidateQueries({ queryKey: ['kyc-queue'] });
      router.push('/lawyer/dashboard');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to upload KYC documents');
    } finally {
      setLoading(false);
    }
  };

  const FileUpload = ({
    label,
    field,
    existingUrl,
    required,
  }: {
    label: string;
    field: 'barId' | 'nationalId' | 'license';
    existingUrl?: string;
    required?: boolean;
  }) => (
    <div
      className={`border-2 border-dashed rounded-xl p-5 text-center transition-colors ${
        files[field]
          ? 'border-emerald-400 bg-emerald-50'
          : existingUrl
          ? 'border-blue-300 bg-blue-50/40'
          : 'border-slate-300 hover:border-blue-400 bg-white'
      }`}
    >
      <label className="cursor-pointer block">
        {files[field] ? (
          <div className="flex flex-col items-center gap-1.5 text-emerald-700">
            <CheckCircle className="h-7 w-7" />
            <span className="font-bold text-xs">{files[field]!.name}</span>
            <span className="text-[10px] text-emerald-600 underline">Click to replace file</span>
          </div>
        ) : existingUrl ? (
          <div className="flex flex-col items-center gap-1.5 text-blue-800">
            <FileText className="h-7 w-7" />
            <span className="font-bold text-xs">{label} (On File)</span>
            <span className="text-[10px] text-blue-600 underline">Click to upload a new file</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-slate-400">
            <Upload className="h-7 w-7" />
            <span className="font-semibold text-xs text-slate-700">
              {label} {required && <span className="text-rose-500">*</span>}
            </span>
            <span className="text-[10px] text-slate-400">PDF, JPG, PNG (Max 10MB)</span>
          </div>
        )}
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setFiles((prev) => ({ ...prev, [field]: f }));
          }}
        />
      </label>
      {existingUrl && !files[field] && (
        <a
          href={`${BACKEND_ORIGIN}${existingUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline mt-2"
        >
          <ExternalLink className="w-3 h-3" /> View uploaded file
        </a>
      )}
    </div>
  );

  const hasRequiredDocs = Boolean((files.barId || existingDocs.barIdDocUrl) && (files.nationalId || existingDocs.nationalIdUrl));
  const hasNewUploads = Boolean(files.barId || files.nationalId || files.license);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <Link href="/lawyer/dashboard" className="inline-flex items-center gap-1.5 text-xs text-blue-900 font-semibold mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Advocate Desk
          </Link>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Advocate Verification (KYC)</h1>
          <p className="text-xs text-slate-500">
            Upload your Nepal Bar Council credentials for administrative verification.
          </p>
        </div>

        {/* Current KYC Status Banner */}
        {myKycData?.kycStatus && (
          <div
            className={`rounded-2xl border p-4 text-xs flex items-start gap-2.5 ${
              myKycData.kycStatus === 'verified'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : myKycData.kycStatus === 'rejected' || myKycData.kycStatus === 'more_info_required'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold uppercase tracking-wide">
                Status: {myKycData.kycStatus.replace(/_/g, ' ')}
              </div>
              {myKycData.kycAdminNotes && (
                <div className="mt-1 text-[11px]">
                  <strong>Admin Notes:</strong> {myKycData.kycAdminNotes}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Steps Tracker */}
        <div className="flex items-center justify-center gap-3">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                  step >= s ? 'bg-blue-900 text-white' : 'bg-slate-200 text-slate-500'
                }`}
              >
                {s}
              </div>
              {s < 2 && <div className={`w-12 h-1 rounded ${step > s ? 'bg-blue-900' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-bold text-sm text-slate-900">Step 1: Upload Credentials</h2>
                <p className="text-xs text-slate-500">Bar Council Enrollment ID &amp; National ID required.</p>
              </div>

              <div className="space-y-3">
                <FileUpload
                  label="Nepal Bar Council ID Certificate"
                  field="barId"
                  existingUrl={existingDocs.barIdDocUrl}
                  required
                />
                <FileUpload
                  label="Nepali Citizenship / National ID"
                  field="nationalId"
                  existingUrl={existingDocs.nationalIdUrl}
                  required
                />
                <FileUpload
                  label="Advocate Practice License (optional)"
                  field="license"
                  existingUrl={existingDocs.licenseDocUrl}
                />
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Admin audits are completed within 24 hours. Your profile badge will update to <strong>Verified</strong> upon approval.
                </span>
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!hasRequiredDocs || !hasNewUploads}
                className="w-full btn-primary text-xs py-2.5 font-bold"
              >
                Review &amp; Continue &rarr;
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="font-bold text-sm text-slate-900">Step 2: Review &amp; Submit</h2>
                <p className="text-xs text-slate-500">Confirm the documents you are submitting for admin verification.</p>
              </div>

              <div className="space-y-2">
                {files.barId && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs flex items-center gap-2 text-emerald-800">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-bold">Bar Council ID</div>
                      <div className="text-[11px] text-emerald-600">{files.barId.name}</div>
                    </div>
                  </div>
                )}
                {files.nationalId && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs flex items-center gap-2 text-emerald-800">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-bold">National ID / Citizenship</div>
                      <div className="text-[11px] text-emerald-600">{files.nationalId.name}</div>
                    </div>
                  </div>
                )}
                {files.license && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs flex items-center gap-2 text-emerald-800">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div>
                      <div className="font-bold">Advocate Practice License</div>
                      <div className="text-[11px] text-emerald-600">{files.license.name}</div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-2">
                <button onClick={() => setStep(1)} disabled={loading} className="btn-secondary text-xs flex-1">
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn-primary text-xs flex-1"
                >
                  {loading ? 'Uploading...' : 'Submit Documents'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
