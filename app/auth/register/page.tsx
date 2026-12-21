'use client';

import { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Scale, ArrowRight, ShieldCheck, User, Mail, Phone, Lock, 
  Eye, EyeOff, CheckCircle2, AlertCircle 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

function RegisterForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState<'client' | 'lawyer'>(
    (searchParams.get('role') as any) || 'client'
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Email format regex (Gmail / standard RFC compliant)
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const isEmailValid = email ? emailRegex.test(email.trim()) : false;
  const isPhoneValid = phone.length === 10;
  // Name validation: letters, spaces, hyphens, and periods only (like Google/Gmail account name rules)
  const nameRegex = /^[a-zA-Z\s.'-]+$/;
  const isNameValid = name.trim().length >= 2 && nameRegex.test(name.trim());

  // Name handler: prevent typing numbers or invalid symbols
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const sanitized = e.target.value.replace(/[^a-zA-Z\s.'-]/g, '');
    setName(sanitized);
  };

  // Phone input handler: strictly numbers only, maximum 10 digits allowed
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numbersOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhone(numbersOnly);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. Name Authentication
    if (!name.trim()) {
      return toast.error('Full legal name is required');
    }
    if (name.trim().length < 2) {
      return toast.error('Name must be at least 2 characters long');
    }
    if (!nameRegex.test(name.trim())) {
      return toast.error('Name must contain only letters and spaces (like Gmail name rules)');
    }

    // 2. Email or Phone requirement
    if (!email && !phone) {
      return toast.error('Either Gmail/Email or 10-digit mobile number is required');
    }

    // 3. Email Authentication (if provided)
    if (email && !emailRegex.test(email.trim())) {
      return toast.error('Invalid email format. Please provide a valid email like yourname@gmail.com');
    }

    // 4. Phone Number Authentication (if provided)
    if (phone && phone.length !== 10) {
      return toast.error(`Mobile number must be exactly 10 numbers (you entered ${phone.length} digits)`);
    }

    // 5. Password Authentication
    if (password.length < 6) {
      return toast.error('Password must be at least 6 characters long');
    }
    if (password !== confirmPassword) {
      return toast.error('Passwords do not match. Please re-enter confirm password.');
    }

    setLoading(true);
    try {
      const res = await authApi.register({
        name: name.trim(),
        email: email ? email.trim().toLowerCase() : undefined,
        phone: phone ? phone.trim() : undefined,
        password,
        role,
      });

      if (res.data.success) {
        setAuth(res.data.user, res.data.token);
        toast.success('Account created successfully!');
        if (role === 'lawyer') router.push('/lawyer/onboarding');
        else router.push('/client/dashboard');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-slate-100/60">
      <div className="w-full max-w-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-900 to-indigo-700 text-white flex items-center justify-center mx-auto shadow-md">
            <Scale className="w-6 h-6 text-amber-400" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Create an Account</h1>
          <p className="text-xs text-slate-500">Join Nepal&apos;s verified legal consultation network</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 p-6 sm:p-8 space-y-6">
          {/* Role selector */}
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-xl text-xs font-bold">
            <button
              type="button"
              onClick={() => setRole('client')}
              className={`py-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                role === 'client' ? 'bg-white text-blue-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <span>👤</span>
              <span>I Need Legal Help (Client)</span>
            </button>
            <button
              type="button"
              onClick={() => setRole('lawyer')}
              className={`py-2.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                role === 'lawyer' ? 'bg-white text-indigo-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <span>⚖️</span>
              <span>I am an Advocate</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Legal Name (Letters only - like Gmail name rules) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">
                  Full Legal Name <span className="text-rose-500">*</span>
                </label>
                {name && (
                  <span className={`text-[10px] font-bold flex items-center gap-1 ${
                    isNameValid ? 'text-emerald-600' : 'text-amber-600'
                  }`}>
                    {isNameValid ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" /> Valid Name
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3 h-3" /> Letters & spaces only
                      </>
                    )}
                  </span>
                )}
              </div>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  className="input pl-9 text-xs"
                  placeholder={role === 'lawyer' ? 'Adv. Krishna Prasad Adhikari' : 'Ram Bahadur Thapa'}
                  value={name}
                  onChange={handleNameChange}
                  required
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                Google/Gmail standard: <strong className="text-slate-600">Letters and spaces only</strong> (no numbers or symbols).
              </p>
            </div>

            {/* Email & Phone Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Email / Gmail Field */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Gmail / Email Address</label>
                  {email && (
                    <span className={`text-[9px] font-bold ${isEmailValid ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {isEmailValid ? '✓ Valid' : 'Format error'}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    className={`input pl-9 text-xs ${
                      email && !isEmailValid ? 'border-amber-400' : ''
                    }`}
                    type="email"
                    placeholder="name@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  e.g. <span className="font-mono">user@gmail.com</span>
                </p>
              </div>

              {/* Mobile Phone (Strictly 10 Numbers Allowed) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Mobile Phone (Nepal)</label>
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full ${
                    isPhoneValid ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {phone.length}/10 digits
                  </span>
                </div>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    className={`input pl-9 text-xs font-mono tracking-wider ${
                      phone.length > 0 && !isPhoneValid ? 'border-amber-400' : ''
                    }`}
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    placeholder="98XXXXXXXX"
                    value={phone}
                    onChange={handlePhoneChange}
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Only <strong className="text-slate-600">10 numbers allowed</strong>.
                </p>
              </div>
            </div>

            {/* Password Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password <span className="text-slate-400 font-normal">(Min 6 chars)</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    className="input pl-9 pr-9 text-xs"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">Confirm Password</label>
                  {confirmPassword && (
                    <span className={`text-[9px] font-bold ${
                      password === confirmPassword ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {password === confirmPassword ? '✓ Match' : 'Mismatch'}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    className={`input pl-9 text-xs ${
                      confirmPassword && password !== confirmPassword ? 'border-rose-400' : ''
                    }`}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {role === 'lawyer' && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  After registration, you will upload your Nepal Bar Council enrollment ID and practicing certificate for admin verification.
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-2.5 text-xs font-bold flex items-center justify-center gap-1.5 mt-2"
            >
              <span>{loading ? 'Creating account...' : `Register as ${role === 'lawyer' ? 'Advocate' : 'Client'}`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <p className="text-center text-xs text-slate-500">
            Already registered?{' '}
            <Link href="/auth/login" className="font-bold text-blue-900 hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
