import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Avatar from '../components/Avatar'
import { UserCheck, UserX, Users, UserPlus, Activity, Footprints, Search, Clock, XCircle } from 'lucide-react'

export default function Friends() {
  const nav = useNavigate()
  const { user, allUsers, activities, pendingRequests, sentRequests,
          acceptFriendRequest, declineFriendRequest, unfollowUser,
          sendFriendRequest, showToast } = useApp()
  const [tab,   setTab]   = useState(pendingRequests.length > 0 ? 'requests' : 'friends')
  const [query, setQuery] = useState('')

  const followingIds = user?.followingIds || []

  // Friends = users this user is following
  const friends = allUsers.filter(u => followingIds.includes(u.id))

  // Search results — everyone except self, filtered by query
  const searchResults = query.trim().length >= 1
    ? allUsers.filter(u =>
        u.id !== user?.id && (
          u.username.toLowerCase().includes(query.trim().toLowerCase()) ||
          u.name.toLowerCase().includes(query.trim().toLowerCase())
        )
      )
    : []

  function requestStatus(targetId) {
    if (followingIds.includes(targetId)) return 'friends'
    const req = sentRequests?.find(r => r.to_user_id === targetId)
    if (req?.status === 'pending') return 'pending'
    return 'none'
  }

  return (
    <div className="pb-6">
      {/* Header */}
      <div className="bg-white px-4 py-3 border-b border-slate-100">
        <h1 className="text-xl font-extrabold text-slate-800">Friends</h1>
        <p className="text-xs text-slate-400 mt-0.5">{friends.length} friends · {pendingRequests.length} pending</p>
      </div>

      {/* Search bar — always visible */}
      <div className="bg-white px-4 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2.5 border border-slate-100">
          <Search size={15} className="text-slate-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search by name or username…"
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none"
          />
          {query.length > 0 && (
            <button onClick={() => setQuery('')} className="text-slate-400">
              <XCircle size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Search results */}
      {query.trim().length >= 1 && (
        <div className="px-4 pt-3">
          {searchResults.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-6">No users found for "{query}"</p>
          ) : (
            <div className="space-y-2">
              {searchResults.map(person => {
                const status = requestStatus(person.id)
                return (
                  <div key={person.id} className="flex items-center gap-3 bg-white rounded-2xl p-3 shadow-sm border border-slate-100">
                    <Avatar initials={person.avatar} color={person.color} size={44} />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800 text-sm truncate">{person.name}</p>
                      <p className="text-xs text-slate-400">@{person.username} · {person.followers||0} followers</p>
                    </div>
                    {status === 'friends' && (
                      <span className="flex items-center gap-1 bg-emerald-50 text-emerald-600 rounded-xl px-3 py-2 text-xs font-bold border border-emerald-100">
                        <UserCheck size={13} /> Friends
                      </span>
                    )}
                    {status === 'pending' && (
                      <span className="flex items-center gap-1 bg-amber-50 text-amber-600 rounded-xl px-3 py-2 text-xs font-bold border border-amber-100">
                        <Clock size={13} /> Sent
                      </span>
                    )}
                    {status === 'none' && (
                      <button
                        onClick={async () => {
                          const ok = await sendFriendRequest(person.id)
                          if (ok) showToast(`Request sent to @${person.username} 📨`)
                          else showToast('Could not send request', 'error')
                        }}
                        className="flex items-center gap-1.5 bg-sky-500 text-white rounded-xl px-3 py-2 text-xs font-bold">
                        <UserPlus size={13} /> Add
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Tabs — shown when not searching */}
      {query.trim().length === 0 && (
        <>
          <div className="flex bg-white border-b border-slate-100">
            {[
              { key:'requests', label:'Requests', count: pendingRequests.length },
              { key:'friends',  label:'Friends',  count: friends.length },
            ].map(t => (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${
                  tab===t.key ? 'border-sky-500 text-sky-500' : 'border-transparent text-slate-400'
                }`}>
                {t.label}
                {t.count > 0 && (
                  <span className={`ml-1.5 text-[11px] font-extrabold rounded-full px-1.5 py-0.5 ${
                    tab===t.key ? 'bg-sky-100 text-sky-600' : 'bg-slate-100 text-slate-500'
                  }`}>{t.count}</span>
                )}
              </button>
            ))}
          </div>

          <div className="p-4">

            {/* ── Requests tab ─────────────────────────────────────── */}
            {tab === 'requests' && (
              <>
                {pendingRequests.length === 0 ? (
                  <div className="flex flex-col items-center py-14 text-center">
                    <div className="w-16 h-16 bg-purple-50 rounded-3xl flex items-center justify-center mb-3">
                      <UserPlus size={28} className="text-purple-300" />
                    </div>
                    <p className="font-bold text-slate-700 mb-1">No friend requests</p>
                    <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
                      Search by username above to find and add friends
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {pendingRequests.map(req => {
                      const from = req.from_user || allUsers.find(u => u.id === req.from_user_id)
                      if (!from) return null
                      return (
                        <div key={req.id} className="flex items-center gap-3 bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                          <Avatar initials={from.avatar || from.name?.slice(0,2).toUpperCase() || '??'} color={from.color || '#8B5CF6'} size={48} />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-800 text-sm">{from.name}</p>
                            <p className="text-xs text-slate-400">@{from.username} wants to be friends</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={async () => { await acceptFriendRequest(req.id); showToast(`You and @${from.username} are now friends! 🎉`) }}
                              className="w-10 h-10 bg-emerald-500 text-white rounded-xl flex items-center justify-center">
                              <UserCheck size={18} />
                            </button>
                            <button
                              onClick={async () => { await declineFriendRequest(req.id); showToast('Request declined') }}
                              className="w-10 h-10 bg-slate-100 text-slate-500 rounded-xl flex items-center justify-center">
                              <UserX size={18} />
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </>
            )}

            {/* ── Friends tab ──────────────────────────────────────── */}
            {tab === 'friends' && (
              <>
                {friends.length === 0 ? (
                  <div className="flex flex-col items-center py-14 text-center">
                    <div className="w-16 h-16 bg-sky-50 rounded-3xl flex items-center justify-center mb-3">
                      <Users size={28} className="text-sky-300" />
                    </div>
                    <p className="font-bold text-slate-700 mb-1">No friends yet</p>
                    <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
                      Search a username above to send a friend request
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {friends.map(f => (
                      <div key={f.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                        <div className="flex items-center gap-3">
                          <Avatar initials={f.avatar} color={f.color} size={46} />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-800 text-sm">{f.name}</p>
                            <p className="text-xs text-slate-400">@{f.username}</p>
                          </div>
                          <button
                            onClick={() => { unfollowUser(f.id); showToast(`Unfollowed @${f.username}`) }}
                            className="text-xs font-bold text-slate-400 bg-slate-100 rounded-xl px-3 py-2 border border-slate-200">
                            Following
                          </button>
                        </div>
                        <div className="flex gap-3 mt-3 pt-3 border-t border-slate-50">
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Footprints size={13} className="text-emerald-400" />
                            <span className="font-semibold">{f.walks}</span> walks
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <Activity size={13} className="text-red-400" />
                            <span className="font-semibold">{f.runs}</span> runs
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <span className="font-bold text-sky-500">{(f.miles||0).toFixed(1)}</span> mi total
                          </div>
                          {f.streak > 0 && (
                            <div className="flex items-center gap-1 text-xs text-orange-500 font-bold ml-auto">
                              🔥 {f.streak}d
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
