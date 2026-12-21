'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { lawyerApi, bookingApi, paymentApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';
import {
  MapPin, Star, Clock, CreditCard, Calendar, BadgeCheck,
  ArrowLeft, ChevronRight, Check, ShieldCheck
} from 'lucide-react';
import { format, addDays } from 'date-fns';
import toast from 'react-hot-toast';
import Link from 'next/link';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const QUICK_ISSUES = [
  { title: 'Property Dispute', desc: 'Land ownership, boundary partition, or Lalpurja dispute.' },
  { title: 'Divorce / Family', desc: 'Marriage dissolution, child custody, alimony, or DVA proceedings.' },
  { title: 'Bail Hearing', desc: 'Urgent bail application for detention or remand hearing.' },
  { title: 'Cheque Bounce', desc: 'Dishonoured cheque — legal notice & recovery proceedings.' },
  { title: 'Employment', desc: 'Wrongful termination, unpaid wages, or Labour Act violation.' },
  { title: 'Cyber Crime', desc: 'Online fraud, identity theft, or Electronic Transaction Act.' },
  { title: 'Rental / Tenancy', desc: 'Eviction notice, deposit refund, or lease breach.' },
  { title: 'Criminal FIR', desc: 'Filing FIR — theft, assault, harassment, or intimidation.' },
  { title: 'Business / Contract', desc: 'Breach of contract, NDA violation, or company dispute.' },
];

type Step = 'service' | 'slot' | 'case' | 'payment';

