'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { 
  ShieldCheck, ArrowRight, Printer, Download, Users, FileText, 
  AlertCircle, Banknote, Scale, Activity, Bell, Sliders, Search, Trash2, CheckCircle2, Lock
} from 'lucide-react';
import toast from 'react-hot-toast';

let Chart: any;

export default function ManagementPortalSecurePage() {
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<'analytics' | 'audit' | 'commission' | 'announcements'>('analytics');

  // Chart refs
  const bookingChartRef  = useRef<HTMLCanvasElement>(null);
  const revenueChartRef  = useRef<HTMLCanvasElement>(null);
  const statusChartRef   = useRef<HTMLCanvasElement>(null);
  const bookingChartInst = useRef<any>(null);
  const revenueChartInst = useRef<any>(null);
  const statusChartInst  = useRef<any>(null);

  // Audit Logs State
  const [auditSearch, setAuditSearch] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('');

  // Commission Adjustment State
  const [commissionRate, setCommissionRate] = useState<number>(15);

  // Announcement State
  const [announcementForm, setAnnouncementForm] = useState({
    title: '',
    content: '',
    targetRole: 'all',
    priority: 'info',
  });

  // Queries
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: () => adminApi.dashboard().then((r) => r.data?.data),
  });

  const { data: reportData } = useQuery({
    queryKey: ['admin-reports-stats'],
    queryFn: () => adminApi.reports().then((r) => r.data?.data),
  });

  const { data: auditData } = useQuery({
    queryKey: ['admin-audit-logs', auditSearch, auditActionFilter],
    queryFn: () => adminApi.auditLogs({ search: auditSearch || undefined, action: auditActionFilter || undefined }).then((r) => r.data?.data || []),
    refetchInterval: 15000,
  });

  const { data: commissionData } = useQuery({
    queryKey: ['admin-commission-settings'],
    queryFn: () => adminApi.commissionSettings().then((r) => r.data?.data),
  });

  const { data: announcementsData } = useQuery({
    queryKey: ['admin-announcements'],
    queryFn: () => adminApi.announcements().then((r) => r.data?.data || []),
  });

  // Mutations
  const updateCommissionMutation = useMutation({
    mutationFn: (rate: number) => adminApi.updateCommission(rate),
    onSuccess: () => {
      toast.success(`Platform commission adjusted to ${commissionRate}%! Audit log recorded.`);
      qc.invalidateQueries({ queryKey: ['admin-commission-settings'] });
      qc.invalidateQueries({ queryKey: ['admin-audit-logs'] });
    },
    onError: () => toast.error('Failed to update commission'),
  });

  const createAnnouncementMutation = useMutation({
    mutationFn: (data: any) => adminApi.createAnnouncement(data),
    onSuccess: () => {
      toast.success('System announcement broadcasted to users!');
      setAnnouncementForm({ title: '', content: '', targetRole: 'all', priority: 'info' });
      qc.invalidateQueries({ queryKey: ['admin-announcements'] });
      qc.invalidateQueries({ queryKey: ['admin-audit-logs'] });
    },
    onError: () => toast.error('Failed to broadcast announcement'),
  });

  const deleteAnnouncementMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteAnnouncement(id),
    onSuccess: () => {
      toast.success('Announcement removed.');
      qc.invalidateQueries({ queryKey: ['admin-announcements'] });
    },
  });

  useEffect(() => {
    if (commissionData?.globalRate) {
      setCommissionRate(commissionData.globalRate);
    }
  }, [commissionData]);

  // Chart setup
  useEffect(() => {
    if (!data?.monthlyTrend || activeTab !== 'analytics') return;

    import('chart.js/auto').then((mod) => {
      Chart = mod.default;

      const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const labels = data.monthlyTrend.map((d: any) => `${MONTHS[d._id.month - 1]} ${d._id.year}`);
      const counts  = data.monthlyTrend.map((d: any) => d.count);
      const revenue = data.monthlyTrend.map((d: any) => d.revenue / 1000);

      if (bookingChartInst.current) bookingChartInst.current.destroy();
      if (bookingChartRef.current) {
        bookingChartInst.current = new Chart(bookingChartRef.current, {
          type: 'line',
          data: {
            labels,
            datasets: [{
              label: 'Bookings',
              data: counts,
              borderColor: '#1e40af',
              backgroundColor: 'rgba(30,64,175,0.1)',
              fill: true, tension: 0.4, pointRadius: 5,
            }],
          },
          options: {
            responsive: true,
            plugins: { legend: { display: false }, title: { display: true, text: 'Monthly Consultations Trend' } },
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } },
          },
        });
      }

      if (revenueChartInst.current) revenueChartInst.current.destroy();
      if (revenueChartRef.current) {
        revenueChartInst.current = new Chart(revenueChartRef.current, {
          type: 'bar',
          data: {
            labels,
            datasets: [{
              label: 'Revenue (Rs. thousands)',
              data: revenue,
              backgroundColor: 'rgba(5,150,105,0.7)',
              borderColor: '#059669',
              borderWidth: 1,
            }],
          },
          options: {
            responsive: true,
            plugins: { legend: { display: false }, title: { display: true, text: 'Monthly Platform Volume (Rs. ×1000)' } },
            scales: { y: { beginAtZero: true } },
          },
        });
      }
    });
  }, [data, activeTab]);

  useEffect(() => {
    if (!reportData?.bookingsByStatus || activeTab !== 'analytics') return;
    import('chart.js/auto').then((mod) => {
      Chart = mod.default;
      if (statusChartInst.current) statusChartInst.current.destroy();
      if (statusChartRef.current) {
        const labels = reportData.bookingsByStatus.map((s: any) => s._id);
        const counts  = reportData.bookingsByStatus.map((s: any) => s.count);
        const colors  = ['#3b82f6','#10b981','#f59e0b','#ef4444','#8b5cf6','#6b7280'];
        statusChartInst.current = new Chart(statusChartRef.current, {
          type: 'doughnut',
          data: {
            labels,
            datasets: [{ data: counts, backgroundColor: colors.slice(0, counts.length), borderWidth: 2 }],
          },
          options: {
            responsive: true,
            plugins: { legend: { position: 'bottom' }, title: { display: true, text: 'Consultations by Status' } },
          },
        });
      }
    });
  }, [reportData, activeTab]);

  const handlePrint = () => window.print();

  const handleExport = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `legalhub-analytics-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const grossVolume = commissionData?.grossVolume || 150000;
  const projectedEarnings = Math.round((grossVolume * commissionRate) / 100);

  return (
    <div className="min-h-screen bg-slate-50 pb-20 print:bg-white">
      {/* Top Header */}
      <div className="bg-slate-950 text-white px-4 sm:px-6 py-6 border-b border-slate-800 print:bg-white print:text-black">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl">🛡️</span>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                Admin Command Center
              </h1>
              <span className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Lock className="w-2.5 h-2.5" /> /management-portal-secure
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 print:text-slate-600">
              Audit trail logging, platform commission control, announcement broadcaster, and live analytics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <Link
              href="/admin/kyc"
              className="bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/30 text-xs font-bold px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>KYC Queue ({data?.alerts?.pendingKyc || 0})</span>
            </Link>
            <button
              onClick={handleExport}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3 py-2 rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
            <button
              onClick={handlePrint}
              className="btn-primary text-xs flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Report</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 text-xs font-bold print:hidden">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'analytics'
                ? 'bg-blue-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span>📊</span>
            <span>Analytics & KPI Charts</span>
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'audit'
                ? 'bg-blue-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Audit Trail & Security Logs ({auditData?.length || 0})</span>
          </button>
          <button
            onClick={() => setActiveTab('commission')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'commission'
                ? 'bg-blue-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Commission Split Control ({commissionRate}%)</span>
          </button>
          <button
            onClick={() => setActiveTab('announcements')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === 'announcements'
                ? 'bg-blue-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>Broadcast Announcements</span>
          </button>
        </div>

        {/* Tab 1: Analytics & KPI Charts */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Users</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{data?.users?.total || 0}</div>
                <div className="text-[11px] text-blue-700 font-medium mt-1">
                  {data?.users?.lawyers || 0} Advocates • {data?.users?.clients || 0} Clients
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Consultations</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{data?.bookings?.total || 0}</div>
                <div className="text-[11px] text-emerald-700 font-medium mt-1">
                  {data?.bookings?.completed || 0} Completed Successfully
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Platform Commission</div>
                <div className="text-2xl font-black text-blue-900 mt-1">
                  Rs. {(data?.revenue?.total || 0).toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-slate-500 font-medium mt-1">
                  Active Split: {commissionRate}% Margin
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending KYC Audits</div>
                <div className="text-2xl font-black text-amber-600 mt-1">{data?.alerts?.pendingKyc || 0}</div>
                <div className="text-[11px] text-slate-500 font-medium mt-1">
                  Bar Council Enrollment Checks
                </div>
              </div>
            </div>

            {/* Visual Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <canvas ref={bookingChartRef} height={120} />
              </div>
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex items-center justify-center">
                <canvas ref={statusChartRef} />
              </div>
            </div>

            {/* Revenue Volume Chart */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <canvas ref={revenueChartRef} height={80} />
            </div>

            {/* Recent Bookings Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900">Recent Platform Transactions</h3>
                <span className="text-xs text-slate-400">Escrow Held / Released Ledger</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Client</th>
                      <th className="px-4 py-3">Advocate</th>
                      <th className="px-4 py-3">Service</th>
                      <th className="px-4 py-3">Fee</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data?.recentBookings?.map((b: any) => (
                      <tr key={b._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-800">{b.clientId?.name || 'Client'}</td>
                        <td className="px-4 py-3 text-slate-600">{b.lawyerId?.name || 'Advocate'}</td>
                        <td className="px-4 py-3">{b.serviceType}</td>
                        <td className="px-4 py-3 font-mono font-bold text-slate-900">Rs. {b.feeNPR?.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            b.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                            b.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-400">
                          {new Date(b.createdAt).toLocaleDateString('en-NP')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Audit Trail & Security Logs */}
        {activeTab === 'audit' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-900" />
                    <span>System Audit Trail & Security Event Logs</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    Immutable security log recording critical actions, KYC decisions, escrow releases, and IP addresses.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      className="input pl-8 py-1.5 text-xs w-48"
                      placeholder="Search IP or event..."
                      value={auditSearch}
                      onChange={(e) => setAuditSearch(e.target.value)}
                    />
                  </div>
                  <select
                    className="input py-1.5 text-xs w-36"
                    value={auditActionFilter}
                    onChange={(e) => setAuditActionFilter(e.target.value)}
                  >
                    <option value="">All Events</option>
                    <option value="USER_LOGIN">User Logins</option>
                    <option value="KYC_APPROVED">KYC Approved</option>
                    <option value="COMMISSION_UPDATED">Commission Changed</option>
                    <option value="SOS_BROADCAST">SOS Broadcasts</option>
                    <option value="ANNOUNCEMENT_POSTED">Announcements</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">Action</th>
                      <th className="px-4 py-3">User & Role</th>
                      <th className="px-4 py-3">IP Address</th>
                      <th className="px-4 py-3">Severity</th>
                      <th className="px-4 py-3">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditData?.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                          No audit log records match your filter criteria.
                        </td>
                      </tr>
                    ) : (
                      auditData?.map((log: any) => (
                        <tr key={log._id} className="hover:bg-slate-50 font-mono text-[11px]">
                          <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                          <td className="px-4 py-3 font-bold text-slate-900">
                            {log.action}
                          </td>
                          <td className="px-4 py-3 text-slate-700">
                            {log.userName || 'System'} ({log.userRole || 'admin'})
                          </td>
                          <td className="px-4 py-3 text-blue-700 font-semibold">
                            {log.ipAddress || '127.0.0.1'}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              log.severity === 'critical' ? 'bg-rose-100 text-rose-800' :
                              log.severity === 'high' ? 'bg-amber-100 text-amber-800' :
                              'bg-slate-100 text-slate-700'
                            }`}>
                              {log.severity || 'low'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-600 font-sans max-w-xs truncate">
                            {log.details}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Commission Split Adjustments */}
        {activeTab === 'commission' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-blue-900" />
                  <span>Platform Commission Split Configuration</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Dynamically adjust the percentage retained by The Legal Hub on every escrow release.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
                    <span>Commission Percentage:</span>
                    <span className="text-xl font-black text-blue-900">{commissionRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    step="1"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-900"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                    <span>5% (Low)</span>
                    <span>15% (Standard)</span>
                    <span>30% (High)</span>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Advocate Payout Share:</span>
                    <span className="font-bold text-emerald-700">{100 - commissionRate}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">The Legal Hub Escrow Margin:</span>
                    <span className="font-bold text-blue-900">{commissionRate}%</span>
                  </div>
                </div>

                <button
                  onClick={() => updateCommissionMutation.mutate(commissionRate)}
                  disabled={updateCommissionMutation.isPending}
                  className="w-full btn-primary text-xs py-2.5 font-bold"
                >
                  {updateCommissionMutation.isPending ? 'Saving Rate...' : 'Apply New Commission Rate'}
                </button>
              </div>
            </div>

            {/* Projected Revenue Calculator */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-emerald-700" />
                  <span>Projected Platform Earnings Simulator</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Based on current gross platform escrow transaction volume of Rs. {grossVolume.toLocaleString('en-IN')}.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-xs text-blue-950">At Chosen Rate ({commissionRate}%)</div>
                    <div className="text-[11px] text-blue-700">Projected Retained Margin</div>
                  </div>
                  <div className="text-xl font-black text-blue-900">
                    Rs. {projectedEarnings.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <span className="text-slate-600">Projected at 10% Rate:</span>
                  <span className="font-mono font-bold text-slate-900">
                    Rs. {Math.round(grossVolume * 0.10).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <span className="text-slate-600">Projected at 15% Rate (Default):</span>
                  <span className="font-mono font-bold text-slate-900">
                    Rs. {Math.round(grossVolume * 0.15).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                  <span className="text-slate-600">Projected at 20% Rate:</span>
                  <span className="font-mono font-bold text-slate-900">
                    Rs. {Math.round(grossVolume * 0.20).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Announcement Broadcaster */}
        {activeTab === 'announcements' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Composer */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-blue-900" />
                  <span>Create System Announcement</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Push alert banners to all connected clients and advocates.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!announcementForm.title || !announcementForm.content) {
                    return toast.error('Title and message content required');
                  }
                  createAnnouncementMutation.mutate(announcementForm);
                }}
                className="space-y-3 text-xs"
              >
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Notice Title:</label>
                  <input
                    className="input text-xs"
                    placeholder="e.g. Nepal Supreme Court Winter Recess Advisory"
                    value={announcementForm.title}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Target Audience:</label>
                    <select
                      className="input text-xs"
                      value={announcementForm.targetRole}
                      onChange={(e) => setAnnouncementForm({ ...announcementForm, targetRole: e.target.value })}
                    >
                      <option value="all">All Users (Clients & Advocates)</option>
                      <option value="client">Clients Only</option>
                      <option value="lawyer">Advocates Only</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Priority Level:</label>
                    <select
                      className="input text-xs"
                      value={announcementForm.priority}
                      onChange={(e) => setAnnouncementForm({ ...announcementForm, priority: e.target.value })}
                    >
                      <option value="info">Info (Blue)</option>
                      <option value="warning">Warning (Amber)</option>
                      <option value="urgent">Urgent / Emergency (Red)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Notice Content:</label>
                  <textarea
                    className="input h-24 text-xs resize-none"
                    placeholder="Write the full advisory text..."
                    value={announcementForm.content}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
                  />
                </div>

                <button
                  type="submit"
                  disabled={createAnnouncementMutation.isPending}
                  className="btn-primary text-xs py-2.5 px-4 w-full flex items-center justify-center gap-1.5"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>{createAnnouncementMutation.isPending ? 'Broadcasting...' : 'Broadcast Announcement Now'}</span>
                </button>
              </form>
            </div>

            {/* Active Announcements List */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <h3 className="font-extrabold text-sm text-slate-900">Active Notice Board Broadcasts</h3>
                <span className="text-xs text-slate-400">Live on user dashboards</span>
              </div>

              {announcementsData?.length === 0 ? (
                <div className="text-center py-12 text-xs text-slate-400">
                  No active system announcements currently published.
                </div>
              ) : (
                <div className="space-y-3">
                  {announcementsData?.map((a: any) => (
                    <div
                      key={a._id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{a.title}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.2 rounded-full uppercase ${
                            a.priority === 'urgent' ? 'bg-rose-100 text-rose-800' :
                            a.priority === 'warning' ? 'bg-amber-100 text-amber-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {a.priority}
                          </span>
                          <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.2 rounded-full font-mono">
                            Target: {a.targetRole}
                          </span>
                        </div>
                        <button
                          onClick={() => deleteAnnouncementMutation.mutate(a._id)}
                          className="text-rose-600 hover:text-rose-800 p-1"
                          title="Delete announcement"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-slate-600 leading-relaxed">{a.content}</p>

                      <div className="text-[10px] text-slate-400">
                        Published: {new Date(a.createdAt).toLocaleString()} by {a.authorName || 'Admin'}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
