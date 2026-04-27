import React, { useEffect, useRef } from 'react'
import 'leaflet/dist/leaflet.css'

/**
 * LiveMapView — real-time GPS tracking map.
 * Props:
 *   trail      : [[lat,lng], ...]  — full GPS trail so far
 *   currentPos : [lat, lng]        — latest position (for centering)
 *   height     : number            — px height of container
 */
export default function LiveMapView({ trail = [], currentPos = null, height = 200 }) {
  const mapRef    = useRef(null)
  const instanceRef  = useRef(null)
  const polyRef   = useRef(null)
  const markerRef = useRef(null)
  const pulseDotRef = useRef(null)

  // ── Initialize map once ──────────────────────────────────────────
  useEffect(() => {
    if (instanceRef.current) return

    import('leaflet').then(L => {
      const Lx = L.default

      const center = currentPos || [29.6919, -95.3961] // fallback: 8181 Fannin St
      const map = Lx.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false,
        dragging: true,
        scrollWheelZoom: false,
        doubleClickZoom: false,
      }).setView(center, 17)

      Lx.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map)

      // Trail polyline
      polyRef.current = Lx.polyline(trail.length ? trail : [], {
        color: '#0EA5E9',
        weight: 5,
        opacity: 0.85,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map)

      // Pulsing current-position dot
      const pulseIcon = Lx.divIcon({
        html: `
          <div style="position:relative;width:20px;height:20px;">
            <div style="position:absolute;inset:0;border-radius:50%;background:#0EA5E9;opacity:0.3;animation:gps-ping 1.4s ease-out infinite;"></div>
            <div style="position:absolute;inset:4px;border-radius:50%;background:#0EA5E9;border:2px solid white;box-shadow:0 0 6px rgba(14,165,233,0.6);"></div>
          </div>`,
        className: '',
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      })

      if (currentPos) {
        markerRef.current = Lx.marker(currentPos, { icon: pulseIcon }).addTo(map)
      }

      instanceRef.current = { map, Lx, pulseIcon }
    })

    return () => {
      if (instanceRef.current) {
        instanceRef.current.map.remove()
        instanceRef.current = null
      }
    }
  }, [])

  // ── Update trail + marker when GPS changes ───────────────────────
  useEffect(() => {
    if (!instanceRef.current || !currentPos) return
    const { map, Lx, pulseIcon } = instanceRef.current

    // Extend polyline
    if (polyRef.current && trail.length > 0) {
      polyRef.current.setLatLngs(trail)
    }

    // Move / create marker
    if (markerRef.current) {
      markerRef.current.setLatLng(currentPos)
    } else {
      markerRef.current = Lx.marker(currentPos, { icon: pulseIcon }).addTo(map)
    }

    // Pan to current position smoothly
    map.panTo(currentPos, { animate: true, duration: 0.8 })
  }, [currentPos, trail])

  return (
    <>
      <style>{`
        @keyframes gps-ping {
          0%   { transform: scale(1);   opacity: 0.4; }
          70%  { transform: scale(2.5); opacity: 0;   }
          100% { transform: scale(1);   opacity: 0;   }
        }
      `}</style>
      <div
        ref={mapRef}
        className="w-full rounded-2xl overflow-hidden border border-white/10"
        style={{ height }}
      />
    </>
  )
}
