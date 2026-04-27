import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import ActivityCard from '../components/ActivityCard'
import { Footprints } from 'lucide-react'

// Sample posts shown when no real activities exist yet
const SAMPLE_POSTS = [
  {
    id:'sp1', userId:'sp_u1', type:'walk',
    title:'Morning walk to Sunrise Swimming Club 🏊',
    date: new Date(Date.now() - 2*3600*1000).toISOString(),
    duration: 2280, distance: 1.8, calories: 90, avgHR: 98, kudos: 7, liked: false,
    _sample: true,
    _user: { id:'sp_u1', name:'Sarah Mitchell', avatar:'SM', color:'#EC4899' },
  },
  {
    id:'sp2', userId:'sp_u2', type:'run',
    title:'Evening 5K around Memorial Park 🏃',
    date: new Date(Date.now() - 5*3600*1000).toISOString(),
    duration: 1860, distance: 3.1, calories: 310, avgHR: 158, kudos: 4, liked: false,
    _sample: true,
    _user: { id:'sp_u2', name:'James Okonkwo', avatar:'JO', color:'#0EA5E9' },
  },
  {
    id:'sp3', userId:'sp_u3', type:'walk',
    title:'School drop-off walk with the kids 🎒',
    date: new Date(Date.now() - 26*3600*1000).toISOString(),
    duration: 1560, distance: 1.2, calories: 60, avgHR: 88, kudos: 12, liked: false,
    _sample: true,
    _user: { id:'sp_u3', name:'Priya Krishnan', avatar:'PK', color:'#10B981' },
  },
  {
    id:'sp4', userId:'sp_u4', type:'run',
    title:'Quick lunch run — stress relief! 😤➡️😌',
    date: new Date(Date.now() - 28*3600*1000).toISOString(),
    duration: 1320, distance: 2.2, calories: 220, avgHR: 162, kudos: 3, liked: false,
    _sample: true,
    _user: { id:'sp_u4', name:'Marcus Webb', avatar:'MW', color:'#F59E0B' },
  },
  {
    id:'sp5', userId:'sp_u5', type:'walk',
    title:'Sunday family walk to Fannin St Park 🌳',
    date: new Date(Date.now() - 50*3600*1000).toISOString(),
    duration: 3600, distance: 2.5, calories: 125, avgHR: 92, kudos: 9, liked: false,
    _sample: true,
    _user: { id:'sp_u5', name:'Ananya Sharma', avatar:'AS', color:'#8B5CF6' },
  },
]

export default function Feed() {
  const { activities, user } = useApp()
  const [filter, setFilter] = useState('all')

  const realPosts = activities.filter(a => filter === 'all' || a.type === filter).slice(0, 30)
  const samplePosts = SAMPLE_POSTS.filter(a => filter === 'all' || a.type === filter)
  const shown = realPosts.length > 0 ? realPosts : samplePosts

  return (
    <div>
      <div className="bg-white flex justify-between items-center px-4 py-3 border-b border-slate-100">
        <h1 className="text-xl font-extrabold text-slate-800">Activity Feed</h1>
        {realPosts.length === 0 && (
          <span className="text-xs bg-amber-50 text-amber-600 font-bold px-2 py-1 rounded-lg border border-amber-100">
            Sample posts
          </span>
        )}
      </div>

      <div className="flex gap-2 px-4 py-3 bg-white border-b border-slate-100">
        {[
          { key:'all',  label:'All'   },
          { key:'walk', label:'Walks' },
          { key:'run',  label:'Runs'  },
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
              filter === f.key ? 'bg-sky-500 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="p-4">
        {shown.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <div className="w-16 h-16 bg-sky-50 rounded-3xl flex items-center justify-center mb-3">
              <Footprints size={28} className="text-sky-300" />
            </div>
            <p className="font-bold text-slate-700 mb-1">No {filter === 'all' ? '' : filter + 's'} yet</p>
            <p className="text-sm text-slate-400 max-w-xs">
              Complete a walk or run and it will show up here
            </p>
          </div>
        ) : (
          <>
            {shown.map(a => <ActivityCard key={a.id} activity={a} />)}
            {realPosts.length > 0 && (
              <p className="text-center text-slate-300 text-xs py-4">You're all caught up</p>
            )}
            {realPosts.length === 0 && (
              <p className="text-center text-xs text-slate-400 py-2 bg-amber-50 rounded-xl px-3 border border-amber-100">
                Complete your first walk to replace these sample posts 🏃
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
