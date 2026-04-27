import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { ArrowLeft, Check, MapPin, Clock, Footprints, Send, ChevronRight, Bell, PartyPopper, Search } from 'lucide-react'

const PRESET_ROUTES = [
  { id:'r1', name:'Sunrise Swimming Club', icon:'🏊', dist:1.8, time:'~38 min walk' },
  { id:'r2', name:'8181 Fannin St Park',   icon:'🌳', dist:0.9, time:'~20 min walk' },
  { id:'r3', name:'Oak Street School',     icon:'🏫', dist:1.2, time:'~26 min walk' },
]

function estimateTime(miles) {
  const mins = Math.round(miles / 0.05) // ~3 mph walking = 0.05 mi/min
  if (mins < 60) return `~${mins} min walk`
  return `~${Math.floor(mins/60)}h ${mins%60}m walk`
}

export default function WalkRequest() {
  const nav = useNavigate()
  const { user, allUsers, showToast } = useApp()

  const [selectedId,    setSelectedId]    = useState('r1')
  const [customDest,    setCustomDest]    = useState('')
  const [customMiles,   setCustomMiles]   = useState('')
  const [useCustomDest, setUseCustomDest] = useState(false)
  const [time,          setTime]          = useState('8:00 AM')
  const [customTime,    setCustomTime]    = useState('')
  const [useCustomTime, setUseCustomTime] = useState(false)
  const [note,          setNote]          = useState('')
  const [notify,        setNotify]        = useState(true)
  const [sent,          setSent]          = useState(false)

  const neighbors = allUsers.filter(u => u.id !== user?.id)

  const destName  = useCustomDest ? (customDest || 'Custom destination') : PRESET_ROUTES.find(r=>r.id===selectedId)?.name
  const destMiles = useCustomDest ? parseFloat(customMiles)||null : PRESET_ROUTES.find(r=>r.id===selectedId)?.dist
  const destTime  = useCustomDest ? (customMiles ? estimateTime(parseFloat(customMiles)) : '') : PRESET_ROUTES.find(r=>r.id===selectedId)?.time
  const finalTime = useCustomTime ? customTime : time

  const TIMES = ['7:00 AM','7:30 AM','8:00 AM','8:30 AM','9:00 AM','4:00 PM','5:00 PM','6:00 PM']

  if (sent) return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-slate-50">
      <div className="w-20 h-20 bg-sky-100 rounded-3xl flex items-center justify-center mb-4">
        <PartyPopper size={36} className="text-sky-500" />
      </div>
      <h1 className="text-2xl font-extrabold text-slate-800 mb-2">Walk Request Sent!</h1>
      <p className="text-slate-500 text-sm text-center mb-6 leading-relaxed">
        Your neighbours have been notified about the walk to <strong>{destName}</strong> at <strong>{finalTime}</strong>.
      </p>
      <div className="w-full bg-white rounded-2xl p-4 mb-4 shadow-sm">
        <p className="text-xs font-bold text-slate-400 uppercase mb-3">Notified ({neighbors.length} neighbours)</p>
        {neighbors.length === 0 && <p className="text-sm text-slate-400 text-center py-2">No other users yet — invite friends to join!</p>}
        {neighbors.map(u => (
          <div key={u.id} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ backgroundColor: u.color }}>{u.avatar}</div>
            <span className="flex-1 font-semibold text-slate-700 text-sm">{u.name}</span>
            <div className="flex items-center gap-1 text-emerald-500">
              <Bell size={12} /><span className="text-xs font-semibold">Notified</span>
            </div>
          </div>
        ))}
      </div>
      <div className="w-full bg-sky-50 rounded-2xl p-4 mb-6 border border-sky-100">
        <p className="text-sky-800 font-bold text-sm mb-3">Walk Details</p>
        <div className="flex items-center gap-2 mb-1.5">
          <MapPin size={12} className="text-sky-500 flex-shrink-0" />
          <p className="text-sky-600 text-xs">{destName}{destMiles ? ` · ${destMiles} mi` : ''}</p>
        </div>
        <div className="flex items-center gap-2 mb-1.5">
          <Clock size={12} className="text-sky-500 flex-shrink-0" />
          <p className="text-sky-600 text-xs">{finalTime}</p>
        </div>
        <div className="flex items-center gap-2">
          <Footprints size={12} className="text-sky-500 flex-shrink-0" />
          <p className="text-sky-600 text-xs">Meet at 8181 Fannin St Playground</p>
        </div>
      </div>
      <button onClick={() => nav('/communities')}
        className="w-full flex items-center justify-center gap-2 bg-sky-500 text-white rounded-2xl py-4 font-extrabold text-base shadow-lg shadow-sky-200">
        View in Communities <ChevronRight size={18} />
      </button>
    </div>
  )

  return (
    <div>
      <div className="bg-white flex items-center gap-3 px-4 py-3 border-b border-slate-100">
        <button onClick={() => nav(-1)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100">
          <ArrowLeft size={16} className="text-slate-600" />
        </button>
        <h1 className="text-lg font-extrabold text-slate-800">New Walk Request</h1>
      </div>

      <div className="p-4 pb-10">
        {/* Creator */}
        <div className="flex items-center gap-3 bg-white rounded-2xl p-4 mb-5 shadow-sm border border-slate-100">
          <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm" style={{ backgroundColor: user?.color }}>{user?.avatar}</div>
          <div><p className="font-bold text-slate-800 text-sm">{user?.name}</p><p className="text-xs text-slate-400">Creating a walk request</p></div>
        </div>

        {/* ── Destination ─────────────────────────────────── */}
        <p className="text-xs font-bold text-slate-400 uppercase mb-2 tracking-wide">Destination</p>

        {/* Type your own */}
        <div className={`bg-white rounded-2xl p-3 mb-2 border-2 transition-colors ${useCustomDest ? 'border-sky-500 bg-sky-50' : 'border-slate-100'}`}>
          <div className="flex items-center gap-2 mb-2">
            <Search size={15} className="text-slate-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Type any destination…"
              value={customDest}
              onFocus={() => setUseCustomDest(true)}
              onChange={e => { setCustomDest(e.target.value); setUseCustomDest(true) }}
              className="flex-1 text-sm text-slate-700 bg-transparent outline-none placeholder:text-slate-300"
            />
            {useCustomDest && <Check size={16} className="text-sky-500 flex-shrink-0" />}
          </div>
          {useCustomDest && (
            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-sky-100">
              <MapPin size={13} className="text-slate-400 flex-shrink-0" />
              <input
                type="number"
                step="0.1"
                min="0.1"
                placeholder="Distance in miles (e.g. 1.5)"
                value={customMiles}
                onChange={e => setCustomMiles(e.target.value)}
                className="flex-1 text-sm text-slate-700 bg-transparent outline-none placeholder:text-slate-300"
              />
              <span className="text-xs text-slate-400 font-medium">mi</span>
            </div>
          )}
          {useCustomDest && destMiles && (
            <p className="text-xs text-sky-500 font-semibold mt-1 ml-5">{destMiles} mi · {estimateTime(destMiles)}</p>
          )}
        </div>

        {/* Or pick a preset */}
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mb-1.5 mt-1 ml-1">Or pick a popular spot</p>
        {PRESET_ROUTES.map(r => (
          <button key={r.id} onClick={() => { setSelectedId(r.id); setUseCustomDest(false) }}
            className={`w-full flex items-center gap-3 rounded-2xl p-3.5 mb-2 text-left border-2 transition-colors ${!useCustomDest && selectedId===r.id ? 'border-sky-500 bg-sky-50' : 'border-transparent bg-white shadow-sm hover:border-slate-200'}`}>
            <span className="text-xl">{r.icon}</span>
            <div className="flex-1">
              <p className="font-bold text-slate-800 text-sm">{r.name}</p>
              <p className="text-xs text-slate-400 mt-0.5">{r.dist} mi · {r.time}</p>
            </div>
            {!useCustomDest && selectedId===r.id && <Check size={16} className="text-sky-500 flex-shrink-0" />}
          </button>
        ))}

        {/* ── Time ────────────────────────────────────────── */}
        <p className="text-xs font-bold text-slate-400 uppercase mb-2 mt-5 tracking-wide">Start Time</p>
        <div className="flex gap-2 overflow-x-auto pb-2 mb-2">
          {TIMES.map(t => (
            <button key={t} onClick={() => { setTime(t); setUseCustomTime(false) }}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${!useCustomTime && time===t ? 'bg-sky-500 text-white border-sky-500' : 'bg-white text-slate-500 border-slate-200 hover:border-sky-300'}`}>
              {t}
            </button>
          ))}
        </div>
        {/* Custom time input */}
        <div className={`flex items-center gap-2 bg-white border-2 rounded-2xl px-4 py-3 mb-4 transition-colors ${useCustomTime ? 'border-sky-500 bg-sky-50' : 'border-slate-100'}`}>
          <Clock size={15} className="text-slate-400 flex-shrink-0" />
          <input
            type="time"
            value={customTime}
            onFocus={() => setUseCustomTime(true)}
            onChange={e => { setCustomTime(e.target.value); setUseCustomTime(true) }}
            className="flex-1 text-sm text-slate-700 bg-transparent outline-none"
          />
          <span className="text-xs text-slate-400">custom time</span>
          {useCustomTime && customTime && <Check size={14} className="text-sky-500" />}
        </div>

        {/* ── Note ─────────────────────────────────────────── */}
        <p className="text-xs font-bold text-slate-400 uppercase mb-2 tracking-wide">Note (optional)</p>
        <textarea value={note} onChange={e => setNote(e.target.value)} rows={3}
          placeholder="e.g. My daughter has swimming class. Would love the company! Kids welcome 🏊"
          className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-sm text-slate-700 resize-none outline-none mb-4 placeholder:text-slate-300 focus:border-sky-300 transition-colors" />

        {/* ── Notify toggle ─────────────────────────────────── */}
        <div className="flex items-center justify-between bg-white rounded-2xl p-4 mb-4 shadow-sm border border-slate-100">
          <div>
            <p className="font-bold text-slate-800 text-sm">Notify all neighbours</p>
            <p className="text-xs text-slate-400">{neighbors.length} people in 8181 Fannin St</p>
          </div>
          <button onClick={() => setNotify(!notify)}
            className={`w-12 h-7 rounded-full transition-colors relative ${notify ? 'bg-sky-500' : 'bg-slate-200'}`}>
            <div className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-all ${notify ? 'right-0.5' : 'left-0.5'}`} />
          </button>
        </div>

        {/* ── Preview ──────────────────────────────────────── */}
        <div className="bg-slate-50 rounded-2xl p-4 mb-5 border border-slate-200">
          <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Preview notification</p>
          <div className="flex items-start gap-2">
            <MapPin size={13} className="text-slate-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-slate-600 leading-relaxed">
              <strong>{user?.name?.split(' ')[0]}</strong> is walking to <strong>{destName}</strong>
              {destMiles ? ` (${destMiles} mi)` : ''} at <strong>{finalTime}</strong>. Join from 8181 Fannin St!
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            if (!destName || destName === 'Custom destination') { showToast('Please enter a destination', 'error'); return }
            setSent(true)
            showToast(`Walk request sent to ${neighbors.length} neighbours! 🏃`)
          }}
          className="w-full flex items-center justify-center gap-2 bg-sky-500 text-white rounded-2xl py-4 font-extrabold text-base shadow-lg shadow-sky-200">
          <Send size={18} /> Send Walk Request
        </button>
      </div>
    </div>
  )
}
