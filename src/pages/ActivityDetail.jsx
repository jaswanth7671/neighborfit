import React from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Avatar from '../components/Avatar'
import MapView from '../components/MapView'
import { ArrowLeft, Share2, Activity, Footprints, Heart, Bluetooth, Map, ArrowUp } from 'lucide-react'

function formatDuration(seconds) {
  if (!seconds && seconds !== 0) return '—'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
  return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`
}

function getPace(seconds, distance) {
  if (!distance || distance < 0.01 || !seconds) return '—'
  const spm = seconds / distance
  return `${Math.floor(spm/60)}:${String(Math.round(spm%60)).padStart(2,'0')}/mi`
}

function formatDate(iso) {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric', year:'numeric' })
  } catch { return iso }
}

function getZoneDistribution(avgHR) {
  // Estimate zone breakdown from average HR
  if (!avgHR || avgHR === '—') return [25, 35, 30, 10]
  if (avgHR < 90)  return [80, 15, 4,  1 ]
  if (avgHR < 110) return [20, 55, 20, 5 ]
  if (avgHR < 135) return [10, 40, 40, 10]
  if (avgHR < 155) return [5,  20, 55, 20]
  return                   [2,  10, 35, 53]
}

const ZONE_DEFS = [
  { label:'Resting',  color:'#94A3B8' },
  { label:'Fat Burn', color:'#34D399' },
  { label:'Cardio',   color:'#F59E0B' },
  { label:'Peak',     color:'#EF4444' },
]

export default function ActivityDetail() {
  const nav = useNavigate()
  const { id } = useParams()
  const { activities, allUsers, user, toggleLike, showToast } = useApp()

  const activity = activities.find(a => a.id === id)
  if (!activity) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen pb-20">
        <p className="text-slate-400 mb-4">Activity not found</p>
        <button onClick={() => nav(-1)} className="text-sky-500 font-semibold">Go back</button>
      </div>
    )
  }

  const actUser   = allUsers.find(u => u.id === activity.userId) || user || { avatar:'?', color:'#94A3B8', name:'You' }
  const isRun     = activity.type === 'run'
  const typeColor = isRun ? '#EF4444' : '#10B981'

  // Duration
  const durationDisplay = typeof activity.duration === 'number'
    ? formatDuration(activity.duration)
    : (activity.duration || '—')

  // Pace
  const paceDisplay = typeof activity.duration === 'number'
    ? getPace(activity.duration, activity.distance)
    : (activity.pace || '—')

  // Route coords from GPS trail
  const trail = activity.trail && activity.trail.length > 1 ? activity.trail : null

  // HR zones
  const zonePcts = getZoneDistribution(activity.avgHR)
  const maxHR    = activity.avgHR ? Math.round(activity.avgHR * 1.18) : '—'

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="bg-white flex items-center justify-between px-4 py-3 border-b border-slate-100">
        <button onClick={() => nav(-1)} className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100">
          <ArrowLeft size={16} className="text-slate-600" />
        </button>
        <h1 className="text-base font-extrabold text-slate-800">Activity Detail</h1>
        <button onClick={() => showToast('Activity link copied!')}
          className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100">
          <Share2 size={15} className="text-slate-500" />
        </button>
      </div>

      <div className="p-4">
        {/* User row */}
        <div className="flex items-center gap-3 mb-3">
          <Avatar initials={actUser.avatar} color={actUser.color} size={46} />
          <div className="flex-1">
            <p className="font-bold text-slate-800">{actUser.name}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              {isRun
                ? <Activity   size={11} className="text-red-400"     />
                : <Footprints size={11} className="text-emerald-400" />}
              <p className="text-xs text-slate-400">{isRun ? 'Run' : 'Walk'} · {formatDate(activity.date)}</p>
            </div>
          </div>
          <span className={`text-xs font-extrabold px-2 py-1 rounded-lg ${isRun?'bg-red-50 text-red-500':'bg-emerald-50 text-emerald-600'}`}>
            {(activity.type||'walk').toUpperCase()}
          </span>
        </div>

        <h2 className="text-lg font-extrabold text-slate-800 mb-4 leading-tight">{activity.title}</h2>

        {/* Big stats */}
        <div className="flex bg-white rounded-2xl p-4 mb-3 shadow-sm border border-slate-100">
          {[
            { v: activity.distance ? `${activity.distance}` : '—', u:'miles',    c: typeColor    },
            { v: durationDisplay,                                   u:'time'                      },
            { v: activity.calories || '—',                          u:'calories', c:'#F59E0B'     },
          ].map((s, i) => (
            <React.Fragment key={i}>
              {i > 0 && <div className="w-px bg-slate-100 mx-2" />}
              <div className="flex-1 text-center">
                <p className="text-2xl font-extrabold" style={s.c ? { color: s.c } : { color:'#1E293B' }}>{s.v}</p>
                <p className="text-[10px] text-slate-400 mt-1">{s.u}</p>
              </div>
            </React.Fragment>
          ))}
        </div>

        <div className="flex bg-white rounded-xl p-3 mb-4 shadow-sm border border-slate-100">
          {[
            { l:'Avg Pace', v: paceDisplay },
            { l:'Steps',    v: activity.steps ? activity.steps.toLocaleString() : '—' },
            { l:'Avg HR',   v: activity.avgHR ? `${activity.avgHR} bpm` : '—' },
          ].map((s, i) => (
            <React.Fragment key={i}>
              {i > 0 && <div className="w-px bg-slate-100" />}
              <div className="flex-1 text-center py-1">
                <p className="text-xs text-slate-400 mb-1">{s.l}</p>
                <p className="font-bold text-slate-800 text-sm">{s.v}</p>
              </div>
            </React.Fragment>
          ))}
        </div>

        {/* Heart Rate */}
        <div className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-slate-100">
          <div className="flex justify-between mb-3">
            <div className="flex items-center gap-2">
              <Heart size={15} className="text-red-400" />
              <p className="font-bold text-slate-800">Heart Rate</p>
            </div>
            <div className="flex items-center gap-1">
              <Bluetooth size={11} className="text-slate-400" />
              <p className="text-xs text-slate-400">
                {activity.btDevice || (activity.gpsUsed ? 'GPS tracked' : 'Estimated')}
              </p>
            </div>
          </div>
          <div className="flex gap-6 mb-4">
            <div className="text-center">
              <p className="text-2xl font-extrabold text-slate-800">{activity.avgHR || '—'}</p>
              <p className="text-xs text-slate-400">Avg BPM</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-red-500">{maxHR}</p>
              <p className="text-xs text-slate-400">Est. Max BPM</p>
            </div>
          </div>

          <p className="text-xs font-bold text-slate-400 mb-2">Estimated Time in Zones</p>
          {ZONE_DEFS.map((z, i) => (
            <div key={z.label} className="flex items-center gap-2 mb-2">
              <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: z.color }} />
              <span className="text-xs text-slate-500 w-16">{z.label}</span>
              <div className="flex-1 h-2 bg-slate-100 rounded-full">
                <div className="h-2 rounded-full" style={{ width:`${zonePcts[i]}%`, backgroundColor: z.color }} />
              </div>
              <span className="text-[10px] text-slate-400 w-7 text-right font-semibold">{zonePcts[i]}%</span>
            </div>
          ))}
        </div>

        {/* Route map */}
        <div className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-3">
            <Map size={15} className="text-slate-600" />
            <p className="font-bold text-slate-800">
              Route {trail ? `· ${activity.distance} mi` : '· No GPS data'}
            </p>
          </div>
          {trail ? (
            <MapView coords={trail} height={180} />
          ) : (
            <div className="h-32 bg-slate-50 rounded-xl flex flex-col items-center justify-center border border-slate-100">
              <Map size={24} className="text-slate-300 mb-2" />
              <p className="text-xs text-slate-400">GPS not used for this activity</p>
              <p className="text-xs text-slate-300 mt-1">Enable location on next walk</p>
            </div>
          )}
        </div>

        {/* Kudos & Comments */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <button
            className="flex items-center gap-2 pb-3 border-b border-slate-100 w-full"
            onClick={() => { toggleLike(activity.id); if (!activity.liked) showToast('Kudos given! 👏') }}>
            <Heart size={20} className={activity.liked ? 'fill-red-500 text-red-500' : 'text-slate-300'} />
            <span className={`font-bold ${activity.liked ? 'text-red-500' : 'text-slate-400'}`}>
              {activity.kudos || 0} Kudos
            </span>
          </button>
          <p className="font-bold text-slate-800 mt-3 mb-3">Comments</p>
          {(activity.comments || []).length === 0 && (
            <p className="text-slate-300 text-sm text-center py-2">No comments yet</p>
          )}
        </div>
      </div>
    </div>
  )
}