export default function LawyerProfilePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuthStore();

  const [step, setStep] = useState<Step>('service');
  const [selectedService, setSelectedService] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<string>(format(addDays(new Date(), 1), 'yyyy-MM-dd'));
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [caseForm, setCaseForm] = useState({ issueTitle: '', issueDescription: '', practiceArea: 'General' });
  const [createdBookingId, setCreatedBookingId] = useState<string | null>(null);
  const [bookingFee, setBookingFee] = useState<number | null>(null);

  const { data: lawyerData, isLoading } = useQuery({
    queryKey: ['lawyer-profile', id],
    queryFn: () => lawyerApi.getById(id).then((r) => r.data),
  });

  const lawyer = lawyerData?.data;

  const createBookingMutation = useMutation({
    mutationFn: (data: any) => bookingApi.create(data),
    onSuccess: (res) => {
      setCreatedBookingId(res.data.data._id);
      setBookingFee(res.data.data.feeNPR ?? null);
      setStep('payment');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to create booking'),
  });

  const submitEsewaForm = (payload: Record<string, string>) => {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = payload.formUrl;
    const fields = [
      'amount',
      'tax_amount',
      'total_amount',
      'transaction_uuid',
      'product_code',
      'product_service_charge',
      'product_delivery_charge',
      'success_url',
      'failure_url',
      'signed_field_names',
      'signature',
    ];
    fields.forEach((name) => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = payload[name] ?? '';
      form.appendChild(input);
    });
    document.body.appendChild(form);
    form.submit();
  };

  const payMutation = useMutation({
    mutationFn: async () => {
      if (!createdBookingId) throw new Error('No booking');
      const res = await paymentApi.esewaInitiate(createdBookingId);
      submitEsewaForm(res.data.data);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to initiate eSewa payment');
    },
  });

  if (isLoading) return <div className="p-16 text-center text-sm text-slate-400">Loading advocate profile...</div>;
  if (!lawyer) return (
    <div className="p-16 text-center text-sm text-slate-500">
      Advocate not found.{' '}
      <Link href="/client/search" className="text-blue-900 font-bold underline">Search Directory</Link>
    </div>
  );

  const nextDays = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i + 1));
  const availableSlots = [
    { label: '10:00 AM', time24: '10:00' },
    { label: '11:30 AM', time24: '11:30' },
    { label: '2:00 PM', time24: '14:00' },
    { label: '4:00 PM', time24: '16:00' },
    { label: '5:30 PM', time24: '17:30' },
  ];

  const STEPS: { key: Step; label: string }[] = [
    { key: 'service', label: '1. Service' },
    { key: 'slot', label: '2. Date & Time' },
    { key: 'case', label: '3. Your Case' },
    { key: 'payment', label: '4. Pay' },
  ];

  const stepIdx = STEPS.findIndex((s) => s.key === step);

  const SERVICE_META: Record<string, { duration: number; emoji: string; desc: string }> = {
    'Quick Call': { duration: 15, emoji: '📞', desc: '15-min initial legal review' },
    'Full Consultation': { duration: 45, emoji: '⚖️', desc: '45-min detailed case strategy' },
    'Contract Review': { duration: 60, emoji: '📋', desc: 'Document / deed / petition check' },
  };

  const activeDbServices = (lawyer.services || []).filter((s: any) => s.isActive !== false);
  const services = activeDbServices.length > 0
    ? activeDbServices.map((s: any) => {
        const meta = SERVICE_META[s.serviceType] || { duration: 45, emoji: '⚖️', desc: 'Legal consultation' };
        return {
          type: s.serviceType,
          duration: s.durationMinutes || meta.duration,
          fee: Number(s.feeNPR ?? lawyer.consultationFee ?? 1500),
          emoji: meta.emoji,
          desc: meta.desc,
        };
      })
    : [
        {
          type: 'Full Consultation',
          duration: 45,
          fee: Number(lawyer.consultationFee || 2000),
          emoji: '⚖️',
          desc: '45-min detailed case strategy',
        },
      ];

  const finalFee = bookingFee ?? selectedService?.fee ?? 0;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Profile Header */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-6 shadow-sm">
        <div className="max-w-2xl mx-auto">
          <Link href="/client/search" className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-900 mb-4 font-semibold">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Search
          </Link>
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-900 to-indigo-700 text-white font-black text-2xl flex items-center justify-center shrink-0 shadow-sm">
              {lawyer.userId?.name?.replace('Adv. ', '').charAt(0) || 'A'}
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <h1 className="text-lg font-black text-slate-900">{lawyer.userId?.name}</h1>
                <BadgeCheck className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-3">
                <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {lawyer.city || lawyer.district || 'Kathmandu'}</span>
                <span className="flex items-center gap-1 text-amber-600 font-bold">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> {lawyer.rating || 4.8} ({lawyer.totalReviews || 12} reviews)
                </span>
                <span>Bar ID: {lawyer.barCouncilId}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {lawyer.practiceAreas?.slice(0, 4).map((pa: string) => (
                  <span key={pa} className="text-[10px] font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{pa}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-50 rounded-xl text-xs text-slate-600 leading-relaxed">
            {lawyer.bio || 'Senior advocate enrolled with Nepal Bar Council with active litigation practice across high courts and district courts.'}
          </div>
        </div>
      </div>

      {/* Booking Widget */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 space-y-5">

        {/* Step Progress Indicator */}
        <div className="flex items-center bg-white rounded-2xl border border-slate-200 p-3 shadow-sm overflow-x-auto">
          {STEPS.map((s, i) => (
            <div key={s.key} className="flex items-center flex-1 min-w-0">
              <div className={`flex items-center gap-1.5 flex-1 justify-center text-[11px] font-bold py-1.5 px-2 rounded-xl transition-all ${
                s.key === step
                  ? 'bg-blue-900 text-white'
                  : stepIdx > i
                  ? 'text-emerald-700 bg-emerald-50'
                  : 'text-slate-400'
              }`}>
                {stepIdx > i ? <Check className="w-3 h-3" /> : null}
                {s.label}
              </div>
              {i < STEPS.length - 1 && <ChevronRight className="w-3 h-3 text-slate-300 shrink-0 mx-0.5" />}
            </div>
          ))}
        </div>

        {/* Step 1: Service Selection */}
        {step === 'service' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h2 className="font-bold text-sm text-slate-900">Choose Consultation Type</h2>
            <div className="space-y-3">
              {services.map((s) => (
                <button
                  key={s.type}
                  onClick={() => { setSelectedService(s); setStep('slot'); }}
                  className={`w-full p-4 rounded-xl border text-left transition-all hover:border-blue-400 ${
                    selectedService?.type === s.type ? 'border-blue-900 bg-blue-50/80 shadow-sm' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xl">{s.emoji}</span>
                      <div>
                        <div className="font-bold text-sm text-slate-900">{s.type}</div>
                        <div className="text-xs text-slate-500">{s.desc} • {s.duration} mins</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-blue-900">Rs. {s.fee.toLocaleString('en-IN')}</div>
                      <div className="text-[10px] text-slate-400">escrow protected</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Date & Time Slot */}
        {step === 'slot' && selectedService && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900">Pick a Date & Time</h2>
              <button onClick={() => setStep('service')} className="text-xs text-slate-500 hover:text-blue-900 font-semibold flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" /> Change Service
              </button>
            </div>

            {/* Selected service pill */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-blue-900">{selectedService.type} • {selectedService.duration} mins</span>
              <span className="font-black text-blue-900">Rs. {selectedService.fee.toLocaleString('en-IN')}</span>
            </div>

            {/* Date picker */}
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 block">Select Date</label>
              <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
                {nextDays.map((d) => {
                  const dStr = format(d, 'yyyy-MM-dd');
                  return (
                    <button
                      key={dStr}
                      onClick={() => setSelectedDate(dStr)}
                      className={`flex flex-col items-center p-3 rounded-2xl border min-w-14 transition-all ${
                        selectedDate === dStr ? 'bg-blue-900 text-white border-blue-900 shadow-sm' : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50/50'
                      }`}
                    >
                      <span className="text-[10px] font-bold uppercase">{DAYS[d.getDay()]}</span>
                      <span className="font-black text-lg leading-tight">{format(d, 'd')}</span>
                      <span className="text-[10px]">{format(d, 'MMM')}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time slot grid */}
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 block">Available Times</label>
              <div className="grid grid-cols-3 gap-2">
                {availableSlots.map((slot) => (
                  <button
                    key={slot.time24}
                    onClick={() => setSelectedSlot(slot.time24)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
                      selectedSlot === slot.time24 ? 'bg-blue-900 text-white shadow-sm border-blue-900' : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 text-slate-700'
                    }`}
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setStep('case')}
              disabled={!selectedSlot}
              className="w-full btn-primary text-sm py-3 font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {selectedSlot
                ? `Confirm ${format(new Date(selectedDate), 'MMM d')} at ${availableSlots.find((s) => s.time24 === selectedSlot)?.label || selectedSlot} →`
                : 'Select a time slot to continue'}
            </button>
          </div>
        )}

        {/* Step 3: Case Intake */}
        {step === 'case' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900">Describe Your Case</h2>
              <button onClick={() => setStep('slot')} className="text-xs text-slate-500 hover:text-blue-900 font-semibold flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" /> Change Slot
              </button>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-blue-900">
                {selectedService?.type} • {selectedDate} at {availableSlots.find((s) => s.time24 === selectedSlot)?.label || selectedSlot}
              </span>
              <span className="font-black text-blue-900">Rs. {selectedService?.fee?.toLocaleString('en-IN')}</span>
            </div>

            {/* Quick issue pills */}
            <div>
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-2 block">Quick Select Issue Type</label>
              <div className="flex flex-wrap gap-2">
                {QUICK_ISSUES.map((tpl) => (
                  <button
                    key={tpl.title}
                    type="button"
                    onClick={() => setCaseForm({ ...caseForm, issueTitle: tpl.title, issueDescription: tpl.desc })}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                      caseForm.issueTitle === tpl.title
                        ? 'bg-blue-900 text-white border-blue-900 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    {tpl.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Case Title *</label>
                <input
                  className="input text-sm"
                  placeholder="e.g. Property boundary partition dispute"
                  value={caseForm.issueTitle}
                  onChange={(e) => setCaseForm({ ...caseForm, issueTitle: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 mb-1 block">Brief Description</label>
                <textarea
                  className="input h-24 resize-none text-sm"
                  placeholder="Describe the dispute, parties involved, dates, and what you need help with..."
                  value={caseForm.issueDescription}
                  onChange={(e) => setCaseForm({ ...caseForm, issueDescription: e.target.value })}
                />
              </div>
            </div>

            <button
              onClick={() => createBookingMutation.mutate({
                lawyerProfileId: lawyer._id,
                serviceType: selectedService.type,
                feeNPR: selectedService.fee,
                scheduledAt: new Date(`${selectedDate}T${selectedSlot}:00`),
                ...caseForm,
              })}
              disabled={!caseForm.issueTitle || createBookingMutation.isPending}
              className="w-full btn-primary text-sm py-3 font-bold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {createBookingMutation.isPending ? 'Reserving...' : 'Reserve Slot & Proceed to Payment →'}
            </button>
          </div>
        )}

        {/* Step 4: Payment */}
        {step === 'payment' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900">Complete Payment</h2>
              <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Escrow Protected
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center space-y-1">
              <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Amount Due</div>
              <div className="text-3xl font-black text-blue-900">Rs. {finalFee.toLocaleString('en-IN')}</div>
              <div className="text-xs text-slate-500">Held safely until the advocate accepts &amp; completes your case</div>
            </div>

            <div className="border-2 border-emerald-600 bg-emerald-50/40 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black text-lg flex items-center justify-center shadow-sm">
                  e
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900">eSewa Wallet</div>
                  <div className="text-xs text-slate-500">Fast &amp; secure payment via eSewa</div>
                </div>
              </div>
              <Check className="w-5 h-5 text-emerald-600 shrink-0" />
            </div>

            <div className="text-xs text-slate-500 bg-slate-50 rounded-xl p-3.5 space-y-1.5">
              <div className="flex justify-between">
                <span>{selectedService?.type}</span>
                <span className="font-semibold text-slate-700">Rs. {finalFee.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Service Fee</span>
                <span className="text-emerald-600 font-semibold">Rs. 0</span>
              </div>
              <div className="flex justify-between font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total</span>
                <span>Rs. {finalFee.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              onClick={() => payMutation.mutate()}
              disabled={payMutation.isPending}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm py-3.5 font-bold flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-50"
            >
              <CreditCard className="w-4 h-4" />
              {payMutation.isPending
                ? 'Redirecting to eSewa...'
                : `Pay Rs. ${finalFee.toLocaleString('en-IN')} with eSewa`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
