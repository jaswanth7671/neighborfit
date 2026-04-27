import React, { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import Avatar from '../components/Avatar'
import { MapPin, TrendingUp, Trophy, Target, Users, Flame, Route, Footprints } from 'lucide-react'

function buildBoard(activities, allUsers, range) {
  const now = Date.now()
  const cutoff = range === 'weekly' ? now - 7 * 24 * 3600 * 1000 : now - 30 * 24 * 3600 * 1000

  return allUsers
    .map(u => {
      const myActs = activities.filter(a =>
        a.userId === u.id && new Date(a.date).getTime() > cutoff
      )
      return {
        user:       u,
        miles:      parseFloat(myActs.reduce((s, a) => s + (a.distance || 0), 0).toFixed(1)),
        calories:   Math.round(myActs.reduce((s, a) => s + (a.calories || 0), 0)),
        steps:      Math.round(myActs.reduce((s, a) => s + (a.steps    || 0), 0)),
        activities: myActs.length,
      }
    })
    .sort((a, b) => b.miles - a.miles)
    .map((entry, i) => ({ ...entry, rank: i + 1 }))
}

export default function Leaderboard() {
  const { user, activities, allUsers } = useApp()
  const [tab, setTab] = useState('weekly')

  const board = useMemo(() => buildBoard(activities, allUsers, tab), [activities, allUsers, tab])

  // Podium: show top 3 (or fewer if < 3 users)
  const top3    = board.slice(0, 3)
  const podium  = top3.length === 3 ? [top3[1], top3[0], top3[2]] : top3
  const medals  = ['🥇','🥈','🥉']
  const rankColors = ['#F59E0B','#94A3B8','#CD7C2F']

  const myEntry = board.find(e => e.user.id === user.id)

  return (
    <div>
      <div className="bg-white px-4 py-3 border-b border-slate-100">
        <h1 className="text-xl font-extrabold text-slate-800">Leaderboard</h1>
        <div className="flex items-center gap-1 mt-0.5">
          <MapPin size={10} className="text-slate-400" />
          <p className="text-xs text-slate-400">Your Neighbourhood</p>
        </div>
      </div>

      <div className="flex gap-2 px-4 py-3 bg-white border-b border-slate-100">
        {['weekly','monthly'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-full text-sm font-semibold transition-colors ${tab===t?'bg-sky-500 text-white':'bg-slate-100 text-slate-500'}`}>
            {t === 'weekly' ? 'This Week' : 'This Month'}
          </button>
        ))}
      </div>

      <div className="p-4">
        {board.length === 0 ? (
          /* No users / no activities yet */
          <div className="flex flex-col items-center py-16 text-center">
            <div className="w-16 h-16 bg-sky-50 rounded-3xl flex items-center justify-center mb-3">
              <Trophy size={28} className="text-sky-300" />
            </div>
            <p className="font-bold text-slate-700 mb-1">Leaderboard is empty</p>
            <p className="text-sm text-slate-400 max-w-xs">
              Complete a walk or run to appear here
            </p>
          </div>
        ) : (
          <>
            {/* Podium */}
            {podium.length >= 1 && (
              <div className="bg-white rounded-2xl p-5 mb-4 flex justify-center items-end gap-4 shadow-sm border border-slate-100">
                {podium.map((entry, i) => {
                  const rank  = top3.length === 3 ? [2,1,3][i] : i + 1
                  const isMe  = entry.user.id === user.id
                  return (
                    <div key={entry.user.id} className={`flex flex-col items-center ${i===1?'mb-4':''}`}>
                      <span className="text-2xl mb-1">{medals[rank-1] || `#${rank}`}</span>
                      <div className="relative">
                        <Avatar initials={entry.user.avatar} color={entry.user.color} size={i===1?56:44} />
                        {isMe && <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-sky-500 rounded-full border-2 border-white" />}
                      </div>
                      <p className="text-xs font-bold text-slate-800 mt-1 max-w-[64px] text-center truncate">
                        {entry.user.name.split(' ')[0]}
                      </p>
                      <p className="text-sm font-extrabold" style={{ color: rankColors[rank-1] || '#94A3B8' }}>
                        {entry.miles} mi
                      </p>
                    </div>
                  )
                })}
              </div>
            )}

            {/* My rank highlight if outside top 3 */}
            {myEntry && myEntry.rank > 3 && (
              <div className="flex items-center gap-3 rounded-2xl p-3 mb-3 bg-sky-50 border border-sky-100 shadow-sm">
                <span className="font-extrabold text-sky-400 w-6 text-center">#{myEntry.rank}</span>
                <Avatar initials={myEntry.user.avatar} color={myEntry.user.color} size={38} />
                <div className="flex-1">
                  <p className="font-bold text-sky-700 text-sm">{myEntry.user.name} (You)</p>
                  <p className="text-xs text-sky-400">{myEntry.activities} activities · {myEntry.calories.toLocaleString()} cal</p>
                </div>
                <p className="font-extrabold text-sky-500">{myEntry.miles} mi</p>
              </div>
            )}

            {/* Full rankings */}
            <p className="text-base font-extrabold text-slate-800 mb-3">Full Rankings</p>
            {board.map(entry => {
              const isMe = entry.user.id === user.id
              return (
                <div key={entry.user.id}
                  className={`flex items-center gap-3 rounded-2xl p-3 mb-2 shadow-sm ${isMe ? 'bg-sky-50 border border-sky-100' : 'bg-white border border-slate-100'}`}>
                  <span className="font-extrabold text-slate-400 w-6 text-center text-sm">
                    {entry.rank <= 3 ? medals[entry.rank-1] : `#${entry.rank}`}
                  </span>
                  <Avatar initials={entry.user.avatar} color={entry.user.color} size={38} />
                  <div className="flex-1">
                    <p className="font-bold text-slate-800 text-sm">
                      {entry.user.name}{isMe ? ' (You)' : ''}
                    </p>
                    <p className="text-xs text-slate-400">
                      {entry.activities} activities · {entry.calories.toLocaleString()} cal
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-sky-500">{entry.miles} mi</p>
                    <p className="text-[10px] text-slate-400">{entry.steps.toLocaleString()} steps</p>
                  </div>
                </div>
              )
            })}

            {/* Invite CTA */}
            <div className="mt-4 bg-gradient-to-br from-sky-50 to-blue-50 rounded-2xl p-4 border border-sky-100">
              <div className="flex items-center gap-2 mb-2">
                <Users size={16} className="text-sky-500" />
                <p className="font-bold text-sky-700 text-sm">Challenge a neighbour</p>
              </div>
              <p className="text-xs text-sky-600 mb-3">
                Share NeighborFit with friends to compete on the leaderboard together
              </p>
              <button className="w-full bg-sky-500 text-white rounded-xl py-2.5 text-sm font-bold">
                Invite Neighbours
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
