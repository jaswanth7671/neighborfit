import React from 'react'
import { X, Bell, Users, Trophy, Heart, Zap } from 'lucide-react'
import { useApp } from '../context/AppContext'

const NOTIF_ICONS = [Bell, Users, Trophy, Heart]

export default function NotificationDrawer() {
  const { notifications, drawerOpen, setDrawerOpen, markAllRead, dismissNotif, unread } = useApp()
  if (!drawerOpen) return null

  const iconFor = (i) => {
    const Icon = NOTIF_ICONS[i % NOTIF_ICONS.length]
    return Icon
  }

  return (
    <div className="absolute inset-0 z-40 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={() => setDrawerOpen(false)}
      />
      {/* Drawer */}
      <div className="absolute top-0 left-0 right-0 bg-white rounded-b-3xl shadow-2xl max-h-[80vh] overflow-y-auto drawer-slide-down">
        <div className="px-4 pt-4 pb-2 flex items-center justify-between sticky top-0 bg-white border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Bell size={16} className="text-slate-700" />
            <p className="font-extrabold text-slate-800">Notifications</p>
            {unread > 0 && (
              <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{unread}</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs text-sky-500 font-semibold">
                Mark all read
              </button>
            )}
            <button onClick={() => setDrawerOpen(false)}
              className="w-7 h-7 bg-slate-100 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors">
              <X size={14} className="text-slate-600" />
            </button>
          </div>
        </div>

        <div className="p-3">
          {notifications.map((n, i) => {
            const Icon = iconFor(i)
            return (
              <button key={n.id} onClick={() => dismissNotif(n.id)}
                className={`w-full flex items-start gap-3 p-3 rounded-2xl mb-2 text-left transition-colors ${n.read ? 'bg-slate-50 hover:bg-slate-100' : 'bg-sky-50 border border-sky-100 hover:bg-sky-100'}`}>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${n.read ? 'bg-slate-200' : 'bg-sky-500'}`}>
                  <Icon size={15} className={n.read ? 'text-slate-500' : 'text-white'} />
                </div>
                <div className="flex-1">
                  <p className={`text-sm leading-relaxed ${n.read ? 'text-slate-500' : 'text-slate-700 font-medium'}`}>{n.msg}</p>
                  {!n.read && <span className="text-[10px] text-sky-500 font-bold mt-0.5 inline-block">Tap to dismiss</span>}
                </div>
                {!n.read && <div className="w-2 h-2 bg-sky-500 rounded-full mt-1.5 flex-shrink-0" />}
              </button>
            )
          })}
          {notifications.every(n => n.read) && (
            <div className="text-center py-6">
              <Bell size={28} className="text-slate-200 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">You're all caught up!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
