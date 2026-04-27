import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useGoogleFit } from '../hooks/useGoogleFit'
import { useContacts } from '../hooks/useContacts'
import Avatar from '../components/Avatar'
import {
  ArrowLeft, Activity, Bluetooth, Users, RefreshCw,
  CheckCircle, XCircle, AlertCircle,
  Heart, Footprints, Flame, WifiOff, UserPlus, UserCheck, Phone, Clock
} from 'lucide-react'

function StatusBadge({ status }) {
  const map = {
    connected:    { color:'text-emerald-600', bg:'bg-emerald-50 border-emerald-200', icon: CheckCircle, label:'Connected'     },
    connecting:   { color:'text-amber-600',   bg:'bg-amber-50 border-amber-200',     icon: RefreshCw,   label:'Connecting…'   },
    disconnected: { color:'text-slate-500',   bg:'bg-slate-50 border-slate-200',     icon: WifiOff,     label:'Not connected' },
    error:        { color:'text-red-600',     bg:'bg-red-50 border-red-200',         icon: XCircle,     label:'Error'         },
    unsupported:  { color:'text-slate-400',   bg:'bg-slate-50 border-slate-200',     icon: AlertCircle, label:'Not supported' },
    done:         { color:'text-emerald-600', bg:'bg-emerald-50 border-emerald-200', icon: CheckCircle, label:'Loaded'        },
    idle:         { color:'text-slate-500',   bg:'bg-slate-50 border-slate-200',     icon: Users,       label:'Not fetched'   },
  }
  const s = map[status] || map.idle
  const Icon = s.icon
  return (
    <span className={`flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg border ${s.bg} ${s.color}`}>
      <Icon size={10} /> {s.label}
    </span>
  )
}

