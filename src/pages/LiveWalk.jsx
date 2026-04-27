import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Play, Pause, Square, Heart, Footprints,
  Route, Timer, Zap, Share2, Bluetooth, MapPin,
  Navigation, Smartphone
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import LiveMapView from '../components/LiveMapView'
import { useStepCounter } from '../hooks/useStepCounter'

// ─── Haversine distance between two [lat,lng] points (returns metres) ───────
function haversine([lat1, lon1], [lat2, lon2]) {
  const R    = 6371000
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a    = Math.sin(dLat/2)**2 +
               Math.cos(lat1*Math.PI/180) * Math.cos(lat2*Math.PI/180) * Math.sin(dLon/2)**2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
}

// ─── Calories from steps (MET-based, assumes ~70 kg) ─────────────────────────
// Walking: ~0.05 kcal/step · Running: ~0.10 kcal/step
function stepsToCalories(steps, type) {
  return steps * (type === 'run' ? 0.10 : 0.05)
}

// ─── HR zone ─────────────────────────────────────────────────────────────────
function getZone(hr) {
  if (!hr || hr < 50) return { label:'—',        color:'#64748B', bg:'rgba(100,116,139,0.12)' }
  if (hr < 90)        return { label:'Resting',  color:'#94A3B8', bg:'rgba(148,163,184,0.15)' }
  if (hr < 115)       return { label:'Fat Burn', color:'#34D399', bg:'rgba(52,211,153,0.15)'  }
  if (hr < 148)       return { label:'Cardio',   color:'#F59E0B', bg:'rgba(245,158,11,0.15)'  }
  return                     { label:'Peak',     color:'#EF4444', bg:'rgba(239,68,68,0.15)'   }
}

