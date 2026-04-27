/**
 * Google Fit integration via Google Identity Services (GIS).
 *
 * Uses the implicit OAuth token flow — no backend required.
 * Fetches: steps, calories, heart rate, distance for today and last 7 days.
 *
 * Setup required (one-time, 5 minutes):
 *   1. Go to console.cloud.google.com
 *   2. Create project → Enable "Fitness API"
 *   3. OAuth consent screen → External → add scopes
 *   4. Credentials → Create OAuth 2.0 Client ID → Web application
 *   5. Add your domain to Authorised JavaScript origins
 *   6. Copy Client ID → add to .env as VITE_GOOGLE_CLIENT_ID
 */

import { useState, useEffect, useCallback, useRef } from 'react'

const CLIENT_ID  = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
const SCOPES     = [
  'https://www.googleapis.com/auth/fitness.activity.read',
  'https://www.googleapis.com/auth/fitness.heart_rate.read',
  'https://www.googleapis.com/auth/fitness.body.read',
].join(' ')

const LS_TOKEN   = 'gfit_token'
const LS_EXPIRY  = 'gfit_expiry'

function loadGIS() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.oauth2) { resolve(); return }
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.onload  = resolve
    s.onerror = reject
    document.head.appendChild(s)
  })
}

function getStoredToken() {
  try {
    const token  = localStorage.getItem(LS_TOKEN)
    const expiry = Number(localStorage.getItem(LS_EXPIRY))
    if (token && expiry > Date.now()) return token
  } catch {}
  return null
}

async function fitRequest(token, endpoint, body) {
  const res = await fetch(`https://www.googleapis.com/fitness/v1/users/me/${endpoint}`, {
    method:  'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Fit API error ${res.status}`)
  return res.json()
}

function todayWindow() {
  const now          = Date.now()
  const startOfDay   = new Date().setHours(0, 0, 0, 0)
  return { startTimeMillis: startOfDay, endTimeMillis: now }
}

function weekWindow() {
  const now      = Date.now()
  const weekAgo  = now - 7 * 24 * 3600 * 1000
  return { startTimeMillis: weekAgo, endTimeMillis: now }
}

export function useGoogleFit() {
  const [token,     setToken]     = useState(() => getStoredToken())
  const [status,    setStatus]    = useState(() => getStoredToken() ? 'connected' : 'disconnected')
  const [fitData,   setFitData]   = useState(null)   // { steps, calories, hr, weeklySteps[] }
  const [loading,   setLoading]   = useState(false)
  const [error,     setError]     = useState(null)
  const clientRef   = useRef(null)

  const configured  = Boolean(CLIENT_ID)

  // ── Init GIS token client ─────────────────────────────────────────────────
  async function initClient() {
    if (!configured) return
    await loadGIS()
    clientRef.current = window.google.accounts.oauth2.initTokenClient({
      client_id:  CLIENT_ID,
      scope:      SCOPES,
      callback:   (resp) => {
        if (resp.error) { setStatus('error'); setError(resp.error); return }
        const t = resp.access_token
        localStorage.setItem(LS_TOKEN,  t)
        localStorage.setItem(LS_EXPIRY, String(Date.now() + resp.expires_in * 1000))
        setToken(t)
        setStatus('connected')
      },
    })
  }

  useEffect(() => { initClient() }, [])

  // ── Connect (opens Google consent popup) ─────────────────────────────────
  const connect = useCallback(async () => {
    if (!configured) {
      setError('VITE_GOOGLE_CLIENT_ID not set — see setup guide')
      return
    }
    if (!clientRef.current) await initClient()
    setStatus('connecting')
    clientRef.current.requestAccessToken()
  }, [configured])

  // ── Disconnect ────────────────────────────────────────────────────────────
  const disconnect = useCallback(() => {
    if (token) window.google?.accounts?.oauth2?.revoke(token)
    localStorage.removeItem(LS_TOKEN)
    localStorage.removeItem(LS_EXPIRY)
    setToken(null)
    setFitData(null)
    setStatus('disconnected')
  }, [token])

  // ── Fetch today's data ────────────────────────────────────────────────────
  const fetchToday = useCallback(async (tok = token) => {
    if (!tok) return null
    setLoading(true)
    setError(null)
    try {
      const win = todayWindow()

      const [stepsRes, calRes, hrRes] = await Promise.all([
        // Steps
        fitRequest(tok, 'dataset:aggregate', {
          aggregateBy: [{ dataTypeName: 'com.google.step_count.delta' }],
          bucketByTime: { durationMillis: 86400000 },
          ...win,
        }),
        // Calories
        fitRequest(tok, 'dataset:aggregate', {
          aggregateBy: [{ dataTypeName: 'com.google.calories.expended' }],
          bucketByTime: { durationMillis: 86400000 },
          ...win,
        }),
        // Heart rate
        fitRequest(tok, 'dataset:aggregate', {
          aggregateBy: [{ dataTypeName: 'com.google.heart_rate.bpm' }],
          bucketByTime: { durationMillis: 86400000 },
          ...win,
        }),
      ])

      const steps    = stepsRes.bucket[0]?.dataset[0]?.point[0]?.value[0]?.intVal    || 0
      const calories = calRes.bucket[0]?.dataset[0]?.point[0]?.value[0]?.fpVal        || 0
      const hr       = hrRes.bucket[0]?.dataset[0]?.point[0]?.value[0]?.fpVal         || 0

      // Weekly steps (7 buckets, 1 per day)
      const weekRes  = await fitRequest(tok, 'dataset:aggregate', {
        aggregateBy: [{ dataTypeName: 'com.google.step_count.delta' }],
        bucketByTime: { durationMillis: 86400000 },
        ...weekWindow(),
      })
      const weeklySteps = weekRes.bucket.map(b => ({
        date:  new Date(Number(b.startTimeMillis)),
        steps: b.dataset[0]?.point[0]?.value[0]?.intVal || 0,
      }))

      const data = {
        steps:       Math.round(steps),
        calories:    Math.round(calories),
        restingHR:   Math.round(hr),
        weeklySteps,
        fetchedAt:   Date.now(),
      }
      setFitData(data)
      return data
    } catch (err) {
      setError(err.message)
      if (err.message.includes('401')) {
        // Token expired
        localStorage.removeItem(LS_TOKEN)
        setToken(null)
        setStatus('disconnected')
      }
      return null
    } finally {
      setLoading(false)
    }
  }, [token])

  // Auto-fetch when token appears
  useEffect(() => {
    if (token && !fitData) fetchToday(token)
  }, [token])

  return {
    configured,
    status,           // 'disconnected'|'connecting'|'connected'|'error'
    fitData,          // { steps, calories, restingHR, weeklySteps }
    loading,
    error,
    connect,
    disconnect,
    refresh: fetchToday,
  }
}
