import Link from 'next/link';
import { Scale, ShieldCheck, HeartHandshake, Award } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-900">
          {/* Brand info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-900 flex items-center justify-center text-white">
                <Scale className="w-5 h-5 text-amber-400" />
              </div>
              <span className="font-extrabold text-lg text-white">The Legal Hub</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Nepal&apos;s verified advocate marketplace and digital consultation desk. Enabling accessible, transparent, and escrow-protected legal services nationwide.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-amber-400/90 font-medium bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
              <Award className="w-4 h-4 text-amber-400 shrink-0" />
              {/* <span>TU BCA 6th Semester Project (CAPJ356)</span> */}
            </div>
          </div>

          {/* Quick Portals */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Portals</h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/client/search" className="hover:text-blue-400 transition-colors">Find an Advocate</Link>
              </li>
              <li>
                <Link href="/client/dashboard" className="hover:text-blue-400 transition-colors">Client Case Vault</Link>
              </li>
              <li>
                <Link href="/lawyer/dashboard" className="hover:text-blue-400 transition-colors">Advocate Workspace Desk</Link>
              </li>
              <li>
                <Link href="/lawyer/onboarding" className="hover:text-blue-400 transition-colors">Bar Council ID Verification</Link>
              </li>
              <li>
                <Link href="/admin/dashboard" className="hover:text-blue-400 transition-colors">Admin Command Center</Link>
              </li>
            </ul>
          </div>

          {/* Practice Areas */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Practice Domains</h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link href="/client/search?practiceArea=Criminal" className="hover:text-blue-400 transition-colors">Criminal Law</Link></li>
              <li><Link href="/client/search?practiceArea=Civil" className="hover:text-blue-400 transition-colors">Civil Litigation</Link></li>
              <li><Link href="/client/search?practiceArea=Corporate" className="hover:text-blue-400 transition-colors">Corporate & Tax</Link></li>
              <li><Link href="/client/search?practiceArea=Property" className="hover:text-blue-400 transition-colors">Property & Land Disputes</Link></li>
              <li><Link href="/client/search?practiceArea=Family" className="hover:text-blue-400 transition-colors">Family & Domestic Relations</Link></li>
            </ul>
          </div>

          {/* Payment & Security */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Nepal Digital Escrow</h4>
            <p className="text-xs text-slate-400 mb-3">
              Funds remain safely held in platform escrow until the consultation or contract review session is concluded.
            </p>
            <div className="flex gap-2 mb-4">
              <span className="px-2.5 py-1 bg-emerald-950/80 border border-emerald-800 text-emerald-300 font-bold text-[11px] rounded-md">
                eSewa Pay (Escrow)
              </span>
            </div>
            <div className="text-[11px] text-slate-500">
              Kathmandu, Nepal • Built with Node.js, Next.js & MongoDB
            </div>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <div>
            © {new Date().getFullYear()} The Legal Hub. Tribhuvan University BCA Project. All rights reserved.
          </div>
          <div className="flex gap-6">
            <span>Kathmandu District Court Tier</span>
            <span>High Court Patan</span>
            <span>Supreme Court of Nepal</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
