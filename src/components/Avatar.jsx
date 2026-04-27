import React from 'react'
export default function Avatar({ initials, color, size = 40 }) {
  return (
    <div style={{ width: size, height: size, backgroundColor: color, borderRadius: '50%', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
      <span style={{ color:'#fff', fontWeight:700, fontSize: size * 0.38 }}>{initials}</span>
    </div>
  )
}