function formatTime(s) {
  const h   = Math.floor(s / 3600)
  const m   = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (h > 0) return `${h}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
  return `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`
}

// ─────────────────────────────────────────────────────────────────────────────
export default function LiveWalk() {
  const nav = useNavigate()
  const { user, showToast, addActivity } = useApp()

  // ── Activity state ────────────────────────────────────────────────
  const [status,  setStatus]  = useState('idle')   // idle|running|paused|done
  const [actType, setActType] = useState('walk')
  const [seconds, setSeconds] = useState(0)
  const timerRef = useRef(null)

  // ── Real step counter via accelerometer ──────────────────────────
  const stepCounter = useStepCounter(status === 'running')
  const steps    = stepCounter.steps
  const calories = Math.round(stepsToCalories(steps, actType))

  // ── GPS ───────────────────────────────────────────────────────────
  const [gpsTrail,   setGpsTrail]   = useState([])
  const [currentPos, setCurrentPos] = useState(null)
  const [gpsStatus,  setGpsStatus]  = useState('off') // off|searching|active|denied|error
  const gpsWatchRef  = useRef(null)
  const distRef      = useRef(0)    // accumulated distance in miles (ref for perf)
  const [distance,   setDistance]   = useState(0)

  // ── Bluetooth HR ──────────────────────────────────────────────────
  const [hr,        setHr]        = useState(null)   // null = no reading yet
  const [btStatus,  setBtStatus]  = useState('off')  // off|connecting|connected|unsupported
  const btDeviceRef = useRef(null)
  const btCharRef   = useRef(null)

  // ── Timer (counts seconds only — calories come from steps) ───────
  useEffect(() => {
    if (status === 'running') {
      timerRef.current = setInterval(() => setSeconds(s => s + 1), 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [status])

  // ── GPS ───────────────────────────────────────────────────────────
  const startGPS = useCallback(() => {
    if (!navigator.geolocation) { setGpsStatus('unsupported'); return }
    setGpsStatus('searching')
    gpsWatchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const pt = [pos.coords.latitude, pos.coords.longitude]
        setCurrentPos(pt)
        setGpsStatus('active')
        setGpsTrail(prev => {
          if (prev.length > 0) {
            const d = haversine(prev[prev.length - 1], pt)
            if (d < 3) return prev          // filter GPS noise < 3 metres
            distRef.current += d * 0.000621371  // metres → miles
            setDistance(parseFloat(distRef.current.toFixed(3)))
          }
          return [...prev, pt]
        })
      },
      (err) => {
        setGpsStatus(err.code === err.PERMISSION_DENIED ? 'denied' : 'error')
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 }
    )
  }, [])

  const stopGPS = useCallback(() => {
    if (gpsWatchRef.current != null) {
      navigator.geolocation.clearWatch(gpsWatchRef.current)
      gpsWatchRef.current = null
    }
    setGpsStatus('off')
  }, [])

  // ── Bluetooth HR ─────────────────────────────────────────────────
  const connectBluetooth = useCallback(async () => {
    if (!navigator.bluetooth) {
      setBtStatus('unsupported')
      showToast('Web Bluetooth not supported on this browser', 'error')
      return
    }
    try {
      setBtStatus('connecting')
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ services: ['heart_rate'] }],
        optionalServices: ['heart_rate'],
      })
      btDeviceRef.current = device
      device.addEventListener('gattserverdisconnected', () => {
        setBtStatus('off')
        setHr(null)
        showToast('HR monitor disconnected')
      })
      const server  = await device.gatt.connect()
      const service = await server.getPrimaryService('heart_rate')
      const char    = await service.getCharacteristic('heart_rate_measurement')
      btCharRef.current = char
      await char.startNotifications()
      char.addEventListener('characteristicvaluechanged', (e) => {
        const flags = e.target.value.getUint8(0)
        const bpm   = flags & 0x1
          ? e.target.value.getUint16(1, true)
          : e.target.value.getUint8(1)
        setHr(bpm)
      })
      setBtStatus('connected')
      showToast(`Connected: ${device.name || 'HR Monitor'} ❤️`)
    } catch (err) {
      setBtStatus('off')
      if (err.name !== 'NotFoundError') showToast('Could not connect to HR monitor', 'error')
    }
  }, [showToast])

  const disconnectBluetooth = useCallback(() => {
    if (btDeviceRef.current?.gatt?.connected) btDeviceRef.current.gatt.disconnect()
    btCharRef.current = null
    setBtStatus('off')
    setHr(null)
  }, [])

  // ── Start ─────────────────────────────────────────────────────────
  function handleStart() {
    distRef.current = 0
    setDistance(0)
    stepCounter.reset()
    setSeconds(0)
    setGpsTrail([])
    setCurrentPos(null)
    setStatus('running')
    startGPS()
  }

  // ── Stop & save ───────────────────────────────────────────────────
  function handleStop() {
    clearInterval(timerRef.current)
    stopGPS()

    const now       = new Date()
    const dateLabel = now.toLocaleDateString('en-US', { month:'short', day:'numeric' })
    const timeLabel = now.toLocaleTimeString('en-US', { hour:'numeric', minute:'2-digit' })

    addActivity({
      id:       `act_${Date.now()}`,
      userId:   user?.id,
      type:     actType,
      title:    `${actType === 'run' ? 'Run' : 'Walk'} · ${dateLabel} ${timeLabel}`,
      date:     now.toISOString(),
      duration: seconds,
      distance: parseFloat(distRef.current.toFixed(2)),
      steps:    steps,
      calories: calories,
      avgHR:    hr || 0,
      trail:    gpsTrail,
      kudos:    0,
      liked:    false,
      comments: [],
      btDevice: btStatus === 'connected' ? (btDeviceRef.current?.name || 'BLE HR Monitor') : null,
      gpsUsed:  gpsTrail.length > 1,
    })
    setStatus('done')
  }

  // ── Cleanup on unmount ────────────────────────────────────────────
  useEffect(() => {
    return () => {
      clearInterval(timerRef.current)
      stopGPS()
      disconnectBluetooth()
    }
  }, [])

  // ── Pace ─────────────────────────────────────────────────────────
  function getPace() {
    if (distance < 0.01 || seconds < 10) return '--:--'
    const spm = seconds / distance
    return `${Math.floor(spm/60)}:${String(Math.round(spm%60)).padStart(2,'0')}`
  }

  const zone = getZone(hr)

  // ══════════════════════════════════════════════════════════════════
  // DONE SCREEN
  // ══════════════════════════════════════════════════════════════════
  if (status === 'done') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col text-white">
        <div className="flex items-center px-4 py-4">
          <button onClick={() => nav('/')}
            className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center">
            <ArrowLeft size={16} />
          </button>
        </div>
        <div className="flex flex-col items-center px-6 pt-2 pb-8">
          <div className="w-20 h-20 bg-sky-500/20 rounded-3xl flex items-center justify-center mb-4 border border-sky-500/30">
            <Zap size={36} className="text-sky-400" />
          </div>
          <h1 className="text-3xl font-extrabold mb-1">Activity Done!</h1>
          <p className="text-slate-400 text-sm mb-5">
            Great {actType}, {user?.name?.split(' ')[0]}!
          </p>

          {/* GPS route map */}
          {gpsTrail.length > 1 && (
            <div className="w-full mb-5 rounded-2xl overflow-hidden" style={{ height:160 }}>
              <LiveMapView trail={gpsTrail} currentPos={gpsTrail[gpsTrail.length-1]} height={160} />
            </div>
          )}

          {/* Stats grid */}
          <div className="w-full grid grid-cols-2 gap-3 mb-6">
            {[
              { l:'Time',     v: formatTime(seconds),             c:'#60A5FA' },
              { l:'Distance', v: `${distRef.current.toFixed(2)} mi`, c:'#34D399' },
              { l:'Calories', v: `${calories} kcal`,              c:'#F97316' },
              { l:'Steps',    v: steps.toLocaleString(),          c:'#A78BFA' },
              { l:'Avg Pace', v: `${getPace()} /mi`,              c:'#F59E0B' },
              { l:'Avg HR',   v: hr ? `${hr} bpm` : '-- bpm',    c:'#EF4444' },
            ].map(s => (
              <div key={s.l} className="bg-white/5 rounded-2xl p-4 text-center border border-white/5">
                <p className="text-2xl font-extrabold" style={{ color:s.c }}>{s.v}</p>
                <p className="text-slate-400 text-xs mt-1">{s.l}</p>
              </div>
            ))}
          </div>

          <button
            onClick={() => { showToast('Activity saved to feed! 🎉'); nav('/feed') }}
            className="w-full flex items-center justify-center gap-2 bg-sky-500 rounded-2xl py-4 font-extrabold text-base shadow-lg shadow-sky-500/20 mb-3">
            <Share2 size={18} /> Share to Feed
          </button>
          <button onClick={() => nav('/')}
            className="w-full bg-white/10 rounded-2xl py-4 font-bold text-slate-300">
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  // ══════════════════════════════════════════════════════════════════
  // LIVE SCREEN
  // ══════════════════════════════════════════════════════════════════
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col text-white">

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-5 pb-2">
        <button
          onClick={() => {
            if (status !== 'idle' && !window.confirm('End activity?')) return
            nav(-1)
          }}
          className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center">
          <ArrowLeft size={16} />
        </button>
        <div className="flex gap-2">
          {['walk','run'].map(t => (
            <button key={t}
              onClick={() => { if (status === 'idle') setActType(t) }}
              disabled={status !== 'idle'}
              className={`px-4 py-1.5 rounded-full text-xs font-extrabold tracking-wide transition-colors ${
                actType === t ? 'bg-sky-500 text-white' : 'bg-white/10 text-slate-400'
              }`}>
              {t === 'walk' ? '🚶 WALK' : '🏃 RUN'}
            </button>
          ))}
        </div>
        <div className="w-9" />
      </div>

      {/* Sensor status indicators */}
      <div className="flex justify-center gap-2 mb-2 px-4 flex-wrap">
        {/* GPS */}
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold ${
          gpsStatus === 'active'    ? 'bg-emerald-500/20 text-emerald-400' :
          gpsStatus === 'searching' ? 'bg-amber-500/20  text-amber-400'   :
          gpsStatus === 'denied'    ? 'bg-red-500/20    text-red-400'     :
          gpsStatus === 'error'     ? 'bg-red-500/20    text-red-400'     :
          'bg-white/10 text-slate-500'
        }`}>
          <Navigation size={10} />
          {gpsStatus === 'active'    ? 'GPS Active'  :
           gpsStatus === 'searching' ? 'GPS Searching…' :
           gpsStatus === 'denied'    ? 'GPS Denied'  :
           gpsStatus === 'error'     ? 'GPS Error'   : 'GPS Off'}
        </div>

        {/* Pedometer */}
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold ${
          stepCounter.permState === 'granted'   ? 'bg-purple-500/20 text-purple-400' :
          stepCounter.permState === 'denied'    ? 'bg-red-500/20    text-red-400'    :
          stepCounter.supported === false       ? 'bg-white/10      text-slate-500'  :
          'bg-white/10 text-slate-500'
        }`}>
          <Footprints size={10} />
          {stepCounter.permState === 'granted'  ? 'Pedometer On'    :
           stepCounter.permState === 'denied'   ? 'Motion Denied'   :
           stepCounter.supported === false      ? 'No Accel'        : 'Pedometer'}
        </div>

        {/* Bluetooth HR */}
        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold ${
          btStatus === 'connected'  ? 'bg-sky-500/20    text-sky-400'   :
          btStatus === 'connecting' ? 'bg-amber-500/20  text-amber-400' :
          'bg-white/10 text-slate-500'
        }`}>
          <Bluetooth size={10} />
          {btStatus === 'connected'   ? 'HR Connected' :
           btStatus === 'connecting'  ? 'Pairing…'     :
           btStatus === 'unsupported' ? 'No BT'        : 'No HR Device'}
        </div>

        {/* Live badge */}
        {status === 'running' && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
            Live
          </div>
        )}
      </div>

      {/* iOS motion permission — must tap before starting */}
      {status === 'idle' &&
       stepCounter.supported !== false &&
       stepCounter.permState === 'idle' &&
       typeof DeviceMotionEvent?.requestPermission === 'function' && (
        <div className="mx-4 mb-2">
          <button onClick={stepCounter.requestPermission}
            className="w-full flex items-center justify-center gap-2 bg-purple-500/10 border border-purple-500/30 rounded-2xl py-3 text-purple-400 text-sm font-semibold">
            <Smartphone size={15} /> Allow Motion (step counting)
          </button>
        </div>
      )}

      {/* Timer */}
      <div className="flex flex-col items-center mb-3 px-4">
        <p className="text-7xl font-extrabold tabular-nums tracking-tight leading-none">
          {formatTime(seconds)}
        </p>
      </div>

      {/* Distance · Pace · Steps */}
      <div className="grid grid-cols-3 mx-4 bg-white/5 rounded-2xl p-4 mb-3 border border-white/5">
        {[
          { icon: Route,      v: distance.toFixed(2),         u: 'miles',    c:'#34D399' },
          { icon: Timer,      v: getPace(),                   u: '/mi pace', c:'#F59E0B' },
          { icon: Footprints, v: steps.toLocaleString(),      u: 'steps',    c:'#A78BFA' },
        ].map((s, i) => {
          const Icon = s.icon
          return (
            <div key={i} className="text-center">
              <Icon size={14} className="mx-auto mb-1" style={{ color:s.c }} />
              <p className="text-xl font-extrabold" style={{ color:s.c }}>{s.v}</p>
              <p className="text-slate-500 text-[10px] mt-0.5">{s.u}</p>
            </div>
          )
        })}
      </div>

      {/* Heart Rate + Calories */}
      <div className="mx-4 rounded-2xl p-4 mb-3 flex items-center gap-4 border border-white/5"
        style={{ backgroundColor: zone.bg }}>
        {/* HR */}
        <div className="relative w-14 h-14 rounded-2xl flex items-center justify-center bg-white/5 flex-shrink-0">
          {status === 'running' && btStatus === 'connected' && (
            <div className="absolute inset-0 rounded-2xl animate-ping opacity-20"
              style={{ backgroundColor: zone.color }} />
          )}
          <Heart size={22} style={{ color: zone.color }}
            className={btStatus === 'connected' && hr ? 'fill-current' : ''} />
        </div>
        <div className="flex-1">
          <p className="text-4xl font-extrabold tabular-nums" style={{ color: zone.color }}>
            {hr ?? '--'}
          </p>
          <p className="text-slate-400 text-xs">
            bpm
            {hr && <> · <span style={{ color: zone.color }} className="font-semibold">{zone.label}</span></>}
            {btStatus === 'connected'
              ? <span className="text-sky-400 ml-1">· BT Live</span>
              : <span className="text-slate-500 ml-1">· connect monitor ↓</span>}
          </p>
        </div>
        {/* Calories */}
        <div className="text-right">
          <p className="text-xl font-extrabold text-orange-400">{calories}</p>
          <p className="text-slate-500 text-xs">kcal</p>
          <p className="text-slate-600 text-[10px] mt-0.5">from steps</p>
        </div>
      </div>

      {/* Live GPS map */}
      <div className="mx-4 mb-3" style={{ height:160 }}>
        {status !== 'idle' && (gpsTrail.length > 0 || currentPos) ? (
          <LiveMapView trail={gpsTrail} currentPos={currentPos} height={160} />
        ) : (
          <div className="h-full bg-slate-800/60 rounded-2xl flex flex-col items-center justify-center border border-white/5">
            <MapPin size={22} className="text-slate-600 mb-2" />
            <p className="text-slate-500 text-sm">
              {status === 'idle' ? 'Map appears when you start' : 'Acquiring GPS signal…'}
            </p>
          </div>
        )}
      </div>

      {/* BT connect / disconnect */}
      {btStatus !== 'connected' && btStatus !== 'unsupported' && (
        <div className="mx-4 mb-3">
          <button onClick={connectBluetooth} disabled={btStatus === 'connecting'}
            className="w-full flex items-center justify-center gap-2 bg-sky-500/10 border border-sky-500/30 rounded-2xl py-3 text-sky-400 text-sm font-semibold disabled:opacity-50">
            <Bluetooth size={15} />
            {btStatus === 'connecting' ? 'Pairing HR monitor…' : 'Connect HR Monitor (Bluetooth)'}
          </button>
        </div>
      )}
      {btStatus === 'connected' && (
        <div className="mx-4 mb-3">
          <button onClick={disconnectBluetooth}
            className="w-full flex items-center justify-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl py-3 text-emerald-400 text-sm font-semibold">
            <Bluetooth size={15} />
            HR Monitor Connected · Tap to disconnect
          </button>
        </div>
      )}

      {/* Controls */}
      <div className="px-4 pb-8 mt-auto">
        {status === 'idle' && (
          <button onClick={handleStart}
            className="w-full bg-sky-500 rounded-2xl py-5 font-extrabold text-xl shadow-lg shadow-sky-500/20 flex items-center justify-center gap-3 active:scale-95 transition-transform">
            <Play size={22} fill="white" /> Start {actType === 'run' ? 'Run' : 'Walk'}
          </button>
        )}
        {(status === 'running' || status === 'paused') && (
          <div className="flex gap-3">
            <button
              onClick={() => setStatus(s => s === 'running' ? 'paused' : 'running')}
              className="flex-1 bg-white/10 border border-white/10 rounded-2xl py-5 font-extrabold text-base flex items-center justify-center gap-2">
              {status === 'running'
                ? <><Pause size={20} /> Pause</>
                : <><Play  size={20} fill="white" /> Resume</>}
            </button>
            <button onClick={handleStop}
              className="flex-1 bg-red-500/80 rounded-2xl py-5 font-extrabold text-base flex items-center justify-center gap-2 hover:bg-red-500 transition-colors">
              <Square size={20} fill="white" /> Stop
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
