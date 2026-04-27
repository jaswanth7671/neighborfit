import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { supabase, isConfigured } from '../lib/supabase'

const Ctx = createContext(null)

const COLORS = ['#0EA5E9','#8B5CF6','#F59E0B','#10B981','#EF4444','#EC4899','#06B6D4','#84CC16']
const LS_SESSION = 'nf_session'

function loadSession() {
  try { return JSON.parse(localStorage.getItem(LS_SESSION)) } catch { return null }
}
function saveSession(d) {
  try { localStorage.setItem(LS_SESSION, JSON.stringify(d)) } catch {}
}

async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('')
}

// ── Row mappers (Supabase snake_case → app camelCase) ─────────────────────────

function toUser(row) {
  if (!row) return null
  return {
    id:           row.id,
    username:     row.username,
    name:         row.name,
    phone:        row.phone        || '',
    avatar:       row.avatar       || '',
    color:        row.color        || '#0EA5E9',
    bio:          row.bio          || 'NeighborFit member 🏃',
    watch:        row.watch        || 'No device',
    followers:    row.followers    || 0,
    following:    row.following    || 0,
    walks:        row.walks        || 0,
    runs:         row.runs         || 0,
    miles:        row.miles        || 0,
    calories:     row.calories     || 0,
    weeklyGoal:   row.weekly_goal  || 10,
    weeklyDone:   row.weekly_done  || 0,
    streak:       row.streak       || 0,
    achievements: row.achievements || ['Welcome!'],
    pr:           row.pr           || { mile: '—', longest: '—', maxCal: 0 },
    followingIds: row.following_ids || [],
    joinedAt:     row.joined_at,
  }
}

function toActivity(row) {
  if (!row) return null
  return {
    id:       row.id,
    userId:   row.user_id,
    type:     row.type,
    title:    row.title    || '',
    date:     row.date,
    duration: row.duration || 0,
    distance: row.distance || 0,
    calories: row.calories || 0,
    steps:    row.steps    || 0,
    avgHR:    row.avg_hr   || 0,
    btDevice: row.bt_device || '',
    trail:    row.trail    || [],
    kudos:    row.kudos    || 0,
    liked:    row.liked    || false,
  }
}

// ── Auth helpers (exported for Login page) ─────────────────────────────────

export async function registerUser({ fullName, username, phone = '', password }) {
  if (!isConfigured) throw new Error('Database not set up yet')

  // Check unique username
  const { data: existing } = await supabase
    .from('users').select('id').eq('username', username.trim().toLowerCase()).maybeSingle()
  if (existing) throw new Error('Username already taken')

  const passwordHash = await sha256(password)
  const initials = fullName.trim().split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  const { count } = await supabase.from('users').select('id', { count: 'exact', head: true })
  const color = COLORS[(count || 0) % COLORS.length]

  const row = {
    id:            `u_${Date.now()}`,
    username:      username.trim().toLowerCase(),
    password_hash: passwordHash,
    name:          fullName.trim(),
    phone:         phone ? phone.replace(/\s/g, '') : '',
    avatar:        initials,
    color,
    bio:           'NeighborFit member 🏃',
    watch:         'No device',
    followers:     0, following: 0, walks: 0, runs: 0,
    miles:         0, calories: 0,
    weekly_goal:   10, weekly_done: 0, streak: 0,
    achievements:  ['Welcome!'],
    pr:            { mile: '—', longest: '—', maxCal: 0 },
    following_ids: [],
  }

  const { error } = await supabase.from('users').insert(row)
  if (error) throw new Error(error.message)
  return toUser(row)
}

export async function loginUser({ username, password }) {
  if (!isConfigured) throw new Error('Database not set up yet')

  const { data, error } = await supabase
    .from('users').select('*').eq('username', username.trim().toLowerCase()).maybeSingle()
  if (error) throw new Error(error.message)
  if (!data)  throw new Error('Username not found')

  const hash = await sha256(password)
  if (data.password_hash !== hash) throw new Error('Incorrect password')
  return toUser(data)
}

// ── Provider ─────────────────────────────────────────────────────────────────

