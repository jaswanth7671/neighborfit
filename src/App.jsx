import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { useApp } from './context/AppContext'
import { isConfigured } from './lib/supabase'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Feed from './pages/Feed'
import Communities from './pages/Communities'
import Leaderboard from './pages/Leaderboard'
import Profile from './pages/Profile'
import Friends from './pages/Friends'
import WalkRequest from './pages/WalkRequest'
import GroupDetail from './pages/GroupDetail'
import ActivityDetail from './pages/ActivityDetail'
import LiveWalk from './pages/LiveWalk'
import Integrations from './pages/Integrations'
import BottomNav from './components/BottomNav'
import ToastContainer from './components/Toast'

function AppRoutes() {
  const { user, appLoading } = useApp()

  // Show spinner while loading from Supabase
  if (appLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-white gap-3">
        <div className="w-14 h-14 rounded-2xl bg-sky-500 flex items-center justify-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 4a1 1 0 1 0 2 0 1 1 0 0 0-2 0"/>
            <path d="m7 21 3-6 2 2 2-4 3 3"/>
            <path d="M5 12c0-2 1.5-3.5 3-4l2 4-2 2"/>
            <path d="M18 12c0-1-1-2-2-2h-1l1-3"/>
          </svg>
        </div>
        <div className="w-6 h-6 border-2 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
        <p className="text-sm text-slate-400 font-medium">Loading NeighborFit…</p>
      </div>
    )
  }

  // Show setup notice if Supabase not configured
  if (!isConfigured) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-white px-6 text-center">
        <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-4">
          <span className="text-3xl">⚙️</span>
        </div>
        <h1 className="text-xl font-extrabold text-slate-800 mb-2">Database not connected</h1>
        <p className="text-sm text-slate-500 leading-relaxed max-w-xs">
          Add your Supabase credentials to <strong>.env</strong> and rebuild to enable cross-device accounts.
        </p>
        <div className="mt-4 bg-slate-900 rounded-2xl p-4 w-full max-w-xs text-left">
          <p className="text-xs text-slate-300 font-mono">VITE_SUPABASE_URL=https://xxx.supabase.co</p>
          <p className="text-xs text-slate-300 font-mono mt-1">VITE_SUPABASE_ANON_KEY=eyJ...</p>
        </div>
      </div>
    )
  }

  if (!user) return <Login />

  return (
    <div className="flex flex-col h-screen">
      <ToastContainer />
      <div className="flex-1 overflow-y-auto pb-16">
        <Routes>
          <Route path="/"            element={<Dashboard />} />
          <Route path="/feed"        element={<Feed />} />
          <Route path="/communities" element={<Communities />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/profile"     element={<Profile />} />
          <Route path="/friends"     element={<Friends />} />
          <Route path="/walk-request" element={<WalkRequest />} />
          <Route path="/group/:id"   element={<GroupDetail />} />
          <Route path="/activity/:id" element={<ActivityDetail />} />
          <Route path="/live-walk"   element={<LiveWalk />} />
          <Route path="/integrations" element={<Integrations />} />
          <Route path="*"            element={<Navigate to="/" />} />
        </Routes>
      </div>
      <BottomNav />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  )
}
