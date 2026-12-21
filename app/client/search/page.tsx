'use client';

import { useState, Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search, MapPin, Star, Filter, X, BadgeCheck, ArrowRight, ChevronDown } from 'lucide-react';
import { lawyerApi } from '@/lib/api';
import { NEPAL_DISTRICTS } from '@/lib/nepal-districts';
import { NEPAL_PRACTICE_AREAS } from '@/lib/nepal-practice-areas';

const QUICK_CHIPS = [
  { label: 'All', value: '' },
  { label: '⚖️ Criminal', value: 'Criminal Law' },
  { label: '📋 Civil', value: 'Civil Law' },
  { label: '🏠 Property', value: 'Property & Land Law' },
  { label: '👨‍👩‍👧 Family', value: 'Family Law' },
  { label: '🏢 Corporate', value: 'Corporate Law' },
  { label: '🏦 Banking', value: 'Banking & Finance Law' },
  { label: '💻 Cyber', value: 'Cyber Law' },
];

function SearchContent() {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    practiceArea: searchParams.get('practiceArea') || '',
    district: searchParams.get('district') || '',
    minFee: '',
    maxFee: '',
    minRating: '',
    page: 1,
  });
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['lawyers-search', filters],
    queryFn: () => lawyerApi.search(filters).then((r) => r.data),
  });

  const update = (key: string, val: any) =>
    setFilters((f) => ({ ...f, [key]: val, page: 1 }));

  const clearAll = () =>
    setFilters({ search: '', practiceArea: '', district: '', minFee: '', maxFee: '', minRating: '', page: 1 });

  const activeFilterCount = [filters.practiceArea, filters.district, filters.maxFee, filters.minRating].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Search Header */}
      <div className="bg-gradient-to-br from-blue-950 to-indigo-950 text-white px-4 sm:px-6 py-8">
        <div className="max-w-3xl mx-auto space-y-4">
          <h1 className="text-2xl font-black tracking-tight">Find Your Advocate</h1>
          <p className="text-sm text-blue-200">Search verified Nepal Bar Council advocates by name, district, or area of law</p>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
            <input
              className="w-full bg-white text-slate-900 pl-11 pr-4 py-3.5 rounded-2xl text-sm focus:outline-none shadow-md font-medium placeholder:text-slate-400"
              placeholder="Search by name, district, or keyword..."
              value={filters.search}
              onChange={(e) => update('search', e.target.value)}
            />
            {filters.search && (
              <button
                onClick={() => update('search', '')}
                className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Filter Chips */}
          <div className="flex flex-wrap gap-2">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip.value}
                onClick={() => update('practiceArea', chip.value)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  filters.practiceArea === chip.value
                    ? 'bg-white text-blue-900 shadow-sm'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 sticky top-0 z-10 shadow-sm">
        <div className="max-w-3xl mx-auto flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              showFilters || activeFilterCount > 0
                ? 'bg-blue-900 text-white border-blue-900'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            Filters
            {activeFilterCount > 0 && (
              <span className="bg-white text-blue-900 text-[10px] font-black px-1.5 py-0.5 rounded-full">
                {activeFilterCount}
              </span>
            )}
            <ChevronDown className={`w-3 h-3 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>

          {activeFilterCount > 0 && (
            <button onClick={clearAll} className="text-xs text-slate-500 hover:text-red-600 font-semibold flex items-center gap-1 ml-auto">
              <X className="w-3.5 h-3.5" /> Clear All
            </button>
          )}

          <span className="text-xs text-slate-400 ml-auto">
            {isLoading ? '...' : `${data?.data?.length || 0} advocates`}
          </span>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="max-w-3xl mx-auto mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 pb-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Practice Area</label>
              <select
                className="input text-xs py-2"
                value={filters.practiceArea}
                onChange={(e) => update('practiceArea', e.target.value)}
              >
                <option value="">All Areas</option>
                {NEPAL_PRACTICE_AREAS.map((a) => (
                  <option key={a.value} value={a.value}>{a.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">District</label>
              <select
                className="input text-xs py-2"
                value={filters.district}
                onChange={(e) => update('district', e.target.value)}
              >
                <option value="">All Districts (77)</option>
                {NEPAL_DISTRICTS.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Max Fee (Rs.)</label>
              <select
                className="input text-xs py-2"
                value={filters.maxFee}
                onChange={(e) => update('maxFee', e.target.value)}
              >
                <option value="">Any Fee</option>
                <option value="1000">Up to Rs. 1,000</option>
                <option value="2000">Up to Rs. 2,000</option>
                <option value="5000">Up to Rs. 5,000</option>
                <option value="10000">Up to Rs. 10,000</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Min Rating</label>
              <select
                className="input text-xs py-2"
                value={filters.minRating}
                onChange={(e) => update('minRating', e.target.value)}
              >
                <option value="">Any Rating</option>
                <option value="4.5">4.5★ & Above</option>
                <option value="4.0">4.0★ & Above</option>
                <option value="3.5">3.5★ & Above</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 p-5 animate-pulse space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                    <div className="h-2 bg-slate-100 rounded w-1/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : !data?.data?.length ? (
          <div className="text-center py-16 space-y-3">
            <Search className="w-10 h-10 text-slate-200 mx-auto" />
            <p className="font-semibold text-slate-500">No advocates found</p>
            <p className="text-xs text-slate-400">Try adjusting your filters or search term</p>
            <button onClick={clearAll} className="btn-secondary text-xs mt-2">Clear Filters</button>
          </div>
        ) : (
          <div className="space-y-4">
            {data.data.map((lawyer: any) => (
              <div
                key={lawyer._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-md hover:border-blue-300 transition-all"
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-900 to-indigo-700 text-white font-black text-xl flex items-center justify-center shrink-0 shadow-sm">
                    {lawyer.userId?.name?.replace('Adv. ', '').charAt(0) || 'A'}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="font-bold text-sm text-slate-900">{lawyer.userId?.name}</h3>
                      <BadgeCheck className="w-4 h-4 text-blue-600 shrink-0" />
                      {lawyer.rating > 0 && (
                        <span className="ml-auto flex items-center gap-1 text-amber-700 font-bold text-xs bg-amber-50 px-2 py-0.5 rounded-lg">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {lawyer.rating}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{lawyer.city || lawyer.district || 'Kathmandu'}</span>
                      <span className="mx-1">•</span>
                      <span className="font-mono text-[11px] text-slate-400">{lawyer.barCouncilId}</span>
                    </div>

                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
                      {lawyer.bio || 'Verified advocate enrolled with Nepal Bar Council.'}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {lawyer.practiceAreas?.slice(0, 3).map((pa: string) => (
                        <span key={pa} className="text-[10px] font-semibold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                          {pa}
                        </span>
                      ))}
                      {lawyer.practiceAreas?.length > 3 && (
                        <span className="text-[10px] text-slate-400">+{lawyer.practiceAreas.length - 3} more</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wide">Consultation Fee</span>
                    <div className="font-extrabold text-blue-900 text-base">
                      Rs. {lawyer.consultationFee?.toLocaleString('en-IN') || '1,500'}
                    </div>
                  </div>
                  <Link
                    href={`/client/lawyers/${lawyer._id}`}
                    className="btn-primary text-xs py-2.5 px-5 flex items-center gap-1.5"
                  >
                    Book Now <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchContent />
    </Suspense>
  );
}
