import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Avatar from './Avatar'
import { Heart, MessageCircle, Share2, Activity, Footprints, UserPlus, UserCheck, Clock } from 'lucide-react'

function formatDuration(seconds) {
  if (!seconds) return '—'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

function formatDate(isoOrLegacy) {
  if (!isoOrLegacy) return ''
  try {
    const d = new Date(isoOrLegacy)
    if (!isNaN(d)) {
      const diff = Date.now() - d.getTime()
      if (diff < 3600000)  return `${Math.floor(diff/60000)}m ago`
      if (diff < 86400000) return `${Math.floor(diff/3600000)}h ago`
      return d.toLocaleDateString('en-US', { month:'short', day:'numeric' })
    }
  } catch {}
  return isoOrLegacy
}

export default function ActivityCard({ activity }) {
  const nav = useNavigate()
  const { toggleLike, allUsers, user, sendFriendRequest, sentRequests, showToast } = useApp()

  // Resolve the post owner — supports real users, sample posts, and self
  const actUser = activity._user
    || allUsers.find(u => u.id === activity.userId)
    || (user?.id === activity.userId ? user : null)
    || { id: activity.userId, avatar:'?', color:'#94A3B8', name:'Neighbour' }

  const isOwnPost = actUser.id === user?.id
  const isSample  = !!activity._sample

  // Friend status (only for real, non-own posts)
  const followingIds = user?.followingIds || []
  function friendStatus() {
    if (isOwnPost || isSample) return 'self'
    if (followingIds.includes(actUser.id)) return 'friends'
    if (sentRequests?.some(r => r.to_user_id === actUser.id && r.status === 'pending')) return 'pending'
    return 'none'
  }
  const status = friendStatus()

  const isRun     = activity.type === 'run'
  const typeColor = isRun ? '#EF4444' : '#10B981'
  const typeBg    = isRun ? '#FEF2F2' : '#F0FDF4'

  const durationDisplay = typeof activity.duration === 'number'
    ? formatDuration(activity.duration)
    : (activity.duration || '—')

  return (
    <div className="bg-white rounded-2xl p-4 mb-3 shadow-sm border border-slate-100">

      {/* ── Header: avatar + name + Add Friend ── */}
      <div className="flex items-center gap-3 mb-3">
        <button onClick={() => !isSample && nav(`/activity/${activity.id}`)}>
          <Avatar initials={actUser.avatar} color={actUser.color} size={42} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="font-bold text-slate-800 text-sm truncate">{actUser.name}</p>
            {isOwnPost && (
              <span className="text-[10px] bg-sky-50 text-sky-500 font-bold px-1.5 py-0.5 rounded-md">You</span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            {isRun ? 'Run' : 'Walk'} · {formatDate(activity.date)}
          </p>
        </div>

        {/* Friend action button */}
        {status === 'none' && (
          <button
            onClick={async e => {
              e.stopPropagation()
              const ok = await sendFriendRequest(actUser.id)
              if (ok) showToast(`Request sent to ${actUser.name} 📨`)
            }}
            className="flex items-center gap-1 bg-sky-500 text-white rounded-xl px-2.5 py-1.5 text-xs font-bold flex-shrink-0">
            <UserPlus size={12} /> Add
          </button>
        )}
        {status === 'pending' && (
          <span className="flex items-center gap-1 bg-amber-50 text-amber-500 rounded-xl px-2.5 py-1.5 text-xs font-bold border border-amber-100 flex-shrink-0">
            <Clock size={11} /> Sent
          </span>
        )}
        {status === 'friends' && (
          <span className="flex items-center gap-1 bg-emerald-50 text-emerald-600 rounded-xl px-2.5 py-1.5 text-xs font-bold flex-shrink-0">
            <UserCheck size={11} /> Friends
          </span>
        )}
        {status === 'self' && !isSample && (
          <span className="text-[10px] font-bold px-2 py-1 rounded-lg"
            style={{ color: typeColor, backgroundColor: typeBg }}>
            {(activity.type||'walk').toUpperCase()}
          </span>
        )}
      </div>

      {/* Title */}
      <p className="font-semibold text-slate-700 text-sm mb-3 leading-snug"
         onClick={() => !isSample && nav(`/activity/${activity.id}`)}
         style={{ cursor: isSample ? 'default' : 'pointer' }}>
        {activity.title}
      </p>

      {/* Stats */}
      <div className="grid grid-cols-4 bg-slate-50 rounded-xl p-3 mb-3 gap-1"
           onClick={() => !isSample && nav(`/activity/${activity.id}`)}
           style={{ cursor: isSample ? 'default' : 'pointer' }}>
        {[
          { v: activity.distance ? `${activity.distance} mi` : '—', u:'distance', c: typeColor },
          { v: durationDisplay,                                       u:'time'    },
          { v: activity.calories || '—',                              u:'kcal'   },
          { v: activity.avgHR    ? `${activity.avgHR}`   : '—',      u:'bpm'    },
        ].map((s, i) => (
          <div key={i} className="text-center">
            <p className="font-extrabold text-sm" style={s.c ? { color:s.c } : { color:'#1E293B' }}>{s.v}</p>
            <p className="text-[10px] text-slate-400 mt-0.5">{s.u}</p>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex border-t border-slate-100 pt-2 gap-1">
        <button
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
          onClick={() => !isSample && toggleLike(activity.id)}>
          <Heart size={16} className={activity.liked ? 'fill-red-500 text-red-500' : 'text-slate-400'} />
          <span className={`text-xs font-semibold ${activity.liked ? 'text-red-500' : 'text-slate-400'}`}>
            {activity.kudos || 0}
          </span>
        </button>
        <button className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
          <MessageCircle size={16} className="text-slate-400" />
          <span className="text-xs text-slate-400 font-semibold">{(activity.comments||[]).length}</span>
        </button>
        <button className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
          <Share2 size={16} className="text-slate-400" />
          <span className="text-xs text-slate-400 font-semibold">Share</span>
        </button>
      </div>
    </div>
  )
}
