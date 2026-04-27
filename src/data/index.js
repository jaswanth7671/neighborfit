export const USERS = [
  { id:'u1', name:'Ananya Krishnan', username:'ananya_k', avatar:'AK', color:'#0EA5E9', bio:'Mom of 2 🏊 | Morning walker | Sunrise Swimming Club', watch:'Apple Watch', followers:34, following:28, runs:47, walks:112, miles:289.4, calories:24870, weeklyGoal:15, weeklyDone:11.2, streak:8, achievements:['Early Bird','Social Butterfly','100 Walks','Group Leader'], pr:{ mile:'9:42', longest:'6.2 mi', maxCal:487 } },
  { id:'u2', name:'Arjun Patel', username:'arjun_p', avatar:'AP', color:'#8B5CF6', bio:'Dad life 🏃 | Weekend runner | Garmin user', watch:'Garmin Forerunner', followers:51, following:43, runs:83, walks:67, miles:412.1, calories:38290, weeklyGoal:20, weeklyDone:14.8, streak:12, achievements:['Speed Demon','500 Miles','Consistent','Top 3'], pr:{ mile:'7:18', longest:'8.1 mi', maxCal:712 } },
  { id:'u3', name:'Priya Sharma', username:'priya_s', avatar:'PS', color:'#F59E0B', bio:'Yoga + walks 🌿 | Fitbit user | Community organizer', watch:'Fitbit Sense', followers:62, following:57, runs:22, walks:198, miles:341.7, calories:29140, weeklyGoal:12, weeklyDone:9.4, streak:21, achievements:['Zen Walker','200 Walks','Streak Master','Community Star'], pr:{ mile:'11:05', longest:'5.8 mi', maxCal:398 } },
  { id:'u4', name:'Rohan Mehta', username:'rohan_m', avatar:'RM', color:'#10B981', bio:'Runner + cyclist 🚴 | Apple Watch Ultra | Data nerd', watch:'Apple Watch Ultra', followers:89, following:71, runs:134, walks:45, miles:698.2, calories:61450, weeklyGoal:30, weeklyDone:22.6, streak:34, achievements:['Marathon Ready','1000 Miles','Heart Zone Master','#1 Leaderboard'], pr:{ mile:'6:02', longest:'13.1 mi', maxCal:1240 } },
]

export const ACTIVITIES = [
  { id:'a1', userId:'u1', type:'walk', title:'Morning Walk to Sunrise Swimming Club', date:'Apr 20', time:'8:02 AM', duration:'38 min', distance:1.8, calories:187, steps:3820, pace:'21:06 /mi', avgHR:108, maxHR:124, elevation:42, route:'8181 Fannin St → Oak Lane → Swimming Club', groupId:'g1', kudos:12, comments:[{ userId:'u2', text:'Great group walk today! See everyone Sunday 🏊', time:'8:45 AM' },{ userId:'u3', text:'Love this route! See you next week 👏', time:'9:10 AM' }] },
  { id:'a2', userId:'u2', type:'run', title:'Evening 5K Run', date:'Apr 19', time:'6:30 PM', duration:'24 min', distance:3.1, calories:312, steps:5240, pace:'7:45 /mi', avgHR:158, maxHR:176, elevation:78, route:'Riverside Loop', groupId:null, kudos:8, comments:[{ userId:'u4', text:'Blazing pace Arjun! 🔥', time:'7:05 PM' }] },
  { id:'a3', userId:'u3', type:'walk', title:'Lunchtime Neighborhood Walk', date:'Apr 19', time:'12:15 PM', duration:'45 min', distance:2.3, calories:218, steps:4890, pace:'19:34 /mi', avgHR:98, maxHR:114, elevation:28, route:'Park Circle', groupId:null, kudos:5, comments:[] },
  { id:'a4', userId:'u4', type:'run', title:'Long Run Sunday', date:'Apr 18', time:'7:00 AM', duration:'68 min', distance:9.2, calories:876, steps:15300, pace:'7:23 /mi', avgHR:162, maxHR:184, elevation:245, route:'Highland Trail', groupId:null, kudos:21, comments:[{ userId:'u1', text:'Beast mode Rohan! 🐐', time:'8:15 AM' },{ userId:'u2', text:'9 miles before 9am 👑', time:'8:22 AM' }] },
  { id:'a5', userId:'u1', type:'walk', title:'Afternoon Park Walk', date:'Apr 17', time:'4:30 PM', duration:'32 min', distance:1.5, calories:142, steps:3190, pace:'21:20 /mi', avgHR:102, maxHR:118, elevation:15, route:'Central Park Loop', groupId:null, kudos:4, comments:[] },
]

export const GROUPS = [
  { id:'g1', name:'Swimming Class Drop-off Walk', emoji:'🏊', desc:'Walking our kids to Sunrise Swimming Club together every Sunday morning. Join us!', createdBy:'u1', time:'Sunday 8:00 AM', meet:'8181 Fannin St Playground', dest:'Sunrise Swimming Club', dist:'1.8 miles', members:['u1','u2','u3'], totalCal:847, totalSteps:11420, totalMiles:5.4, board:[{ userId:'u1', cal:187, steps:3820, miles:1.8 },{ userId:'u2', cal:312, steps:4120, miles:1.9 },{ userId:'u3', cal:218, steps:3890, miles:1.7 }] },
  { id:'g2', name:'8181 Fannin St Morning Runners', emoji:'🏃', desc:'Early morning running club. All paces welcome!', createdBy:'u4', time:'Mon/Wed/Fri 6:30 AM', meet:'Oak Street Corner', dest:'Riverside Loop', dist:'3–5 miles', members:['u2','u4'], totalCal:2140, totalSteps:34800, totalMiles:29.2, board:[{ userId:'u4', cal:876, steps:15300, miles:9.2 },{ userId:'u2', cal:312, steps:5240, miles:3.1 }] },
  { id:'g3', name:'Evening Walkers Club', emoji:'🌅', desc:'Relaxed evening walks. Chat, unwind, move.', createdBy:'u3', time:'Tue/Thu 6:00 PM', meet:'Central Park Entrance', dest:'Park Circuit', dist:'2–3 miles', members:['u1','u3'], totalCal:980, totalSteps:20900, totalMiles:14.7, board:[{ userId:'u3', cal:218, steps:4890, miles:2.3 },{ userId:'u1', cal:142, steps:3190, miles:1.5 }] },
]

