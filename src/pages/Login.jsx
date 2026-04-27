import React, { useState } from 'react'
import { useApp, registerUser, loginUser } from '../context/AppContext'
import { MapPin, UserPlus, LogIn, Eye, EyeOff, User, Lock, AtSign, Phone, AlertCircle, CheckCircle } from 'lucide-react'

function PasswordStrength({ password }) {
  if (!password) return null
  const checks = [
    { label:'8+ characters', ok: password.length >= 8 },
    { label:'Uppercase',     ok: /[A-Z]/.test(password) },
    { label:'Number',        ok: /[0-9]/.test(password) },
  ]
  const score = checks.filter(c => c.ok).length
  const color = score === 3 ? '#10B981' : score === 2 ? '#F59E0B' : '#EF4444'
  const label = score === 3 ? 'Strong' : score === 2 ? 'Fair' : 'Weak'
  return (
    <div className="mb-3">
      <div className="flex gap-1 mb-1">
        {[0,1,2].map(i => (
          <div key={i} className="flex-1 h-1.5 rounded-full transition-all duration-300"
            style={{ backgroundColor: i < score ? color : '#E2E8F0' }} />
        ))}
      </div>
      <p className="text-xs font-semibold" style={{ color }}>{label}</p>
    </div>
  )
}

function InputField({ icon: Icon, placeholder, value, onChange, type = 'text', error, rightElement }) {
  return (
    <div className="mb-3">
      <div className={`flex items-center gap-3 border-2 rounded-2xl px-4 py-3.5 transition-colors ${error ? 'border-red-300 bg-red-50' : 'border-slate-200 focus-within:border-sky-400 bg-white'}`}>
        <Icon size={18} className={error ? 'text-red-400' : 'text-slate-400'} />
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="flex-1 text-slate-800 font-medium text-base outline-none bg-transparent placeholder:text-slate-400"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
        {rightElement}
      </div>
      {error && (
        <p className="flex items-center gap-1 text-red-500 text-xs mt-1.5 ml-1">
          <AlertCircle size={11} /> {error}
        </p>
      )}
    </div>
  )
}

