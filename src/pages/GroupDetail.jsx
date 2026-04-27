import React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getGroupById, ROUTE_COORDS } from '../data'
import Avatar from '../components/Avatar'
import MapView from '../components/MapView'
import { useApp } from '../context/AppContext'
import { ArrowLeft, MapPin, Clock, Map, BarChart2, Flame, Footprints, Route, UserPlus, Watch } from 'lucide-react'

export default function GroupDetail() {
  const nav = useNavigate()
  const { id } = useParams()
  const { showToast, allUsers, user } = useApp()
  const group = getGroupById(id)
  if (!group) return <div className="p-4 text-slate-400">Group not found</div>

  // Look up group members from context users; fall back to a placeholder
  const getUserById = uid => allUsers.find(u => u.id === uid)
    || { id: uid, avatar: '?', color: '#94A3B8', name: 'Neighbour', bio: 'NeighborFit member', watch: '—', streak: 0 }
  const members = group.members.map(uid => getUserById(uid))
  const medals = ['🥇','🥈','🥉']
  const routeCoords = ROUTE_COORDS[id]

  return (
    <div className="pb-8">
      <div className="bg-sky-500 px-4 pt-10 pb-8 text-center relative">
        <button onClick={() => nav(-1)} className="absolute left-4 top-4 bg-white/20 rounded-full p-2 hover:bg-white/30 transition-colors">
          <ArrowLeft size={18} className="text-white" />
        </button>
        <p className="text-5xl mb-2">{group.emoji}</p>
        <h1 className="text-xl font-extrabold text-white mb-2">{group.name}</h1>
        <p className="text-sky-100 text-sm leading-relaxed mb-3">{group.desc}</p>
        <div className="flex flex-col gap-1.5 items-center mb-3">
          <div className="flex items-center gap-1.5">
            <MapPin size={11} className="text-sky-200" />
            <p className="text-sky-200 text-xs">{group.meet}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock size={11} className="text-sky-200" />
            <p className="text-sky-200 text-xs">{group.time}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <Route size={11} className="text-sky-200" />
            <p className="text-sky-200 text-xs">{group.dist}</p>
          </div>
        </div>
        <div className="flex items-center justify-center gap-2 bg-white/20 rounded-full px-4 py-2 inline-flex">
          <div className="w-2 h-2 bg-green-400 rounded-full" />
          <span className="text-white text-xs font-semibold">Active · {group.members.length} members</span>
        </div>
      </div>

      <div className="p-4">
        {/* Group totals */}
        <div className="bg-white rounded-2xl p-5 mb-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 size={16} className="text-slate-600" />
            <p className="font-extrabold text-slate-800">Group Totals (This Week)</p>
          </div>
          <div className="flex justify-around">
            {[
              { v: group.totalCal.toLocaleString(), l: 'Calories', icon: Flame, color: '#F97316' },
              { v: group.totalSteps.toLocaleString(), l: 'Steps', icon: Footprints, color: '#0EA5E9' },
              { v: group.totalMiles, l: 'Miles', icon: Route, color: '#10B981' },
            ].map(s => {
              const Icon = s.icon
              return (
                <div key={s.l} className="text-center">
                  <Icon size={16} className="mx-auto mb-1" style={{ color: s.color }} />
                  <p className="text-2xl font-extrabold text-slate-800">{s.v}</p>
                  <p className="text-xs text-slate-400 mt-1">{s.l}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Leaderboard */}
        <p className="text-base font-extrabold text-slate-800 mb-3">Group Leaderboard</p>
        {group.board.map((entry, i) => {
          const u = getUserById(entry.userId)

          return (
            <div key={entry.userId} className={`flex items-center gap-3 rounded-2xl p-3 mb-2 shadow-sm border ${i===0?'bg-amber-50 border-amber-100':'bg-white border-slate-100'}`}>
              <span className="text-xl w-7 text-center">{medals[i]||`#${i+1}`}</span>
              <Avatar initials={u.avatar} color={u.color} size={38} />
              <div className="flex-1">
                <p className="font-bold text-slate-800 text-sm">{u.name}</p>
                <p className="text-xs text-slate-400">{entry.steps.toLocaleString()} steps · {entry.miles} mi</p>
              </div>
              <div className="flex items-center gap-1">
                <span className="font-extrabold text-amber-500 text-sm">{entry.cal}</span>
                <Flame size={13} className="text-amber-400" />
              </div>
            </div>
          )
        })}

        {/* Members */}
        <p className="text-base font-extrabold text-slate-800 mb-3 mt-4">Members</p>
        {members.map(u => {
          const isCreator = u.id === group.createdBy
          return (
            <div key={u.id} className="flex items-start gap-3 bg-white rounded-2xl p-4 mb-2 shadow-sm border border-slate-100">
              <Avatar initials={u.avatar} color={u.color} size={44} />
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-bold text-slate-800 text-sm">{u.name}</p>
                  {isCreator && <span className="text-[10px] font-bold text-sky-500 bg-sky-50 px-2 py-0.5 rounded-lg">Organiser</span>}
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{u.bio}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Watch size={10} className="text-slate-400" />
                  <p className="text-[10px] text-slate-400">{u.watch}</p>
                </div>
              </div>
              <div className="text-center">
                <p className="text-lg font-extrabold text-amber-500">{u.streak}</p>
                <p className="text-[9px] text-slate-400">day streak</p>
              </div>
            </div>
          )
        })}

        <button onClick={() => showToast(`Joined ${group.name}! 🎉`)}
          className="w-full flex items-center justify-center gap-2 bg-sky-500 text-white rounded-2xl py-4 mt-4 font-extrabold shadow-lg shadow-sky-200 hover:bg-sky-400 transition-colors">
          <UserPlus size={18} /> Join This Group
        </button>

        <div className="bg-white rounded-2xl p-4 mt-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-2">
            <Map size={15} className="text-slate-600" />
            <p className="font-bold text-slate-800">Route</p>
          </div>
          <p className="text-sm text-slate-600">{group.meet} → {group.dest}</p>
          <p className="text-xs text-slate-400 mt-1">{group.dist} · approx 38 min walk</p>
          <div className="mt-3">
            <MapView coords={routeCoords} height={150} />
          </div>
        </div>
      </div>
    </div>
  )
}