export const WEEKLY_LB = [
  { rank:1, userId:'u4', miles:22.6, calories:2140, activities:6, change:0 },
  { rank:2, userId:'u2', miles:14.8, calories:1380, activities:5, change:1 },
  { rank:3, userId:'u1', miles:11.2, calories:1020, activities:8, change:2 },
  { rank:4, userId:'u3', miles:9.4,  calories:890,  activities:7, change:-1 },
]

export const MONTHLY_LB = [
  { rank:1, userId:'u4', miles:89.4, calories:8420, activities:24, change:0 },
  { rank:2, userId:'u2', miles:61.2, calories:5810, activities:20, change:0 },
  { rank:3, userId:'u1', miles:44.7, calories:4120, activities:32, change:1 },
  { rank:4, userId:'u3', miles:38.9, calories:3680, activities:28, change:-1 },
]

export const CHALLENGES = [
  { id:'c1', title:'April Step Challenge', emoji:'👟', goal:'50,000 steps this week', ends:'Apr 27', participants:12, mine:28400, target:50000, unit:'steps', board:[{ userId:'u4', val:42100 },{ userId:'u2', val:31200 },{ userId:'u1', val:28400 },{ userId:'u3', val:24800 }] },
  { id:'c2', title:'Spring 5K Series', emoji:'🌸', goal:'Complete 4 runs this month', ends:'Apr 30', participants:8, mine:2, target:4, unit:'runs', board:[{ userId:'u4', val:4 },{ userId:'u2', val:3 },{ userId:'u1', val:2 },{ userId:'u3', val:1 }] },
]

export const HR_DATA = {
  a1:[{m:0,b:82},{m:6,b:104},{m:12,b:108},{m:18,b:115},{m:24,b:120},{m:30,b:124},{m:36,b:118},{m:38,b:96}],
  a2:[{m:0,b:88},{m:4,b:138},{m:8,b:158},{m:12,b:165},{m:18,b:172},{m:22,b:176},{m:24,b:158}],
  a4:[{m:0,b:72},{m:10,b:154},{m:20,b:168},{m:30,b:174},{m:40,b:180},{m:50,b:184},{m:60,b:176},{m:68,b:142}],
}

export const DAILY = {
  u1:[{d:'Mon',s:4200,c:187},{d:'Tue',s:3100,c:142},{d:'Wed',s:5800,c:256},{d:'Thu',s:2900,c:128},{d:'Fri',s:4100,c:180},{d:'Sat',s:6200,c:274},{d:'Sun',s:3820,c:187}],
  u2:[{d:'Mon',s:5800,c:312},{d:'Tue',s:3200,c:178},{d:'Wed',s:8400,c:456},{d:'Thu',s:4100,c:224},{d:'Fri',s:9200,c:498},{d:'Sat',s:3800,c:206},{d:'Sun',s:4120,c:224}],
  u3:[{d:'Mon',s:3400,c:148},{d:'Tue',s:4800,c:212},{d:'Wed',s:3100,c:136},{d:'Thu',s:5200,c:228},{d:'Fri',s:2900,c:124},{d:'Sat',s:4890,c:218},{d:'Sun',s:3600,c:156}],
  u4:[{d:'Mon',s:8200,c:456},{d:'Tue',s:5100,c:284},{d:'Wed',s:12400,c:692},{d:'Thu',s:6200,c:342},{d:'Fri',s:15300,c:876},{d:'Sat',s:4800,c:268},{d:'Sun',s:7600,c:422}],
}

// Route coordinates near 8181 Fannin St, Houston TX
export const ROUTE_COORDS = {
  g1: [ [29.6919,-95.3961],[29.6935,-95.3972],[29.6960,-95.3985],[29.6988,-95.3998],[29.7010,-95.4008],[29.7038,-95.4015] ],
  a1: [ [29.6919,-95.3961],[29.6935,-95.3972],[29.6960,-95.3985],[29.6988,-95.3998],[29.7010,-95.4008],[29.7038,-95.4015] ],
  a2: [ [29.6919,-95.3961],[29.6930,-95.3940],[29.6950,-95.3920],[29.6970,-95.3910],[29.6940,-95.3900],[29.6919,-95.3961] ],
  a4: [ [29.6919,-95.3961],[29.6900,-95.3980],[29.6870,-95.4010],[29.6840,-95.4040],[29.6810,-95.4020],[29.6790,-95.3980],[29.6820,-95.3940],[29.6860,-95.3900],[29.6900,-95.3880],[29.6919,-95.3961] ],
}

export const getUserById = id => USERS.find(u => u.id === id)
export const getActivityById = id => ACTIVITIES.find(a => a.id === id)
export const getGroupById = id => GROUPS.find(g => g.id === id)