export default function Login() {
  const { loginSession } = useApp()
  const [tab,   setTab]   = useState('login')
  const [busy,  setBusy]  = useState(false)
  const [error, setError] = useState('')
  const [done,  setDone]  = useState(false)   // successful register flash

  // Login fields
  const [lUser, setLUser] = useState('')
  const [lPass, setLPass] = useState('')
  const [showLP, setShowLP] = useState(false)
  const [lErrors, setLErrors] = useState({})

  // Register fields
  const [rName,  setRName]  = useState('')
  const [rUser,  setRUser]  = useState('')
  const [rPhone, setRPhone] = useState('')
  const [rPass,  setRPass]  = useState('')
  const [rConf,  setRConf]  = useState('')
  const [showRP, setShowRP] = useState(false)
  const [showRC, setShowRC] = useState(false)
  const [rErrors, setRErrors] = useState({})

  // ── Login ──────────────────────────────────────────────────────────
  async function handleLogin(e) {
    e?.preventDefault()
    const errs = {}
    if (!lUser.trim()) errs.lUser = 'Enter your username'
    if (!lPass)        errs.lPass = 'Enter your password'
    if (Object.keys(errs).length) { setLErrors(errs); return }
    setLErrors({})
    setError('')
    setBusy(true)
    try {
      const u = await loginUser({ username: lUser, password: lPass })
      loginSession(u)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  // ── Register ───────────────────────────────────────────────────────
  async function handleRegister(e) {
    e?.preventDefault()
    const errs = {}
    if (!rName.trim() || rName.trim().length < 2)  errs.rName  = 'Enter your full name (min 2 chars)'
    if (!rUser.trim() || rUser.trim().length < 3)   errs.rUser  = 'Username must be at least 3 characters'
    if (/\s/.test(rUser))                            errs.rUser  = 'No spaces in username'
    if (rPhone && !/^\+?[\d\s\-()]{7,}$/.test(rPhone)) errs.rPhone = 'Enter a valid phone number'
    if (rPass.length < 6)                            errs.rPass  = 'Password must be at least 6 characters'
    if (rPass !== rConf)                             errs.rConf  = 'Passwords do not match'
    if (Object.keys(errs).length) { setRErrors(errs); return }
    setRErrors({})
    setError('')
    setBusy(true)
    try {
      const u = await registerUser({ fullName: rName, username: rUser, phone: rPhone.trim(), password: rPass })
      loginSession({ ...u })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <div className="bg-gradient-to-br from-sky-500 to-blue-600 flex flex-col items-center pt-14 pb-12 px-6">
        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 4a1 1 0 1 0 2 0 1 1 0 0 0-2 0"/>
            <path d="m7 21 3-6 2 2 2-4 3 3"/>
            <path d="M5 12c0-2 1.5-3.5 3-4l2 4-2 2"/>
            <path d="M18 12c0-1-1-2-2-2h-1l1-3"/>
          </svg>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">NeighborFit</h1>
        <p className="text-sky-100 mt-1.5 font-medium text-sm">Move together. Thrive together.</p>
        <div className="flex items-center gap-1 mt-2">
          <MapPin size={12} className="text-sky-200" />
          <p className="text-sky-200 text-xs">Real GPS · Real heart rate · Real stats</p>
        </div>
      </div>

      <div className="flex-1 bg-white rounded-t-3xl -mt-5 px-5 pt-6 pb-10">
        {/* Tabs */}
        <div className="flex bg-slate-100 rounded-2xl p-1 mb-6">
          <button onClick={() => { setTab('login'); setError('') }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${tab==='login' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400'}`}>
            Sign In
          </button>
          <button onClick={() => { setTab('register'); setError('') }}
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${tab==='register' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-400'}`}>
            Create Account
          </button>
        </div>

        {/* Global error */}
        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-2xl px-4 py-3 mb-4">
            <AlertCircle size={16} className="text-red-500 flex-shrink-0" />
            <p className="text-red-600 text-sm font-semibold">{error}</p>
          </div>
        )}

        {/* ── Login form ─────────────────────────────────────────────── */}
        {tab === 'login' && (
          <form onSubmit={handleLogin} noValidate>
            <h2 className="text-xl font-extrabold text-slate-800 mb-1">Welcome back</h2>
            <p className="text-slate-400 text-sm mb-5">Sign in to see your stats and activities</p>

            <InputField
              icon={AtSign}
              placeholder="Username"
              value={lUser}
              onChange={e => { setLUser(e.target.value); setLErrors(p => ({...p, lUser:''})) }}
              error={lErrors.lUser}
            />
            <InputField
              icon={Lock}
              placeholder="Password"
              value={lPass}
              onChange={e => { setLPass(e.target.value); setLErrors(p => ({...p, lPass:''})) }}
              type={showLP ? 'text' : 'password'}
              error={lErrors.lPass}
              rightElement={
                <button type="button" onClick={() => setShowLP(v => !v)} className="text-slate-400 hover:text-slate-600">
                  {showLP ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
            />

            <button type="submit" disabled={busy}
              className="w-full flex items-center justify-center gap-2 bg-sky-500 disabled:bg-sky-300 text-white rounded-2xl py-4 font-extrabold text-base shadow-lg shadow-sky-200 mt-2 transition-all active:scale-95">
              {busy
                ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><LogIn size={18} /> Sign In</>}
            </button>

            <p className="text-center text-sm text-slate-400 mt-5">
              No account yet?{' '}
              <button type="button" onClick={() => { setTab('register'); setError('') }}
                className="text-sky-500 font-bold">Create one</button>
            </p>
          </form>
        )}

        {/* ── Register form ───────────────────────────────────────────── */}
        {tab === 'register' && (
          <form onSubmit={handleRegister} noValidate>
            <h2 className="text-xl font-extrabold text-slate-800 mb-1">Create your account</h2>
            <p className="text-slate-400 text-sm mb-5">Your data stays on this device, secured by password</p>

            <InputField
              icon={User}
              placeholder="Full name (e.g. Ananya Krishnan)"
              value={rName}
              onChange={e => { setRName(e.target.value); setRErrors(p => ({...p, rName:''})) }}
              error={rErrors.rName}
            />
            <InputField
              icon={AtSign}
              placeholder="Username (no spaces)"
              value={rUser}
              onChange={e => { setRUser(e.target.value.replace(/\s/g,'')); setRErrors(p => ({...p, rUser:''})) }}
              error={rErrors.rUser}
            />
            <InputField
              icon={Phone}
              placeholder="Phone number (optional, for Find Friends)"
              value={rPhone}
              onChange={e => { setRPhone(e.target.value); setRErrors(p => ({...p, rPhone:''})) }}
              type="tel"
              error={rErrors.rPhone}
            />

            {/* Password */}
            <InputField
              icon={Lock}
              placeholder="Password"
              value={rPass}
              onChange={e => { setRPass(e.target.value); setRErrors(p => ({...p, rPass:''})) }}
              type={showRP ? 'text' : 'password'}
              error={rErrors.rPass}
              rightElement={
                <button type="button" onClick={() => setShowRP(v => !v)} className="text-slate-400 hover:text-slate-600">
                  {showRP ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              }
            />
            {rPass && <PasswordStrength password={rPass} />}

            {/* Confirm password */}
            <InputField
              icon={Lock}
              placeholder="Confirm password"
              value={rConf}
              onChange={e => { setRConf(e.target.value); setRErrors(p => ({...p, rConf:''})) }}
              type={showRC ? 'text' : 'password'}
              error={rErrors.rConf}
              rightElement={
                <div className="flex items-center gap-1">
                  {rConf && rConf === rPass && <CheckCircle size={14} className="text-emerald-500" />}
                  <button type="button" onClick={() => setShowRC(v => !v)} className="text-slate-400 hover:text-slate-600">
                    {showRC ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              }
            />

            <button type="submit" disabled={busy}
              className="w-full flex items-center justify-center gap-2 bg-sky-500 disabled:bg-sky-300 text-white rounded-2xl py-4 font-extrabold text-base shadow-lg shadow-sky-200 mt-2 transition-all active:scale-95">
              {busy
                ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><UserPlus size={18} /> Join NeighborFit</>}
            </button>

            <p className="text-center text-xs text-slate-400 mt-4">
              Password is hashed with SHA-256 · stored locally on device
            </p>

            <p className="text-center text-sm text-slate-400 mt-3">
              Already have an account?{' '}
              <button type="button" onClick={() => { setTab('login'); setError('') }}
                className="text-sky-500 font-bold">Sign in</button>
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
