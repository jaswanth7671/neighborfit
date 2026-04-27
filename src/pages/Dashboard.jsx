import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Avatar from '../components/Avatar'
import NotificationDrawer from '../components/NotificationDrawer'
import {
  Bell, Footprints, Flame, Route, Heart, Activity,
  Moon, Dumbbell, ChevronRight, Plus, Play, Bluetooth
} from 'lucide-react'

const DAY_LABELS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

function buildWeeklyData(activities, userId) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - (6 - i))
    const key = d.toDateString()
    const dayActs = activities.filter(a => a.userId === userId && new Date(a.date).toDateString() === key)
    return {
      d:    DAY_LABELS[d.getDay()],
      c:    dayActs.reduce((s, a) => s + (a.calories  || 0), 0),
      s:    dayActs.reduce((s, a) => s + (a.steps     || 0), 0),
      mi:   dayActs.reduce((s, a) => s + (a.distance  || 0), 0),
      date: d,
    }
  })
}

export default function Dashboard() {
  const nav = useNavigate()
  const { user, activities, unread, setDrawerOpen } = useApp()

  const myActs   = useMemo(() => activities.filter(a => a.userId === user.id), [activities, user.id])
  const weekData = useMemo(() => buildWeeklyData(activities, user.id), [activities, user.id])

  // Today stats
  const todayKey  = new Date().toDateString()
  const todayActs = myActs.filter(a => new Date(a.date).toDateString() === todayKey)
  const todaySteps = todayActs.reduce((s, a) => s + (a.steps    || 0), 0)
  const todayCals  = todayActs.reduce((s, a) => s + (a.calories || 0), 0)
  const todayMiles = todayActs.reduce((s, a) => s + (a.distance || 0), 0)

  const maxCal = Math.max(1, ...weekData.map(d => d.c))
  const [selectedDay, setSelectedDay] = useState(6) // today

  // Last known HR from most recent activity
  const lastHR     = myActs[0]?.avgHR || '—'
  const btConnected = myActs[0]?.btDevice
  const pct = Math.min(((user.weeklyDone || 0) / (user.weeklyGoal || 10)) * 100, 100)

  // Recent 3 activities
  const recentActs = myActs.slice(0, 3)

  return (
    <div className="relative p-4 pb-6">
      <NotificationDrawer />

      {/* Header */}
      <div className="flex justify-between items-center mb-5">
        <div>
          <p className="text-slate-400 text-sm font-medium">
            {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'}
          </p>
          <h1 className="text-2xl font-extrabold text-slate-800">{user.name.split(' ')[0]}</h1>
        </div>
        <div className="flex items-center gap-3">
          <button className="relative w-9 h-9 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100"
            onClick={() => setDrawerOpen(true)}>
            <Bell size={18} className="text-slate-600" />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{unread}</span>
            )}
          </button>
          <button onClick={() => nav('/profile')}>
            <Avatar initials={user.avatar} color={user.color} size={38} />
          </button>
        </div>
      </div>

      {/* Today stats */}
      <p className="text-base font-extrabold text-slate-800 mb-2">Today</p>
      <div className="flex gap-2 mb-4">
        {[
          { icon: Footprints, label:'Steps',    val: todaySteps > 0 ? todaySteps.toLocaleString() : '—',    unit:'steps', color:'#0EA5E9', bg:'#EFF6FF' },
          { icon: Flame,      label:'Calories', val: todayCals  > 0 ? todayCals                   : '—',    unit:'kcal',  color:'#F97316', bg:'#FFF7ED' },
          { icon: Route,      label:'Distance', val: todayMiles > 0 ? todayMiles.toFixed(1)        : '—',   unit:'mi',    color:'#10B981', bg:'#F0FDF4' },
        ].map(s => {
          const Icon = s.icon
          return (
            <div key={s.label} className="flex-1 bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-2" style={{ backgroundColor: s.bg }}>
                <Icon size={16} style={{ color: s.color }} />
              </div>
              <p className="font-extrabold text-lg leading-none" style={{ color: s.color }}>{s.val}</p>
              <p className="text-[10px] text-slate-400 mt-1">{s.unit}</p>
              <p className="text-[10px] text-slate-500 font-medium">{s.label}</p>
            </div>
          )
        })}
      </div>

      {/* Weekly goal */}
      <div className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-slate-100">
        <div className="flex justify-between mb-2">
          <span className="font-bold text-slate-800 text-sm">Weekly Goal</span>
          <span className="font-bold text-sky-500 text-sm">
            {(user.weeklyDone || 0).toFixed(1)} / {user.weeklyGoal || 10} mi
          </span>
        </div>
        <div className="h-2 bg-slate-100 rounded-full mb-2">
          <div className="h-2 bg-sky-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <Flame size={11} className="text-orange-400" />
            {user.streak || 0}-day streak
          </span>
          <span className="flex items-center gap-1">
            <Activity size={11} className="text-sky-400" />
            {weekData.reduce((s, d) => s + d.c, 0).toLocaleString()} cal this week
          </span>
        </div>
      </div>

      {/* Device / HR card */}
      <div className="bg-slate-900 rounded-2xl p-4 mb-4">
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-white/10 rounded-lg flex items-center justify-center">
              <Bluetooth size={14} className="text-white" />
            </div>
            <span className="text-white font-bold text-sm">
              {btConnected || 'No device paired'}
            </span>
          </div>
          <span className={`text-[11px] font-semibold px-2 py-1 rounded-lg ${btConnected ? 'text-emerald-400 bg-emerald-400/10' : 'text-slate-400 bg-white/5'}`}>
            {btConnected ? 'Last used' : 'Not paired'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: Heart,    val: lastHR !== '—' ? `${lastHR} bpm` : '— bpm', label:'Last HR',   color:'#F87171' },
            { icon: Activity, val: `${myActs.length} total`,                    label:'Activities', color:'#60A5FA' },
            { icon: Route,    val: `${(user.miles || 0).toFixed(1)} mi`,        label:'All-time',  color:'#34D399' },
          ].map(s => {
            const Icon = s.icon
            return (
              <div key={s.label} className="bg-white/5 rounded-xl p-2.5 text-center">
                <Icon size={14} style={{ color: s.color }} className="mx-auto mb-1" />
                <p className="text-white text-xs font-bold">{s.val}</p>
                <p className="text-slate-500 text-[10px] mt-0.5">{s.label}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Weekly bar chart */}
      <p className="text-base font-extrabold text-slate-800 mb-2">This Week</p>
      <div className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-slate-100">
        <div className="flex items-end justify-between gap-1 mb-3">
          {weekData.map((d, i) => {
            const h = Math.max((d.c / maxCal) * 72, d.c > 0 ? 8 : 4)
            const isSelected = i === selectedDay
            const isToday    = i === 6
            return (
              <button key={i} onClick={() => setSelectedDay(i)}
                className="flex flex-col items-center flex-1 gap-1 group">
                <span className={`text-[9px] font-semibold transition-colors ${isSelected ? 'text-sky-500' : 'text-transparent group-hover:text-slate-400'}`}>
                  {d.c > 0 ? d.c : ''}
                </span>
                <div className="w-full rounded-md transition-all duration-200"
                  style={{ height: h, backgroundColor: isSelected ? '#0EA5E9' : isToday ? '#BAE6FD' : '#E2E8F0' }} />
                <span className={`text-[10px] font-semibold transition-colors ${isSelected ? 'text-sky-500' : 'text-slate-400'}`}>{d.d}</span>
              </button>
            )
          })}
        </div>
        <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
          <p className="text-xs font-bold text-slate-500">
            {weekData[selectedDay].d}{selectedDay === 6 ? ' · Today' : ''}
          </p>
          {weekData[selectedDay].c > 0 ? (
            <div className="flex gap-4">
              {[
                { v: weekData[selectedDay].c,             l:'cal',   color:'#F97316' },
                { v: weekData[selectedDay].s.toLocaleString(), l:'steps', color:'#0EA5E9' },
                { v: weekData[selectedDay].mi.toFixed(1), l:'miles', color:'#10B981' },
              ].map(s => (
                <div key={s.l} className="text-center">
                  <p className="text-sm font-extrabold" style={{ color: s.color }}>{s.v}</p>
                  <p className="text-[10px] text-slate-400">{s.l}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No activity</p>
          )}
        </div>
      </div>

      {/* Recent activities */}
      {recentActs.length > 0 && (
        <>
          <div className="flex justify-between items-center mb-2">
            <p className="text-base font-extrabold text-slate-800">Recent Activities</p>
            <button className="text-sky-500 text-sm font-semibold" onClick={() => nav('/profile')}>See all</button>
          </div>
          {recentActs.map(a => (
            <button key={a.id} onClick={() => nav(`/activity/${a.id}`)}
              className="w-full flex items-center gap-3 bg-white rounded-2xl p-3 mb-2 shadow-sm border border-slate-100 text-left hover:border-sky-100 transition-colors">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${a.type==='run' ? 'bg-red-50' : 'bg-emerald-50'}`}>
                {a.type === 'run'
                  ? <Activity   size={20} className="text-red-400" />
                  : <Footprints size={20} className="text-emerald-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-800 text-sm truncate">{a.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {new Date(a.date).toLocaleDateString('en-US',{month:'short',day:'numeric'})} · {a.distance} mi · {a.calories} cal
                </p>
              </div>
              <div className="flex items-center gap-1">
                <Heart size={12} className="text-red-400" />
                <span className="text-xs text-slate-500 font-semibold">{a.avgHR}</span>
              </div>
            </button>
          ))}
        </>
      )}

      {/* Empty state */}
      {recentActs.length === 0 && (
        <div className="flex flex-col items-center py-8 text-center">
          <div className="w-16 h-16 bg-sky-50 rounded-3xl flex items-center justify-center mb-3">
            <Footprints size={28} className="text-sky-400" />
          </div>
          <p className="font-bold text-slate-700 mb-1">No activities yet</p>
          <p className="text-sm text-slate-400">Start your first walk to see your stats here</p>
        </div>
      )}

      {/* CTAs */}
      <div className="flex gap-3 mt-3">
        <button onClick={() => nav('/live-walk')}
          className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 text-white rounded-2xl py-4 font-extrabold text-base shadow-lg shadow-emerald-200 hover:bg-emerald-400 transition-colors">
          <Play size={18} fill="white" /> Start Walk
        </button>
        <button onClick={() => nav('/walk-request')}
          className="flex-1 flex items-center justify-center gap-2 bg-sky-500 text-white rounded-2xl py-4 font-extrabold text-base shadow-lg shadow-sky-200 hover:bg-sky-400 transition-colors">
          <Plus size={18} /> New Request
        </button>
      </div>
    </div>
  )
}
