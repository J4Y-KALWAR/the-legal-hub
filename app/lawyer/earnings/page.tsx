'use client';

import { useQuery } from '@tanstack/react-query';
import { lawyerApi, paymentApi } from '@/lib/api';
import { TrendingUp, Banknote, ArrowDownCircle, ArrowLeft, Building2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function LawyerEarningsPage() {
  const { data } = useQuery({
    queryKey: ['lawyer-earnings-summary'],
    queryFn: () => lawyerApi.earnings().then((r) => r.data),
  });

  const [showPayout, setShowPayout] = useState(false);
  const [payoutForm, setPayoutForm] = useState({ amountNPR: '', bankName: '', accountNumber: '', accountHolder: '' });
  const [loading, setLoading] = useState(false);

  const e = data?.data;

  const submitPayout = async () => {
    if (!payoutForm.amountNPR || !payoutForm.bankName || !payoutForm.accountNumber || !payoutForm.accountHolder) {
      return toast.error('All fields required');
    }
    setLoading(true);
    try {
      await paymentApi.requestPayout({ ...payoutForm, amountNPR: parseFloat(payoutForm.amountNPR) });
      toast.success('Payout request submitted to admin for processing!');
      setShowPayout(false);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit payout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <div className="bg-slate-950 text-white px-4 sm:px-6 py-6 border-b border-slate-800">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/lawyer/dashboard" className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-xl font-black">💰 Advocate Earnings & Bank Transfer</h1>
              <p className="text-xs text-slate-400">Net consultation proceeds, commission deductions, and withdrawals</p>
            </div>
          </div>
          <Link href="/lawyer/dashboard" className="btn-secondary text-xs">
            Desk
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Earnings Summary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold mb-3">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="text-xl font-black text-slate-900">Rs. {(e?.totalEarned || 0).toLocaleString('en-IN')}</div>
            <div className="text-xs text-slate-500 font-semibold mt-1">Total Net Income</div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold mb-3">
              <Banknote className="w-5 h-5" />
            </div>
            <div className="text-xl font-black text-blue-900">Rs. {(e?.availableBalance || 0).toLocaleString('en-IN')}</div>
            <div className="text-xs text-slate-500 font-semibold mt-1">Available to Withdraw</div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold mb-3">
              <ArrowDownCircle className="w-5 h-5" />
            </div>
            <div className="text-xl font-black text-purple-900">Rs. {(e?.totalCommission || 0).toLocaleString('en-IN')}</div>
            <div className="text-xs text-slate-500 font-semibold mt-1">Platform Margin (15%)</div>
          </div>
        </div>

        {/* Withdrawal Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-sm text-slate-900">Withdraw to Nepal Bank Account</h3>
            <p className="text-xs text-slate-500 mt-1">
              Transfer your consultation earnings directly to NABIL, NMB, NIC Asia, or Rastriya Banijya Bank.
            </p>
          </div>
          <button
            onClick={() => setShowPayout(true)}
            className="btn-primary text-xs py-2.5 px-5 whitespace-nowrap self-start sm:self-auto"
          >
            Request Payout
          </button>
        </div>

        {/* Payout Modal */}
        {showPayout && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md space-y-4 shadow-xl">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-blue-900" />
                <span>Request Bank Transfer</span>
              </h3>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Withdraw Amount (Rs. / रु.)</label>
                  <input
                    type="number"
                    className="input text-xs"
                    placeholder="e.g. 5000"
                    value={payoutForm.amountNPR}
                    onChange={(e) => setPayoutForm({ ...payoutForm, amountNPR: e.target.value })}
                  />
                  <p className="text-[11px] text-slate-400 mt-1">Available: Rs. {(e?.availableBalance || 0).toLocaleString('en-IN')}</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Select Bank in Nepal</label>
                  <select
                    className="input text-xs"
                    value={payoutForm.bankName}
                    onChange={(e) => setPayoutForm({ ...payoutForm, bankName: e.target.value })}
                  >
                    <option value="">Choose Bank</option>
                    {['NABIL Bank', 'NIC Asia Bank', 'Global IME Bank', 'NMB Bank', 'Rastriya Banijya Bank', 'Nepal SBI Bank', 'Everest Bank', 'Himalayan Bank'].map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Account Number</label>
                  <input
                    className="input text-xs"
                    placeholder="0123456789012"
                    value={payoutForm.accountNumber}
                    onChange={(e) => setPayoutForm({ ...payoutForm, accountNumber: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Account Holder Full Name</label>
                  <input
                    className="input text-xs"
                    placeholder="As listed on bank passbook"
                    value={payoutForm.accountHolder}
                    onChange={(e) => setPayoutForm({ ...payoutForm, accountHolder: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button onClick={() => setShowPayout(false)} className="btn-secondary text-xs flex-1">
                  Cancel
                </button>
                <button
                  onClick={submitPayout}
                  disabled={loading}
                  className="btn-primary text-xs flex-1"
                >
                  {loading ? 'Submitting...' : 'Confirm Request'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
