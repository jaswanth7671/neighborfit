import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Avatar from '../components/Avatar'
import { MapPin, Watch, Activity, Footprints, Flame, Route, LogOut, Users, ChevronRight, Zap, Ruler, Star, RotateCcw, Medal, Plug } from 'lucide-react'

const ACHIEVEMENT_ICONS = {
  'Early Bird': '🌅','Social Butterfly': '🦋','100 Walks': Medal,'Group Leader': Star,
  'Speed Demon': Zap,'500 Miles': Route,'Consistent': RotateCcw,'Top 3': Star,
  'Zen Walker': '🌿','200 Walks': Footprints,'Streak Master': Flame,'Community Star': Star,
  'Marathon Ready': Activity,'1000 Miles': Route,'Heart Zone Master': '❤️','#1 Leaderboard': Medal,
  'Welcome!': Star,
}

export default function Profile() {
  const nav = useNavigate()
  const { user, logout, activities } = useApp()

  // Guard: during logout the user becomes null before navigation fires
  if (!user) return null

  const myActs = activities.filter(a => a.userId === user.id)
  // Recompute totals live from real activities (overrides stale user object)
  const totalMiles = myActs.reduce((s,a) => s+(a.distance||0), 0)
  const totalCals  = myActs.reduce((s,a) => s+(a.calories||0), 0)
  const totalWalks = myActs.filter(a => a.type==='walk').length
  const totalRuns  = myActs.filter(a => a.type==='run').length

  return (
    <div className="pb-6">
      {/* Hero */}
      <div className="bg-white flex flex-col items-center py-7 px-5 border-b border-slate-100 mb-4">
        <Avatar initials={user.avatar} color={user.color} size={72} />
        <h1 className="text-xl font-extrabold text-slate-800 mt-3">{user.name}</h1>
        <p className="text-xs text-slate-400">@{user.username}</p>
        <p className="text-sm text-slate-600 mt-2 text-center leading-relaxed max-w-xs">{user.bio}</p>
        <div className="flex items-center gap-1 mt-1.5">
          <MapPin size={11} className="text-slate-400" />
          <p className="text-xs text-slate-400">8181 Fannin St</p>
        </div>

        <div className="flex gap-6 mt-4 bg-slate-50 rounded-2xl px-6 py-3">
          {[{v:user.followers,l:'Followers'},{v:user.following,l:'Following'},{v:myActs.length,l:'Activities'}].map((s,i)=>(
            <React.Fragment key={s.l}>
              {i>0 && <div className="w-px bg-slate-200" />}
              <div className="text-center">
                <p className="text-xl font-extrabold text-slate-800">{s.v}</p>
                <p className="text-[10px] text-slate-400">{s.l}</p>
              </div>
            </React.Fragment>
          ))}
        </div>

        <div className="flex items-center gap-2 mt-3 bg-slate-900 px-4 py-2 rounded-full">
          <Watch size={12} className="text-emerald-400" />
          <span className="text-emerald-400 text-xs font-semibold">{user.watch} · Connected</span>
        </div>
      </div>

      <div className="px-4">
        {/* All-time stats */}
        <p className="text-base font-extrabold text-slate-800 mb-2">All-Time Stats</p>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {[
            { icon: Route, label:'Total Miles', val: totalMiles.toFixed(1), unit:'miles', color:'#0EA5E9', bg:'#EFF6FF' },
            { icon: Flame, label:'Calories', val: Math.round(totalCals).toLocaleString(), unit:'kcal', color:'#F97316', bg:'#FFF7ED' },
            { icon: Activity, label:'Runs', val: totalRuns, unit:'runs', color:'#EF4444', bg:'#FEF2F2' },
            { icon: Footprints, label:'Walks', val: totalWalks, unit:'walks', color:'#10B981', bg:'#F0FDF4' },
          ].map(s => {
            const Icon = s.icon
            return (
              <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style={{ backgroundColor: s.bg }}>
                  <Icon size={18} style={{ color: s.color }} />
                </div>
                <p className="font-extrabold text-xl leading-none" style={{ color: s.color }}>{s.val}</p>
                <p className="text-[10px] text-slate-400 mt-1">{s.unit}</p>
                <p className="text-xs text-slate-500 font-medium">{s.label}</p>
              </div>
            )
          })}
        </div>

        {/* Personal records */}
        <p className="text-base font-extrabold text-slate-800 mb-2">Personal Records</p>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-4 divide-y divide-slate-50">
          {[
            { icon: Zap, label:'Fastest Mile', val: user.pr.mile, color:'#F59E0B' },
            { icon: Ruler, label:'Longest Activity', val: user.pr.longest, color:'#8B5CF6' },
            { icon: Flame, label:'Most Calories / Day', val: `${user.pr.maxCal} kcal`, color:'#F97316' },
            { icon: RotateCcw, label:'Current Streak', val: `${user.streak} days`, color:'#0EA5E9' },
          ].map(({ icon: Icon, label, val, color }) => (
            <div key={label} className="flex items-center gap-3 px-4 py-3">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: color + '18' }}>
                <Icon size={14} style={{ color }} />
              </div>
              <span className="flex-1 text-sm text-slate-500">{label}</span>
              <span className="font-extrabold text-slate-800 text-sm">{val}</span>
            </div>
          ))}
        </div>

        {/* Achievements */}
        <p className="text-base font-extrabold text-slate-800 mb-2">Achievements</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {user.achievements.map(a => {
            const IconOrEmoji = ACHIEVEMENT_ICONS[a]
            // Lucide icons use forwardRef → typeof === 'object', not 'function'
            const isComponent = IconOrEmoji && typeof IconOrEmoji !== 'string'
            return (
              <div key={a} className="bg-white rounded-xl px-3 py-2 text-center shadow-sm border border-slate-100 min-w-[76px]">
                {isComponent
                  ? <IconOrEmoji size={20} className="text-sky-500 mx-auto mb-1" />
                  : <p className="text-xl mb-1">{IconOrEmoji || '🏅'}</p>}
                <p className="text-[10px] text-slate-500 font-semibold leading-tight">{a}</p>
              </div>
            )
          })}
        </div>

        {/* Recent activities */}
        <p className="text-base font-extrabold text-slate-800 mb-2">Recent Activities</p>
        {myActs.map(a => (
          <button key={a.id} onClick={() => nav(`/activity/${a.id}`)}
            className="w-full flex items-center gap-3 bg-white rounded-2xl p-3 mb-2 shadow-sm border border-slate-100 text-left hover:border-sky-100 transition-colors">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${a.type==='run'?'bg-red-50':'bg-emerald-50'}`}>
              {a.type==='run'
                ? <Activity size={18} className="text-red-400" />
                : <Footprints size={18} className="text-emerald-400" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-800 text-sm truncate">{a.title}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {(() => { try { return new Date(a.date).toLocaleDateString('en-US',{month:'short',day:'numeric'}) } catch { return a.date } })()}
                {' '}· {a.distance} mi · {a.avgHR} bpm
              </p>
            </div>
            <span className="text-xs font-bold text-orange-500">{a.calories} cal</span>
          </button>
        ))}

        {/* Integrations button */}
        <button onClick={() => nav('/integrations')}
          className="w-full flex items-center gap-3 bg-white rounded-2xl p-4 mb-3 shadow-sm border border-slate-100 text-left hover:border-sky-100 transition-colors">
          <div className="w-9 h-9 bg-sky-50 rounded-xl flex items-center justify-center">
            <Plug size={18} className="text-sky-500" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-slate-800 text-sm">Integrations</p>
            <p className="text-xs text-slate-400 mt-0.5">Google Fit · BLE HR · Contacts</p>
          </div>
          <ChevronRight size={16} className="text-slate-300" />
        </button>

        {/* Actions */}
        <div className="flex gap-3 mt-1">
          <button onClick={() => { logout(); nav('/') }}
            className="flex-1 flex items-center justify-center gap-2 bg-slate-100 text-slate-600 rounded-2xl py-3.5 font-bold text-sm hover:bg-slate-200 transition-colors">
            <Users size={16} /> Switch User
          </button>
          <button onClick={() => { logout(); nav('/') }}
            className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-500 rounded-2xl py-3.5 font-bold text-sm hover:bg-red-100 transition-colors">
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </div>
    </div>
  )
}
