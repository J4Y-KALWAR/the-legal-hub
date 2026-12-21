'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, RotateCcw, X, XCircle } from 'lucide-react';

interface CancelCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isPending: boolean;
  caseTitle?: string;
  feeNPR?: number;
  bookingStatus?: string;
}

/**
 * Shared confirmation modal for cancelling a case from Client or Advocate portals.
 * - Pending (before advocate accepts): informs user payment will be refunded to client.
 * - Confirmed (after advocate accepted): informs user fee will be released to advocate.
 */
export default function CancelCaseModal({
  isOpen,
  onClose,
  onConfirm,
  isPending,
  caseTitle,
  feeNPR,
  bookingStatus = 'confirmed',
}: CancelCaseModalProps) {
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!isOpen) setReason('');
  }, [isOpen]);

  if (!isOpen) return null;

  const isBeforeAcceptance = bookingStatus === 'pending';
  const feeText = feeNPR ? `Rs. ${feeNPR.toLocaleString('en-IN')}` : 'the consultation fee';

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-rose-600 px-5 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5" />
            <span className="font-black text-sm">
              {isBeforeAcceptance ? 'Cancel Booking Request' : 'Cancel Running Case'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {caseTitle && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
              <div className="text-[10px] font-bold uppercase text-slate-400">Case</div>
              <div className="text-xs font-bold text-slate-900 truncate">{caseTitle}</div>
            </div>
          )}

          {isBeforeAcceptance ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-emerald-900">
              <RotateCcw className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong>Full Refund to Client:</strong> The advocate has not accepted this booking yet.
                Cancelling now will close the request and <strong>refund {feeText} back to the client</strong>.
              </div>
            </div>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong>Non-refundable settlement:</strong> Because the advocate has already accepted this case,
                cancelling will immediately close it and{' '}
                <strong>release {feeText} to the advocate</strong> (minus platform commission).
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Reason for cancellation (optional)
            </label>
            <textarea
              className="input h-20 resize-none text-xs"
              placeholder="Briefly mention why you are cancelling..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="btn-secondary flex-1 text-xs py-2.5"
            >
              Keep {isBeforeAcceptance ? 'Request' : 'Case Running'}
            </button>
            <button
              type="button"
              onClick={() => onConfirm(reason.trim())}
              disabled={isPending}
              className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition-colors shadow-sm disabled:opacity-50"
            >
              {isPending
                ? 'Cancelling...'
                : isBeforeAcceptance
                ? 'Cancel & Refund Client'
                : 'Cancel Case & Pay Advocate'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
