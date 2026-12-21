'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { NEPAL_DISTRICTS } from '@/lib/nepal-districts';
import { NEPAL_PRACTICE_AREAS } from '@/lib/nepal-practice-areas';
import {
  Scale,
  Search,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  User,
  Briefcase,
  SlidersHorizontal,
  Building,
  FileText,
  Landmark,
  BadgeCheck,
  Lock,
  Star,
  Users,
  Compass
} from 'lucide-react';

const PRACTICE_AREAS = [
  { name: 'Criminal Law', icon: '⚖️', count: '142 Advocates', desc: 'Bail applications, criminal defense, district & high court trials' },
  { name: 'Civil Litigation', icon: '📜', count: '198 Advocates', desc: 'Contract disputes, civil claims, money recovery & injunctions' },
  { name: 'Corporate & Tax', icon: '🏢', count: '87 Advocates', desc: 'Company incorporation, FDI, tax tribunals & shareholder pacts' },
  { name: 'Property & Land', icon: '🏡', count: '165 Advocates', desc: 'Boundary disputes, land registry (Malpot), partition lawsuits' },
  { name: 'Family & Divorce', icon: '🤝', count: '112 Advocates', desc: 'Mutual consent divorce, custody, maintenance & family mediation' },
  { name: 'Labor & Employment', icon: '💼', count: '54 Advocates', desc: 'Labor court arbitrations, wrongful termination, gratuity issues' },
];

const FEATURED_LAWYERS = [
  {
    id: 'sample-1',
    name: 'Adv. Krishna Prasad Adhikari',
    barId: 'BAR-2019-KTM-4521',
    courts: ['Supreme Court', 'High Court Patan'],
    specialty: 'Criminal & Civil Litigation',
    experience: '8+ Years Exp.',
    district: 'Kathmandu',
    rating: 4.8,
    reviews: 24,
    fee: 'Rs. 2,000',
    available: true,
  },
  {
    id: 'sample-2',
    name: 'Adv. Sunita Rai',
    barId: 'BAR-2021-PKR-7833',
    courts: ['High Court Pokhara', 'District Court'],
    specialty: 'Family Law & Property Partition',
    experience: '5+ Years Exp.',
    district: 'Kaski, Pokhara',
    rating: 4.9,
    reviews: 19,
    fee: 'Rs. 1,500',
    available: true,
  },
  {
    id: 'sample-3',
    name: 'Adv. Bikram Gurung',
    barId: 'BAR-2022-BRT-9901',
    courts: ['High Court Biratnagar', 'Supreme Court'],
    specialty: 'Corporate, Tax & FDI Compliance',
    experience: '6+ Years Exp.',
    district: 'Lalitpur',
    rating: 4.7,
    reviews: 15,
    fee: 'Rs. 3,000',
    available: false,
  },
];