export default function Integrations() {
  const nav = useNavigate()
  const { user, allUsers, showToast, sendFriendRequest, sentRequests, followUser, unfollowUser } = useApp()
  const gfit     = useGoogleFit()
  const contacts = useContacts()
  const [matches,  setMatches]  = useState([])
  const [searched, setSearched] = useState(false)

  const followingIds = user?.followingIds || []

  function requestStatus(targetId) {
    if (followingIds.includes(targetId)) return 'friends'
    const req = sentRequests?.find(r => r.to_user_id === targetId)
    if (req?.status === 'pending') return 'pending'
    return 'none'
  }

  async function handlePickContacts() {
    const picked = await contacts.pickContacts()
    setSearched(true)
    if (picked.length === 0) return
    const others = allUsers.filter(u => u.id !== user?.id)
    const matched = picked.flatMap(c => {
      if (!c.phone) return []
      const cPhone = c.phone.replace(/\D/g, '')
      return others.filter(u => u.phone && u.phone.replace(/\D/g, '') === cPhone)
    })
    const unique = [...new Map(matched.map(u => [u.id, u])).values()]
    setMatches(unique)
    if (unique.length > 0) showToast(`Found ${unique.length} neighbour${unique.length > 1 ? 's' : ''} on NeighborFit! 🎉`)
    else showToast(`${picked.length} contacts imported — none on NeighborFit yet`)
  }

  return (
    <div className="pb-10">
      {/* Header */}
      <div className="bg-white flex items-center gap-3 px-4 py-3 border-b border-slate-100">
        <button onClick={() => nav(-1)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100">
          <ArrowLeft size={16} className="text-slate-600" />
        </button>
        <h1 className="text-base font-extrabold text-slate-800">Integrations</h1>
      </div>

      <div className="p-4 space-y-4">

        {/* ── Google Fit ─────────────────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center gap-3 p-4 border-b border-slate-50">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <Activity size={20} className="text-green-500" />
            </div>
            <div className="flex-1">
              <p className="font-extrabold text-slate-800">Google Fit</p>
              <p className="text-xs text-slate-400">Steps · Calories · Heart Rate</p>
            </div>
            <StatusBadge status={gfit.status} />
          </div>

          {/* Live data when connected */}
          {gfit.status === 'connected' && gfit.fitData && (
            <div className="grid grid-cols-3 divide-x divide-slate-100 mt-2">
              {[
                { icon: Footprints, val: gfit.fitData.steps.toLocaleString(), label:'Steps today', color:'#0EA5E9' },
                { icon: Flame,      val: gfit.fitData.calories,               label:'Calories',    color:'#F97316' },
                { icon: Heart,      val: gfit.fitData.restingHR > 0 ? `${gfit.fitData.restingHR} bpm` : '—', label:'Resting HR', color:'#EF4444' },
              ].map(s => {
                const Icon = s.icon
                return (
                  <div key={s.label} className="flex flex-col items-center py-3">
                    <Icon size={14} style={{ color: s.color }} className="mb-1" />
                    <p className="font-extrabold text-sm" style={{ color: s.color }}>{s.val}</p>
                    <p className="text-[10px] text-slate-400">{s.label}</p>
                  </div>
                )
              })}
            </div>
          )}

          {gfit.error && (
            <div className="px-4 py-2 bg-red-50">
              <p className="text-xs text-red-500">{gfit.error}</p>
            </div>
          )}

          <div className="flex gap-2 p-4 pt-3">
            {gfit.status === 'connected' ? (
              <>
                <button onClick={() => gfit.refresh()} disabled={gfit.loading}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-slate-100 rounded-xl py-2.5 text-sm font-bold text-slate-600">
                  <RefreshCw size={14} className={gfit.loading ? 'animate-spin' : ''} /> Refresh
                </button>
                <button onClick={gfit.disconnect}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-red-50 rounded-xl py-2.5 text-sm font-bold text-red-500">
                  <XCircle size={14} /> Disconnect
                </button>
              </>
            ) : (
              <button onClick={gfit.connect} disabled={gfit.status === 'connecting'}
                className="w-full flex items-center justify-center gap-2 bg-green-500 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl py-3 font-bold text-sm">
                <Activity size={15} />
                {gfit.status === 'connecting' ? 'Opening Google…' : 'Connect Google Fit'}
              </button>
            )}
          </div>
        </div>

        {/* ── BLE Heart Rate Monitor ──────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center gap-3 p-4 border-b border-slate-50">
            <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center">
              <Bluetooth size={20} className="text-sky-500" />
            </div>
            <div className="flex-1">
              <p className="font-extrabold text-slate-800">Bluetooth HR Monitor</p>
              <p className="text-xs text-slate-400">Live heart rate during walks & runs</p>
            </div>
            <StatusBadge status={user?.watch && user.watch !== 'No device' ? 'connected' : 'disconnected'} />
          </div>


          {user?.watch && user.watch !== 'No device' && (
            <div className="px-4 pt-2">
              <p className="text-xs text-slate-500">Last paired: <span className="font-semibold text-slate-700">{user.watch}</span></p>
            </div>
          )}

          <div className="px-4 py-4">
            <button onClick={() => { nav('/live-walk'); showToast('Start a walk to pair your HR monitor') }}
              className="w-full flex items-center justify-center gap-2 bg-sky-500 text-white rounded-xl py-3 font-bold text-sm">
              <Bluetooth size={15} /> Pair during Live Walk
            </button>
          </div>
        </div>

        {/* ── Find Friends via Contacts ────────────────────────────── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center gap-3 p-4 border-b border-slate-50">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <Users size={20} className="text-purple-500" />
            </div>
            <div className="flex-1">
              <p className="font-extrabold text-slate-800">Find Friends</p>
              <p className="text-xs text-slate-400">Match your contacts with NeighborFit users</p>
            </div>
            <StatusBadge status={contacts.supported ? (searched ? contacts.status : 'idle') : 'unsupported'} />
          </div>

          {matches.length > 0 && (
            <div className="px-4 py-3 border-b border-slate-50">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">
                {matches.length} neighbour{matches.length > 1 ? 's' : ''} on NeighborFit
              </p>
              {matches.map(f => {
                const status = requestStatus(f.id)
                return (
                  <div key={f.id} className="flex items-center gap-3 py-2.5 border-b border-slate-50 last:border-0">
                    <Avatar initials={f.avatar || f.name.slice(0,2).toUpperCase()} color={f.color || '#8B5CF6'} size={42} />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800 text-sm truncate">{f.name}</p>
                      <p className="text-xs text-slate-400">@{f.username}</p>
                    </div>
                    {status === 'friends' && (
                      <span className="flex items-center gap-1 bg-emerald-50 text-emerald-600 rounded-xl px-3 py-2 text-xs font-bold border border-emerald-100">
                        <UserCheck size={13} /> Friends
                      </span>
                    )}
                    {status === 'pending' && (
                      <span className="flex items-center gap-1 bg-amber-50 text-amber-600 rounded-xl px-3 py-2 text-xs font-bold border border-amber-100">
                        <Clock size={13} /> Requested
                      </span>
                    )}
                    {status === 'none' && (
                      <button
                        onClick={async () => {
                          const ok = await sendFriendRequest(f.id)
                          if (ok) showToast(`Request sent to @${f.username}! 📨`)
                        }}
                        className="flex items-center gap-1.5 bg-purple-500 text-white rounded-xl px-3 py-2 text-xs font-bold">
                        <UserPlus size={13} /> Add Friend
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {searched && matches.length === 0 && contacts.status === 'done' && (
            <div className="px-4 py-4 text-center">
              <p className="text-sm font-semibold text-slate-500">No contacts on NeighborFit yet</p>
              <p className="text-xs text-slate-400 mt-1">Use the Friends tab to search by username</p>
            </div>
          )}

          {!contacts.supported && (
            <div className="px-4 py-3 bg-amber-50 border-t border-amber-100">
              <p className="text-xs font-semibold text-amber-700 mb-1">⚠️ Android Chrome only</p>
              <p className="text-xs text-amber-600 leading-relaxed">
                Contact Picker works on Android Chrome. Use the <strong>Friends tab</strong> to search by username on other devices.
              </p>
            </div>
          )}

          <div className="p-4">
            <button onClick={handlePickContacts}
              disabled={!contacts.supported || contacts.status === 'loading'}
              className="w-full flex items-center justify-center gap-2 bg-purple-500 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-xl py-3 font-bold text-sm">
              <Phone size={15} />
              {contacts.status === 'loading' ? 'Loading contacts…' : 'Import Contacts'}
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
