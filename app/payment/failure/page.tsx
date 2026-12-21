'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { XCircle, ArrowLeft } from 'lucide-react';

function PaymentFailureContent() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get('bookingId');

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-slate-50">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm max-w-md w-full p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto">
          <XCircle className="w-8 h-8 text-rose-600" />
        </div>
        <div>
          <h1 className="text-xl font-black text-slate-900">eSewa Payment Cancelled</h1>
          <p className="text-xs text-slate-500 mt-1">
            Your eSewa payment was not completed or was cancelled. No funds were charged.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {bookingId && (
            <Link href={`/client/bookings/${bookingId}`} className="btn-primary text-xs py-2.5">
              View Booking Details
            </Link>
          )}
          <Link href="/client/dashboard" className="btn-secondary text-xs py-2.5 flex items-center justify-center gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Client Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentFailurePage() {
  return (
    <Suspense>
      <PaymentFailureContent />
    </Suspense>
  );
}