export default function HomePage() {
  const router = useRouter();
  const [selectedDomain, setSelectedDomain] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedDomain) params.append('practiceArea', selectedDomain);
    if (selectedDistrict) params.append('district', selectedDistrict);
    if (searchTerm) params.append('search', searchTerm);
    router.push(`/client/search?${params.toString()}`);
  };

  return (
    <div className="space-y-20 pb-20">
      {/* ── HERO SECTION ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-950 via-slate-900 to-slate-900 text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(59,130,246,0.3),rgba(255,255,255,0))]" />
        
        <div className="relative max-w-7xl mx-auto space-y-12">
          {/* Badge */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-300 border border-blue-500/20">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              Nepal Bar Council Accredited Directory
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              Digital Escrow Guaranteed
            </span>
          </div>

          {/* Main Headline */}
          <div className="text-center max-w-4xl mx-auto space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
              Nepal&apos;s Dedicated Platform for <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-amber-300">
                Verified Legal Counsel
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
              Find, consult, and book verified advocates across Supreme Court, High Courts, and District Courts with transparent fees and dispute escrow protection.
            </p>
          </div>

          {/* Smart Search Bar */}
          <form 
            onSubmit={handleSearch}
            className="max-w-4xl mx-auto bg-white rounded-2xl p-2.5 sm:p-3 shadow-2xl shadow-blue-950/40 text-slate-800 grid grid-cols-1 sm:grid-cols-12 gap-2"
          >
            <div className="sm:col-span-4 flex items-center gap-2 px-3 py-2 border-b sm:border-b-0 sm:border-r border-slate-200">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Lawyer name, keyword, law..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-sm bg-transparent focus:outline-none placeholder:text-slate-400"
              />
            </div>

            <div className="sm:col-span-3 flex items-center px-3 py-2 border-b sm:border-b-0 sm:border-r border-slate-200">
              <select
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                className="w-full text-sm bg-transparent focus:outline-none text-slate-700 cursor-pointer"
              >
                <option value="">All Practice Areas ({NEPAL_PRACTICE_AREAS.length})</option>
                {NEPAL_PRACTICE_AREAS.map((area) => (
                  <option key={area.value} value={area.value}>{area.label}</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3 flex items-center px-3 py-2">
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="w-full text-sm bg-transparent focus:outline-none text-slate-700 cursor-pointer"
              >
                <option value="">All Nepal Districts (77)</option>
                {NEPAL_DISTRICTS.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full h-full bg-blue-900 hover:bg-blue-800 text-white font-bold rounded-xl py-2.5 sm:py-0 text-sm flex items-center justify-center gap-1.5 transition-colors shadow-md"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
            </div>
          </form>

          {/* Three Portals Hub Cards (Quick Access) */}
          <div className="pt-8 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* 1. Client Card */}
            <div className="bg-slate-800/80 hover:bg-slate-800 backdrop-blur-sm border border-slate-700/80 rounded-2xl p-6 transition-all hover:-translate-y-1 hover:border-blue-500/50 flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center font-bold text-xl">
                  👤
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-blue-300 transition-colors">
                  Client Portal
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Need legal consultation? Filter verified lawyers by hourly fee, schedule sessions, and safely deposit into platform escrow.
                </p>
              </div>
              <div className="pt-6 flex gap-2">
                <Link
                  href="/client/search"
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-2.5 px-3 rounded-xl text-center flex items-center justify-center gap-1 transition-colors"
                >
                  <span>Find Lawyers</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/client/dashboard"
                  className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium py-2.5 px-3 rounded-xl transition-colors"
                >
                  Dashboard
                </Link>
              </div>
            </div>

            {/* 2. Advocate Card */}
            <div className="bg-slate-800/80 hover:bg-slate-800 backdrop-blur-sm border border-slate-700/80 rounded-2xl p-6 transition-all hover:-translate-y-1 hover:border-indigo-500/50 flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 flex items-center justify-center font-bold text-xl">
                  ⚖️
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-indigo-300 transition-colors">
                  Advocate Desk
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Nepal Bar Council enrolled? Set your weekly working hours, run conflict-of-interest checks, and track net consultation earnings.
                </p>
              </div>
              <div className="pt-6 flex gap-2">
                <Link
                  href="/lawyer/dashboard"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2.5 px-3 rounded-xl text-center flex items-center justify-center gap-1 transition-colors"
                >
                  <span>Lawyer Desk</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/lawyer/onboarding"
                  className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium py-2.5 px-3 rounded-xl transition-colors"
                >
                  Verify Bar ID
                </Link>
              </div>
            </div>

            {/* 3. Admin Card */}
            <div className="bg-slate-800/80 hover:bg-slate-800 backdrop-blur-sm border border-slate-700/80 rounded-2xl p-6 transition-all hover:-translate-y-1 hover:border-emerald-500/50 flex flex-col justify-between group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold text-xl">
                  🛡️
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-emerald-300 transition-colors">
                  Admin Command
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Review Bar certificates, monitor held escrow transactions, mediate case disputes, and view visual Chart.js analytics reports.
                </p>
              </div>
              <div className="pt-6 flex gap-2">
                <Link
                  href="/admin/dashboard"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2.5 px-3 rounded-xl text-center flex items-center justify-center gap-1 transition-colors"
                >
                  <span>Command Center</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/admin/kyc"
                  className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium py-2.5 px-3 rounded-xl transition-colors"
                >
                  KYC Queue
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PLATFORM METRICS BAR ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-y md:divide-y-0 md:divide-x divide-slate-100">
          <div className="pt-4 md:pt-0">
            <div className="text-3xl sm:text-4xl font-extrabold text-blue-900">500+</div>
            <div className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">Verified Advocates</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Bar Council Verified</div>
          </div>
          <div className="pt-4 md:pt-0">
            <div className="text-3xl sm:text-4xl font-extrabold text-slate-900">77</div>
            <div className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">Districts Covered</div>
            <div className="text-[11px] text-slate-400 mt-0.5">All 7 Provinces of Nepal</div>
          </div>
          <div className="pt-4 md:pt-0">
            <div className="text-3xl sm:text-4xl font-extrabold text-emerald-600">Rs. 42 Lakhs+</div>
            <div className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">Escrow Handled</div>
            <div className="text-[11px] text-slate-400 mt-0.5">रु ४२ लाख+ Safe Escrow Protection</div>
          </div>
          <div className="pt-4 md:pt-0">
            <div className="text-3xl sm:text-4xl font-extrabold text-amber-500">99.4%</div>
            <div className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">Satisfaction Rate</div>
            <div className="text-[11px] text-slate-400 mt-0.5">Over 1,200 Consultations</div>
          </div>
        </div>
      </section>

      {/* ── PRACTICE AREAS ── */}
      <section id="practice-areas" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-wider">
            Specialized Legal Fields
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Consult Advocates Across Every Legal Domain
          </h2>
          <p className="text-sm text-slate-500">
            Select a legal domain to explore verified specialists practicing in Nepal&apos;s judiciary tiers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRACTICE_AREAS.map((area) => (
            <Link
              key={area.name}
              href={`/client/search?practiceArea=${encodeURIComponent(area.name.split(' ')[0])}`}
              className="bg-white rounded-2xl border border-slate-200 p-6 hover:shadow-lg hover:border-blue-300 transition-all group flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-3xl p-3 bg-slate-50 rounded-2xl border border-slate-100 group-hover:scale-110 transition-transform">
                    {area.icon}
                  </span>
                  <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                    {area.count}
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 group-hover:text-blue-900 transition-colors">
                    {area.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {area.desc}
                  </p>
                </div>
              </div>
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-blue-700">
                <span>Browse Advocates</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── FEATURED VERIFIED ADVOCATES ── */}
      <section className="bg-slate-100/70 py-16 px-4 sm:px-6 lg:px-8 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-wider">
                Top Rated Counsel
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">
                Featured Nepal Bar Council Advocates
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Verified enrollment, active practicing licenses, and direct booking availability.
              </p>
            </div>
            <Link
              href="/client/search"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-900 hover:text-blue-700"
            >
              <span>View all 500+ advocates</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURED_LAWYERS.map((lawyer) => (
              <div
                key={lawyer.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-900 to-indigo-800 text-white font-black text-lg flex items-center justify-center shadow-sm">
                        {lawyer.name.replace('Adv. ', '').charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1">
                          <h4 className="font-bold text-sm text-slate-900">{lawyer.name}</h4>
                          <BadgeCheck className="w-4 h-4 text-blue-600 shrink-0" />
                        </div>
                        <div className="text-[11px] font-mono text-slate-500">{lawyer.barId}</div>
                      </div>
                    </div>
                    {lawyer.available && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Available
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Domain:</span>
                      <span className="font-semibold text-slate-800">{lawyer.specialty}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Courts:</span>
                      <span className="font-semibold text-slate-800">{lawyer.courts.join(', ')}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Location:</span>
                      <span className="font-semibold text-slate-800">{lawyer.district}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 text-amber-500 font-bold">
                      <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                      <span>{lawyer.rating}</span>
                      <span className="text-slate-400 font-normal">({lawyer.reviews} reviews)</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase">Consultation</span>
                      <div className="font-extrabold text-blue-900 text-sm">{lawyer.fee}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <Link
                    href={`/client/search?search=${encodeURIComponent(lawyer.name)}`}
                    className="w-full btn-primary text-xs py-2.5 flex items-center justify-center gap-1.5 text-center"
                  >
                    <span>Book Consultation</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-wider">
            Clear 3-Step Process
          </span>
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            How The Legal Hub Works
          </h2>
          <p className="text-sm text-slate-500">
            A safe, transparent workflow designed for clients and practicing advocates alike.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 relative">
            <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-900 font-black text-xl flex items-center justify-center mx-auto">
              1
            </div>
            <h3 className="text-lg font-bold text-slate-900">Find & Select Advocate</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Use our intelligent matchmaking filter to rank lawyers by legal specialty, court jurisdiction, and verified client ratings.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 relative">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-900 font-black text-xl flex items-center justify-center mx-auto">
              2
            </div>
            <h3 className="text-lg font-bold text-slate-900">Safe Escrow Deposit</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Pay securely via eSewa. Funds remain locked in platform escrow until the consultation or contract review is concluded.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4 relative">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-900 font-black text-xl flex items-center justify-center mx-auto">
              3
            </div>
            <h3 className="text-lg font-bold text-slate-900">Consult & Resolve</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Meet in the encrypted case room, upload confidential case files, receive formal legal guidance, and release escrow upon satisfaction.
            </p>
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-900 rounded-3xl p-8 sm:p-12 text-white text-center space-y-6 relative overflow-hidden shadow-xl">
          <div className="relative max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to Access Quality Legal Counsel in Nepal?
            </h2>
            <p className="text-xs sm:text-sm text-blue-200 leading-relaxed">
              Join hundreds of citizens and top advocates on Nepal&apos;s leading legal consultation network.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/client/search"
              className="bg-white text-blue-950 hover:bg-slate-100 font-bold px-6 py-3 rounded-xl text-xs transition-colors shadow-md"
            >
              Search Advocates
            </Link>
            <Link
              href="/auth/register?role=lawyer"
              className="bg-blue-800 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl text-xs border border-blue-600 transition-colors"
            >
              Enroll as an Advocate
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