export function AppProvider({ children }) {
  const [user,          setUser]          = useState(null)
  const [activities,    setActivities]    = useState([])
  const [allUsers,      setAllUsers]      = useState([])
  const [pendingReqs,   setPendingReqs]   = useState([])  // requests TO me
  const [sentReqs,      setSentReqs]      = useState([])  // requests FROM me
  const [appLoading,    setAppLoading]    = useState(true)
  const [toasts,        setToasts]        = useState([])
  const [drawerOpen,    setDrawerOpen]    = useState(false)
  const [notifications, setNotifications] = useState([
    { id:'n1', msg:'Welcome to NeighborFit! 🏃 Start your first walk to see stats.', read:false },
    { id:'n2', msg:'Connect a BLE heart rate monitor for real HR data ❤️', read:false },
    { id:'n3', msg:'Enable GPS permissions so we can track your route 📍', read:true },
  ])

  // ── Initial load ──────────────────────────────────────────────────
  useEffect(() => {
    async function init() {
      if (!isConfigured) { setAppLoading(false); return }

      try {
        // Rehydrate session
        const session = loadSession()
        if (session?.userId) {
          const { data } = await supabase.from('users').select('*').eq('id', session.userId).maybeSingle()
          if (data) setUser(toUser(data))
        }

        // All activities (latest 100)
        const { data: acts } = await supabase
          .from('activities').select('*').order('date', { ascending: false }).limit(100)
        if (acts) setActivities(acts.map(toActivity))

        // All users (safe columns only — no password_hash)
        const { data: users } = await supabase
          .from('users')
          .select('id,username,name,phone,avatar,color,bio,watch,followers,following,walks,runs,miles,calories,weekly_goal,weekly_done,streak,achievements,pr,following_ids,joined_at')
        if (users) setAllUsers(users.map(toUser))
      } catch (e) {
        console.error('Init error:', e)
      }

      setAppLoading(false)
    }
    init()
  }, [])

  // Fetch friend requests whenever current user changes
  useEffect(() => {
    if (!user?.id || !isConfigured) return
    refreshRequests(user.id)
  }, [user?.id])

  async function refreshRequests(uid) {
    const id = uid || user?.id
    if (!id || !isConfigured) return

    const [{ data: pending }, { data: sent }] = await Promise.all([
      supabase.from('friend_requests')
        .select('id, status, created_at, from_user_id, from_user:from_user_id(id,username,name,avatar,color)')
        .eq('to_user_id', id).eq('status', 'pending'),
      supabase.from('friend_requests')
        .select('id, to_user_id, status')
        .eq('from_user_id', id),
    ])
    if (pending) setPendingReqs(pending)
    if (sent)    setSentReqs(sent)
  }

  // ── Auth ──────────────────────────────────────────────────────────
  function loginSession(safeUser) {
    setUser(safeUser)
    saveSession({ userId: safeUser.id })
    // Re-fetch global data after login
    if (isConfigured) {
      supabase.from('activities').select('*').order('date', { ascending: false }).limit(100)
        .then(({ data }) => { if (data) setActivities(data.map(toActivity)) })
      supabase.from('users')
        .select('id,username,name,phone,avatar,color,bio,watch,followers,following,walks,runs,miles,calories,weekly_goal,weekly_done,streak,achievements,pr,following_ids,joined_at')
        .then(({ data }) => { if (data) setAllUsers(data.map(toUser)) })
    }
  }

  function logout() {
    setUser(null)
    saveSession(null)
    setPendingReqs([])
    setSentReqs([])
  }

  // ── Activities ────────────────────────────────────────────────────
  async function addActivity(act) {
    if (!user || !isConfigured) return

    const row = {
      id:        act.id,
      user_id:   user.id,
      type:      act.type,
      title:     act.title    || '',
      date:      act.date,
      duration:  act.duration || 0,
      distance:  act.distance || 0,
      calories:  act.calories || 0,
      steps:     act.steps    || 0,
      avg_hr:    act.avgHR    || 0,
      bt_device: act.btDevice || '',
      trail:     act.trail    || [],
      kudos:     0,
      liked:     false,
    }

    const { error } = await supabase.from('activities').insert(row)
    if (error) { console.error('addActivity error:', error); return }

    const newAct = toActivity(row)
    const updated = [newAct, ...activities]
    setActivities(updated)

    // Recompute stats and persist
    const userActs = updated.filter(a => a.userId === user.id)
    await _persistUserStats(userActs, act)
  }

  async function _persistUserStats(userActs, latestAct) {
    const totalMi   = userActs.reduce((s,a) => s+(a.distance||0), 0)
    const totalCal  = userActs.reduce((s,a) => s+(a.calories||0), 0)
    const totalWalk = userActs.filter(a => a.type==='walk').length
    const totalRun  = userActs.filter(a => a.type==='run').length

    const weekAgo = Date.now() - 7*24*3600*1000
    const weekMi  = userActs.filter(a => new Date(a.date).getTime() > weekAgo)
                             .reduce((s,a) => s+(a.distance||0), 0)

    const daySet = new Set(userActs.map(a => new Date(a.date).toDateString()))
    let streak = 0; const d = new Date()
    while (daySet.has(d.toDateString())) { streak++; d.setDate(d.getDate()-1) }

    const fastestMile = userActs.filter(a => a.distance>=1 && a.duration>0)
                                .map(a => a.duration/a.distance).sort((a,b)=>a-b)[0]
    const longestDist = Math.max(0, ...userActs.map(a => a.distance||0))
    const maxCalDay   = Math.max(0, ...userActs.map(a => a.calories||0))

    const achs = ['Welcome!']
    if (totalWalk+totalRun >= 1)  achs.push('First Step 👣')
    if (totalWalk+totalRun >= 10) achs.push('10 Activities 🔥')
    if (totalMi  >= 10)           achs.push('10 Miles 🛣️')
    if (totalMi  >= 50)           achs.push('50 Miles 🏆')
    if (streak   >= 3)            achs.push('3-Day Streak ⚡')
    if (streak   >= 7)            achs.push('Week Warrior 🗓️')
    if (totalRun >= 5)            achs.push('Runner 🏃')
    if (totalWalk >= 10)          achs.push('Walker 🚶')

    const pr = {
      mile:    fastestMile ? `${Math.floor(fastestMile/60)}:${String(Math.round(fastestMile%60)).padStart(2,'0')}` : '—',
      longest: longestDist > 0 ? `${longestDist.toFixed(2)} mi` : '—',
      maxCal:  maxCalDay,
    }
    const watch = latestAct?.btDevice || user.watch

    await supabase.from('users').update({
      miles: parseFloat(totalMi.toFixed(2)), calories: Math.round(totalCal),
      walks: totalWalk, runs: totalRun,
      weekly_done: parseFloat(weekMi.toFixed(2)), streak,
      achievements: [...new Set(achs)], pr, watch,
    }).eq('id', user.id)

    setUser(u => ({
      ...u,
      miles: parseFloat(totalMi.toFixed(2)), calories: Math.round(totalCal),
      walks: totalWalk, runs: totalRun,
      weeklyDone: parseFloat(weekMi.toFixed(2)), streak,
      achievements: [...new Set(achs)], pr, watch,
    }))
  }

  async function toggleLike(id) {
    const act = activities.find(a => a.id === id)
    if (!act) return
    const liked = !act.liked
    const kudos = liked ? (act.kudos||0)+1 : Math.max(0,(act.kudos||1)-1)
    await supabase.from('activities').update({ liked, kudos }).eq('id', id)
    setActivities(prev => prev.map(a => a.id===id ? {...a, liked, kudos} : a))
  }

  // ── Follow / Unfollow ─────────────────────────────────────────────
  async function followUser(targetId) {
    if (!user || user.id===targetId || !isConfigured) return
    if ((user.followingIds||[]).includes(targetId)) return

    const newFollowingIds = [...(user.followingIds||[]), targetId]

    // Fetch fresh target follower count to avoid stale data
    const { data: target } = await supabase.from('users').select('followers').eq('id', targetId).maybeSingle()
    const newTargetFollowers = (target?.followers||0) + 1

    await Promise.all([
      supabase.from('users').update({ following: (user.following||0)+1, following_ids: newFollowingIds }).eq('id', user.id),
      supabase.from('users').update({ followers: newTargetFollowers }).eq('id', targetId),
    ])

    setUser(u => ({ ...u, following: (u.following||0)+1, followingIds: newFollowingIds }))
    setAllUsers(prev => prev.map(u => u.id===targetId ? {...u, followers: newTargetFollowers} : u))
  }

  async function unfollowUser(targetId) {
    if (!user || !isConfigured) return
    const newFollowingIds = (user.followingIds||[]).filter(id => id!==targetId)

    const { data: target } = await supabase.from('users').select('followers').eq('id', targetId).maybeSingle()
    const newTargetFollowers = Math.max(0, (target?.followers||0) - 1)

    await Promise.all([
      supabase.from('users').update({ following: Math.max(0,(user.following||0)-1), following_ids: newFollowingIds }).eq('id', user.id),
      supabase.from('users').update({ followers: newTargetFollowers }).eq('id', targetId),
    ])

    setUser(u => ({ ...u, following: Math.max(0,(u.following||0)-1), followingIds: newFollowingIds }))
    setAllUsers(prev => prev.map(u => u.id===targetId ? {...u, followers: newTargetFollowers} : u))
  }

  // ── Friend Requests ───────────────────────────────────────────────
  async function sendFriendRequest(toUserId) {
    if (!user || !isConfigured) return false
    // Don't send if already following or request already exists
    if ((user.followingIds||[]).includes(toUserId)) return false
    if (sentReqs.some(r => r.to_user_id===toUserId && r.status==='pending')) return false

    const id = `fr_${Date.now()}`
    const { error } = await supabase.from('friend_requests').insert({
      id, from_user_id: user.id, to_user_id: toUserId, status: 'pending'
    })
    if (error) { console.error(error); return false }

    setSentReqs(prev => [...prev, { id, to_user_id: toUserId, status: 'pending' }])
    return true
  }

  async function acceptFriendRequest(requestId) {
    if (!user || !isConfigured) return
    const req = pendingReqs.find(r => r.id === requestId)
    if (!req) return

    const fromId = req.from_user_id
    const myFollowingIds = [...(user.followingIds||[]), fromId]

    // Fetch fromUser's current follow data
    const { data: fromRow } = await supabase.from('users').select('following,following_ids,followers').eq('id', fromId).maybeSingle()
    const fromFollowingIds = [...(fromRow?.following_ids||[]), user.id]

    await Promise.all([
      supabase.from('friend_requests').update({ status: 'accepted' }).eq('id', requestId),
      // I follow them + get +1 follower (they followed me when they sent the request conceptually)
      supabase.from('users').update({
        following: (user.following||0)+1, following_ids: myFollowingIds,
        followers: (user.followers||0)+1,
      }).eq('id', user.id),
      // They follow me back + get +1 follower
      supabase.from('users').update({
        following: (fromRow?.following||0)+1, following_ids: fromFollowingIds,
        followers: (fromRow?.followers||0)+1,
      }).eq('id', fromId),
    ])

    setUser(u => ({ ...u, following:(u.following||0)+1, followingIds:myFollowingIds, followers:(u.followers||0)+1 }))
    setPendingReqs(prev => prev.filter(r => r.id !== requestId))
    setAllUsers(prev => prev.map(u => {
      if (u.id===fromId) return { ...u, following:(u.following||0)+1, followingIds:fromFollowingIds, followers:(u.followers||0)+1 }
      return u
    }))
  }

  async function declineFriendRequest(requestId) {
    if (!isConfigured) return
    await supabase.from('friend_requests').update({ status: 'declined' }).eq('id', requestId)
    setPendingReqs(prev => prev.filter(r => r.id !== requestId))
  }

  // ── Toasts ────────────────────────────────────────────────────────
  const showToast = useCallback((msg, type='success') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, msg, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id!==id)), 3200)
  }, [])
  function removeToast(id) { setToasts(prev => prev.filter(t => t.id!==id)) }

  // ── Notifications ─────────────────────────────────────────────────
  function markAllRead()    { setNotifications(prev => prev.map(n => ({...n, read:true}))) }
  function dismissNotif(id) { setNotifications(prev => prev.map(n => n.id===id ? {...n,read:true} : n)) }
  const unread = notifications.filter(n => !n.read).length

  return (
    <Ctx.Provider value={{
      user, loginSession, logout, allUsers, appLoading,
      activities, toggleLike, addActivity,
      followUser, unfollowUser,
      pendingRequests: pendingReqs,
      sentRequests: sentReqs,
      sendFriendRequest, acceptFriendRequest, declineFriendRequest,
      refreshRequests,
      toasts, showToast, removeToast,
      drawerOpen, setDrawerOpen,
      notifications, markAllRead, dismissNotif,
      unread,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export const useApp = () => useContext(Ctx)
