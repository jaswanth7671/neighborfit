import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * Real pedometer using the phone's accelerometer (DeviceMotion API).
 * Works on Android Chrome and Safari iOS (with permission prompt).
 *
 * Algorithm:
 *  1. Read raw acceleration magnitude every ~50ms
 *  2. Smooth with a rolling average to remove noise
 *  3. Detect peaks above threshold with minimum interval between steps
 *  4. Each valid peak = 1 step
 */

const WINDOW_SIZE       = 6      // rolling average over N samples
const STEP_THRESHOLD    = 11.8   // m/s² – typical walking peak magnitude
const MIN_STEP_MS       = 230    // min ms between two steps (≈ max 4.3 steps/sec)

export function useStepCounter(active) {
  const [steps,     setSteps]     = useState(0)
  const [supported, setSupported] = useState(null)  // null=unknown, true, false
  const [permState, setPermState] = useState('idle') // idle|requesting|granted|denied

  const bufferRef   = useRef([])
  const lastPeakRef = useRef(0)
  const stepRef     = useRef(0)
  const listenerRef = useRef(null)

  // ── Step detection handler ─────────────────────────────────────────────────
  const handleMotion = useCallback((e) => {
    const acc = e.accelerationIncludingGravity
    if (!acc || acc.x == null) return

    const mag = Math.sqrt(acc.x ** 2 + acc.y ** 2 + acc.z ** 2)

    // Rolling average smoothing
    bufferRef.current.push(mag)
    if (bufferRef.current.length > WINDOW_SIZE) bufferRef.current.shift()
    const avg = bufferRef.current.reduce((a, b) => a + b, 0) / bufferRef.current.length

    const now = Date.now()
    if (avg > STEP_THRESHOLD && now - lastPeakRef.current > MIN_STEP_MS) {
      lastPeakRef.current = now
      stepRef.current += 1
      setSteps(stepRef.current)
    }
  }, [])

  // ── Attach / detach listener ──────────────────────────────────────────────
  function attachListener() {
    window.addEventListener('devicemotion', handleMotion, { passive: true })
    listenerRef.current = handleMotion
    setSupported(true)
    setPermState('granted')
  }

  function detachListener() {
    if (listenerRef.current) {
      window.removeEventListener('devicemotion', listenerRef.current)
      listenerRef.current = null
    }
  }

  // ── iOS 13+ requires an explicit permission request ────────────────────────
  // Call this from a user gesture (button tap)
  async function requestPermission() {
    if (typeof DeviceMotionEvent?.requestPermission === 'function') {
      setPermState('requesting')
      try {
        const result = await DeviceMotionEvent.requestPermission()
        if (result === 'granted') {
          attachListener()
        } else {
          setPermState('denied')
          setSupported(false)
        }
      } catch {
        setPermState('denied')
        setSupported(false)
      }
    } else {
      // Android / desktop — no permission needed
      attachListener()
    }
  }

  // ── Start / stop with `active` flag ───────────────────────────────────────
  useEffect(() => {
    if (!window.DeviceMotionEvent) {
      setSupported(false)
      return
    }

    if (active) {
      // iOS needs explicit permission before we can attach
      if (typeof DeviceMotionEvent.requestPermission === 'function') {
        // Will be triggered by requestPermission() call from UI
        setPermState('idle')
      } else {
        // Android / non-iOS — just attach
        attachListener()
      }
    } else {
      detachListener()
    }

    return () => detachListener()
  }, [active])

  // ── Reset counter ─────────────────────────────────────────────────────────
  const reset = useCallback(() => {
    stepRef.current = 0
    setSteps(0)
    bufferRef.current = []
    lastPeakRef.current = 0
  }, [])

  return {
    steps,
    supported,
    permState,      // 'idle'|'requesting'|'granted'|'denied'
    requestPermission,
    reset,
  }
}
