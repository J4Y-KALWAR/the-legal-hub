'use client';

import { useQuery } from '@tanstack/react-query';
import { announcementApi } from '@/lib/api';
import { useState } from 'react';
import { Bell, AlertTriangle, Info, X } from 'lucide-react';

export default function AnnouncementBanner({ role }: { role?: string }) {
  const [dismissed, setDismissed] = useState<string[]>([]);

  const { data } = useQuery({
    queryKey: ['active-announcements', role],
    queryFn: () => announcementApi.getActive(role).then((r) => r.data?.data || []),
    refetchInterval: 30000,
  });

  const activeList = (data || []).filter((a: any) => !dismissed.includes(a._id));

  if (!activeList.length) return null;

  return (
    <div className="space-y-2 mb-4">
      {activeList.map((a: any) => {
        const isUrgent = a.priority === 'urgent';
        const isWarning = a.priority === 'warning';

        return (
          <div
            key={a._id}
            className={`rounded-2xl p-4 border flex items-start justify-between gap-3 shadow-sm transition-all ${
              isUrgent
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : isWarning
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-blue-50 border-blue-200 text-blue-900'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {isUrgent ? (
                  <AlertTriangle className="w-5 h-5 text-rose-600 animate-pulse" />
                ) : isWarning ? (
                  <Bell className="w-5 h-5 text-amber-600" />
                ) : (
                  <Info className="w-5 h-5 text-blue-600" />
                )}
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-black text-xs uppercase tracking-wide">
                    {a.title}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.2 rounded-full uppercase ${
                      isUrgent
                        ? 'bg-rose-200 text-rose-800'
                        : isWarning
                        ? 'bg-amber-200 text-amber-800'
                        : 'bg-blue-200 text-blue-800'
                    }`}
                  >
                    {a.priority} Notice
                  </span>
                </div>
                <p className="text-xs opacity-90 leading-relaxed">{a.content}</p>
                <div className="text-[10px] opacity-60">
                  Broadcasted by: {a.authorName || 'Platform Administration'} • {new Date(a.createdAt).toLocaleDateString('en-NP')}
                </div>
              </div>
            </div>
            <button
              onClick={() => setDismissed((prev) => [...prev, a._id])}
              className="text-slate-400 hover:text-slate-700 p-1 rounded-lg transition-colors"
              title="Dismiss announcement"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
