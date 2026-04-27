import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Home, ListVideo, UserPlus, Trophy, User } from 'lucide-react'

const tabs = [
  { path:'/',          icon: Home,     label:'Home'    },
  { path:'/feed',      icon: ListVideo, label:'Feed'   },
  { path:'/friends',   icon: UserPlus, label:'Friends' },
  { path:'/leaderboard', icon: Trophy, label:'Rankings' },
  { path:'/profile',   icon: User,     label:'Profile' },
]

export default function BottomNav() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const { unread, pendingRequests } = useApp()
  const pendingCount = pendingRequests?.length || 0

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-slate-100 flex z-50 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
      {tabs.map(t => {
        const active = pathname === t.path
        const Icon   = t.icon
        const isFriends = t.path === '/friends'
        return (
          <button key={t.path} onClick={() => nav(t.path)}
            className={`flex-1 flex flex-col items-center py-2.5 gap-0.5 relative transition-colors ${active ? 'text-sky-500' : 'text-slate-400 hover:text-slate-600'}`}>
            <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
            <span className={`text-[10px] font-semibold ${active ? 'text-sky-500' : 'text-slate-400'}`}>{t.label}</span>
            {isFriends && pendingCount > 0 && (
              <span className="absolute top-1.5 right-4 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {pendingCount}
              </span>
            )}
            {active && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-sky-500 rounded-full" />}
          </button>
        )
      })}
    </div>
  )
}
