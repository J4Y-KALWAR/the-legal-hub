'use client';

import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { 
  Scale, 
  LogOut, 
  Menu, 
  X, 
  Search,
  Sparkles
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout, initialize } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    initialize();
  }, [initialize]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-sm">
      {/* Top Banner */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1.5 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            {/* <span className="flex items-center gap-1.5 font-medium text-amber-400">
              <Sparkles className="w-3.5 h-3.5" /> TU BCA 6th Sem Project (CAPJ356)
            </span> */}
            <span className="text-slate-600">|</span>
            <span>Nepal Bar Council Verified Advocate Network</span>
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            {/* <span>Escrow Protected (eSewa)</span> */}
            <span>Kathmandu, Nepal</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-900 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-blue-900/20 group-hover:scale-105 transition-transform">
              <Scale className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg text-slate-900 tracking-tight">The Legal Hub</span>
                <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-1.5 py-0.5 rounded-full uppercase">Nepal</span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Digital Advocate Consultation</p>
            </div>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            <Link 
              href="/" 
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${pathname === '/' ? 'text-blue-700 bg-blue-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
            >
              Home
            </Link>
            <Link 
              href="/client/search" 
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${pathname === '/client/search' ? 'text-blue-700 bg-blue-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
            >
              <Search className="w-3.5 h-3.5 text-blue-600" />
              Find Advocates
            </Link>
            <Link 
              href="/client/document-generator" 
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${pathname === '/client/document-generator' ? 'text-blue-700 bg-blue-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`}
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-600" />
              Legal Documents
            </Link>
            <Link 
              href="/#practice-areas" 
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              Practice Areas
            </Link>
            <Link 
              href="/#how-it-works" 
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              How It Works
            </Link>
            {isAuthenticated && user && (
              <Link
                href={
                  user.role === 'admin'
                    ? '/management-portal-secure'
                    : user.role === 'lawyer'
                    ? '/lawyer/dashboard'
                    : '/client/dashboard'
                }
                className="px-3 py-2 rounded-lg text-sm font-bold text-blue-900 bg-blue-50 hover:bg-blue-100 transition-colors"
              >
                {user.role === 'lawyer' ? 'Advocate Desk' : user.role === 'admin' ? 'Admin Center' : 'My Bookings'}
              </Link>
            )}
          </nav>

          {/* Right Action Area */}
          <div className="hidden sm:flex items-center gap-3">
            {/* User Auth Buttons */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <Link
                  href={
                    user.role === 'admin' 
                      ? '/admin/dashboard' 
                      : user.role === 'lawyer' 
                      ? '/lawyer/dashboard' 
                      : '/client/dashboard'
                  }
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors text-xs"
                >
                  <div className="w-6 h-6 rounded-full bg-blue-700 text-white flex items-center justify-center font-bold text-xs">
                    {user.name.charAt(0)}
                  </div>
                  <div className="text-left">
                    <div className="font-bold text-slate-800 leading-none">{user.name.split(' ')[0]}</div>
                    <div className="text-[9px] font-semibold text-blue-600 uppercase leading-tight">{user.role}</div>
                  </div>
                </Link>
                <button
                  onClick={handleLogout}
                  title="Sign out"
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/auth/login"
                  className="text-xs font-semibold text-slate-700 hover:text-blue-700 px-3 py-2 rounded-lg transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  className="text-xs font-bold bg-blue-900 hover:bg-blue-800 text-white px-4 py-2 rounded-lg shadow-sm hover:shadow transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex sm:hidden">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 text-slate-600 hover:text-slate-900 rounded-lg"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="sm:hidden border-t border-gray-100 bg-white px-4 pt-2 pb-4 space-y-2">
          <Link 
            href="/" 
            onClick={() => setMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Home
          </Link>
          <Link 
            href="/client/search" 
            onClick={() => setMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Find Advocates
          </Link>
          <Link 
            href="/client/document-generator" 
            onClick={() => setMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Legal Documents
          </Link>
          {isAuthenticated && user && (
            <Link
              href={
                user.role === 'admin'
                  ? '/management-portal-secure'
                  : user.role === 'lawyer'
                  ? '/lawyer/dashboard'
                  : '/client/dashboard'
              }
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-bold text-blue-900 bg-blue-50"
            >
              {user.role === 'lawyer' ? 'Advocate Desk' : user.role === 'admin' ? 'Admin Center' : 'My Bookings'}
            </Link>
          )}
          <div className="pt-2 border-t border-gray-100 flex gap-2">
            <Link 
              href="/auth/login" 
              onClick={() => setMenuOpen(false)}
              className="flex-1 text-center py-2 text-xs font-bold text-slate-700 bg-slate-100 rounded-lg"
            >
              Sign In
            </Link>
            <Link 
              href="/auth/register" 
              onClick={() => setMenuOpen(false)}
              className="flex-1 text-center py-2 text-xs font-bold text-white bg-blue-900 rounded-lg"
            >
              Register
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
