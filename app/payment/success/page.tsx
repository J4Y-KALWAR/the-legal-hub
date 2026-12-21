'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, AlertCircle, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { paymentApi } from '@/lib/api';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [status, setStatus] = useState<'verifying' | 'verified' | 'error'>('verifying');
  const [message, setMessage] = useState('Verifying your eSewa payment...');
  const [txn, setTxn] = useState<any>(null);

  useEffect(() => {
    const dataParam = searchParams.get('data');
    const bookingIdParam = searchParams.get('bookingId') || undefined;

    if (!dataParam) {
      setStatus('error');
      setMessage('Missing verification payload from eSewa.');
      return;
    }

    paymentApi
      .esewaVerify(dataParam, bookingIdParam)
      .then((res) => {
        setTxn(res.data?.data);
        setStatus('verified');
        setMessage(res.data?.message || 'eSewa payment verified. Funds held safely in escrow.');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Could not verify eSewa payment.');
      });
  }, [searchParams]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm max-w-md w-full p-8 text-center space-y-5">
        {status === 'verifying' && (
          <>
            <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mx-auto" />
            <h1 className="text-lg font-black text-slate-900">Verifying eSewa Payment</h1>
            <p className="text-xs text-slate-500">{message}</p>
          </>
        )}

        {status === 'verified' && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900">Payment Verified!</h1>
              <p className="text-xs text-slate-500 mt-1">{message}</p>
            </div>

            {txn && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-left space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Gateway</span>
                  <span className="font-bold text-emerald-700">eSewa (Escrow Held)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount Paid</span>
                  <span className="font-black text-blue-900">Rs. {Number(txn.amount || 0).toLocaleString('en-IN')}</span>
                </div>
                {txn.gatewayTransactionId && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Reference Code</span>
                    <span className="font-mono text-slate-700">{txn.gatewayTransactionId}</span>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-700 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Protected in Platform Escrow</span>
            </div>

            {txn?.bookingId ? (
              <button
                onClick={() => router.push(`/client/bookings/${txn.bookingId}`)}
                className="w-full btn-primary text-xs py-3 flex items-center justify-center gap-1.5"
              >
                <span>Open Case Room</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <Link href="/client/dashboard" className="w-full btn-primary text-xs py-3 block">
                Go to Client Dashboard
              </Link>
            )}
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto">
              <AlertCircle className="w-8 h-8 text-rose-600" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900">Verification Failed</h1>
              <p className="text-xs text-slate-500 mt-1">{message}</p>
            </div>
            <Link href="/client/dashboard" className="w-full btn-secondary text-xs py-2.5 block">
              Return to Client Dashboard
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <PaymentSuccessContent />
    </Suspense>
  );
}
