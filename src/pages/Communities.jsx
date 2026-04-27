import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { GROUPS } from '../data'
import Avatar from '../components/Avatar'
import { Plus, MapPin, ChevronRight, Clock, Check, Home } from 'lucide-react'

export default function Communities() {
  const nav = useNavigate()
  const { user, allUsers } = useApp()
  const myGroups = GROUPS.filter(g => g.members.includes(user.id))
  const other = GROUPS.filter(g => !g.members.includes(user.id))

  return (
    <div>
      <div className="bg-white flex justify-between items-center px-4 py-3 border-b border-slate-100">
        <h1 className="text-xl font-extrabold text-slate-800">Communities</h1>
        <button onClick={() => nav('/walk-request')} className="flex items-center gap-1.5 bg-sky-500 text-white text-sm font-bold px-3 py-1.5 rounded-full">
          <Plus size={14} /> New Walk
        </button>
      </div>
      <div className="p-4">
        {/* Banner */}
        <button onClick={() => nav('/walk-request')} className="w-full bg-sky-500 rounded-2xl p-5 mb-5 text-left flex justify-between items-center">
          <div>
            <p className="text-white font-extrabold text-base">🏊 Swimming Class Walk</p>
            <p className="text-sky-100 text-xs mt-1 leading-relaxed max-w-[200px]">Invite neighbours to walk to Sunrise Swimming Club together</p>
            <div className="flex items-center gap-1 mt-2">
              <MapPin size={10} className="text-sky-200" />
              <p className="text-sky-200 text-[11px]">8181 Fannin St Playground · Sunday 8am</p>
            </div>
          </div>
          <div className="bg-white/20 rounded-xl px-3 py-2 flex items-center gap-1.5">
            <p className="text-white font-bold">Join</p>
            <ChevronRight size={14} className="text-white" />
          </div>
        </button>

        {myGroups.length > 0 && <><p className="text-base font-extrabold text-slate-800 mb-3">My Groups</p>{myGroups.map(g => <GroupCard key={g.id} group={g} isMember nav={nav} allUsers={allUsers} />)}</>}

        <p className="text-base font-extrabold text-slate-800 mb-3 mt-2">Discover in 8181 Fannin St</p>
        {other.length === 0 && <p className="text-slate-400 text-sm text-center py-4">You've joined all groups!</p>}
        {other.map(g => <GroupCard key={g.id} group={g} isMember={false} nav={nav} allUsers={allUsers} />)}

        <div className="bg-slate-900 rounded-2xl p-5 mt-4">
          <div className="flex items-center gap-2 mb-4">
            <Home size={14} className="text-sky-400" />
            <p className="text-white font-bold">8181 Fannin St This Week</p>
          </div>
          <div className="flex justify-around">
            {[{v:'47',l:'Activities'},{v:'284',l:'Miles'},{v:'23,410',l:'Calories'},{v:'18',l:'Members'}].map(s=>(
              <div key={s.l} className="text-center">
                <p className="text-sky-400 text-xl font-extrabold">{s.v}</p>
                <p className="text-slate-400 text-[10px] mt-0.5">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function GroupCard({ group, isMember, nav, allUsers }) {
  const members = group.members.map(id => allUsers.find(u => u.id === id)).filter(Boolean)
  return (
    <button onClick={() => nav(`/group/${group.id}`)} className="w-full bg-white rounded-2xl p-4 mb-3 shadow-sm text-left border border-slate-100 hover:border-sky-100 transition-colors">
      <div className="flex gap-3 mb-3">
        <span className="text-3xl">{group.emoji}</span>
        <div className="flex-1">
          <p className="font-bold text-slate-800 text-sm">{group.name}</p>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">{group.desc}</p>
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div className="flex gap-1">
          {members.slice(0,3).map(u => <Avatar key={u.id} initials={u.avatar} color={u.color} size={26} />)}
          {group.members.length > 3 && <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-500">+{group.members.length-3}</div>}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Clock size={10} className="text-slate-400" />
            <span className="text-[10px] text-slate-400">{group.time}</span>
          </div>
          <span className={`flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full ${isMember ? 'bg-emerald-50 text-emerald-600' : 'bg-sky-50 text-sky-500'}`}>
            {isMember && <Check size={11} />}{isMember ? 'Joined' : 'Join'}
          </span>
        </div>
      </div>
    </button>
  )
}
