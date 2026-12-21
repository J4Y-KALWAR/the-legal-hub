'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';
import { 
  Scale, Lock, Mail, Phone, ArrowRight, ShieldCheck, 
  UserCheck, Sparkles, CheckCircle2, AlertCircle, Eye, EyeOff 
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const [roleTab, setRoleTab] = useState<'client' | 'lawyer' | 'admin'>('client');
  const [loginMode, setLoginMode] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Email format regex (Gmail / standard RFC compliant)
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const isEmailValid = email ? emailRegex.test(email) : false;
  const isPhoneValid = phone.length === 10;

  // Phone input handler: strictly numbers only, maximum 10 digits allowed
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawNumbersOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhone(rawNumbersOnly);
  };

  // Quick fill helper for presentation/evaluation
  const fillDemoAccount = (role: 'client' | 'lawyer' | 'admin') => {
    setRoleTab(role);
    if (role === 'client') {
      setEmail('ram@client.com');
      setPhone('9841111111');
      setPassword('Client@123');
    } else if (role === 'lawyer') {
      setEmail('krishna@advocate.com');
      setPhone('9851111111');
      setPassword('Lawyer@123');
    } else if (role === 'admin') {
      setEmail('admin@legalhub.com.np');
      setPhone('9800000000');
      setPassword('Admin@123');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Authentications Check
    if (loginMode === 'email') {
      if (!email.trim()) {
        toast.error('Please enter your Gmail / Email address');
        return;
      }
      if (!emailRegex.test(email.trim())) {
        toast.error('Invalid email format. Please enter a valid email like user@gmail.com');
        return;
      }
    } else {
      if (!phone) {
        toast.error('Please enter your 10-digit mobile number');
        return;
      }
      if (phone.length !== 10) {
        toast.error(`Phone number must be exactly 10 numbers (you entered ${phone.length} digits)`);
        return;
      }
    }

    if (!password) {
      toast.error('Please enter your password');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    try {
      const payload = loginMode === 'email' 
        ? { email: email.trim().toLowerCase(), password } 
        : { phone: phone.trim(), password };

      const res = await authApi.login(payload);
      if (res.data.success) {
        const { user, token } = res.data;
        setAuth(user, token);
        toast.success(`Welcome back, ${user.name}!`);

        // Smart redirect to proper portal based on role
        if (user.role === 'admin') {
          router.push('/admin/dashboard');
        } else if (user.role === 'lawyer') {
          router.push('/lawyer/dashboard');
        } else {
          router.push('/client/dashboard');
        }
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid credentials. Please verify your email/phone and password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-slate-100/60">
      <div className="w-full max-w-md space-y-6">
        {/* Header Icon & Title */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-900 to-indigo-700 text-white flex items-center justify-center mx-auto shadow-md shadow-blue-900/20">
            <Scale className="w-6 h-6 text-amber-400" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">The Legal Hub Sign In</h1>
          <p className="text-xs text-slate-500">Access your client vault, advocate desk, or admin center</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 p-6 sm:p-8 space-y-6">
          {/* Role Tabs */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Select Your Role
            </label>
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setRoleTab('client')}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  roleTab === 'client' ? 'bg-white text-blue-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span>👤</span>
                <span>Client</span>
              </button>
              <button
                type="button"
                onClick={() => setRoleTab('lawyer')}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  roleTab === 'lawyer' ? 'bg-white text-indigo-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span>⚖️</span>
                <span>Advocate</span>
              </button>
              <button
                type="button"
                onClick={() => setRoleTab('admin')}
                className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  roleTab === 'admin' ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span>🛡️</span>
                <span>Admin</span>
              </button>
            </div>
          </div>

          {/* Login Method Toggle: Email vs Phone (10 digits) */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Sign In Method
            </label>
            <div className="grid grid-cols-2 gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLoginMode('email')}
                className={`py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  loginMode === 'email' ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Mail className="w-3.5 h-3.5 text-blue-800" />
                <span>Gmail / Email</span>
              </button>
              <button
                type="button"
                onClick={() => setLoginMode('phone')}
                className={`py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                  loginMode === 'phone' ? 'bg-white text-slate-900 shadow-sm font-bold' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Phone className="w-3.5 h-3.5 text-indigo-800" />
                <span>Mobile (10 Digits)</span>
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Mode 1: Gmail / Email Address */}
            {loginMode === 'email' ? (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Gmail / Email Address</label>
                  {email && (
                    <span className={`text-[10px] font-bold flex items-center gap-1 ${
                      isEmailValid ? 'text-emerald-600' : 'text-amber-600'
                    }`}>
                      {isEmailValid ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Valid Email
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3 h-3" /> Incomplete format
                        </>
                      )}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={
                      roleTab === 'admin'
                        ? 'admin@legalhub.com.np'
                        : roleTab === 'lawyer'
                        ? 'krishna@advocate.com'
                        : 'ram@client.com'
                    }
                    required
                    className={`input pl-9 text-xs transition-colors ${
                      email && !isEmailValid ? 'border-amber-400 focus:ring-amber-500' : ''
                    }`}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Standard format: e.g. <span className="font-mono">name@gmail.com</span>
                </p>
              </div>
            ) : (
              /* Mode 2: Phone Number (Strictly 10 Numbers Only) */
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Mobile Number (Nepal)</label>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    isPhoneValid 
                      ? 'bg-emerald-100 text-emerald-800' 
                      : phone.length > 0
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-500'
                  }`}>
                    {phone.length}/10 digits {isPhoneValid && '✓'}
                  </span>
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder="98XXXXXXXX (Only 10 numbers)"
                    required
                    className={`input pl-9 text-xs font-mono tracking-wider transition-colors ${
                      phone.length > 0 && !isPhoneValid ? 'border-amber-400 focus:ring-amber-500' : ''
                    }`}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Authentication rule: <strong className="text-slate-600">Only 10 numbers allowed</strong> (no letters or symbols).
                </p>
              </div>
            )}

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <span className="text-[10px] text-slate-400">Min 6 characters</span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="input pl-9 pr-9 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-2.5 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <span>
                {loading
                  ? 'Authenticating...'
                  : `Sign in to ${roleTab === 'client' ? 'Client Vault' : roleTab === 'lawyer' ? 'Advocate Desk' : 'Admin Center'}`}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Demo 1-Click Auto Fill */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 uppercase">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> Demo Credentials
              </span>
              <span>1-Click Test</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => fillDemoAccount('client')}
                className="text-[11px] font-medium bg-blue-50 text-blue-800 hover:bg-blue-100 py-1.5 px-2 rounded-lg text-center transition-colors border border-blue-200/60"
              >
                Ram (Client)
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('lawyer')}
                className="text-[11px] font-medium bg-indigo-50 text-indigo-800 hover:bg-indigo-100 py-1.5 px-2 rounded-lg text-center transition-colors border border-indigo-200/60"
              >
                Adv. Krishna
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('admin')}
                className="text-[11px] font-medium bg-emerald-50 text-emerald-800 hover:bg-emerald-100 py-1.5 px-2 rounded-lg text-center transition-colors border border-emerald-200/60"
              >
                Admin Root
              </button>
            </div>
            <div className="text-[10px] text-slate-400 text-center pt-1">
              Test with 10-digit phone: <span className="font-mono text-slate-600">9841111111</span> / <span className="font-mono text-slate-600">Client@123</span>
            </div>
          </div>
        </div>

        {/* Footer Link */}
        <p className="text-center text-xs text-slate-500">
          Don&apos;t have an account yet?{' '}
          <Link href="/auth/register" className="font-bold text-blue-900 hover:underline">
            Register as Client or Advocate
          </Link>
        </p>
      </div>
    </div>
  );
}
