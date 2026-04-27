import React, { useEffect, useRef } from 'react'
import 'leaflet/dist/leaflet.css'

// Fix Leaflet default marker icons with CDN URLs
const fixLeafletIcons = () => {
  // We do this inline to avoid importing L at module level (SSR issues)
}

export default function MapView({ coords, height = 180, startLabel = 'Start', endLabel = 'End' }) {
  const mapRef = useRef(null)
  const mapInstance = useRef(null)

  useEffect(() => {
    if (!coords || coords.length < 2) return
    if (mapInstance.current) return // already initialized

    // Dynamic import to avoid SSR issues
    import('leaflet').then(L => {
      // Fix default icon issue with Vite
      delete L.default.Icon.Default.prototype._getIconUrl
      L.default.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      })

      const center = [
        (coords[0][0] + coords[coords.length - 1][0]) / 2,
        (coords[0][1] + coords[coords.length - 1][1]) / 2,
      ]

      const map = L.default.map(mapRef.current, {
        zoomControl: false,
        attributionControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        boxZoom: false,
        keyboard: false,
      }).setView(center, 14)

      L.default.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map)

      // Draw route polyline
      const polyline = L.default.polyline(coords, {
        color: '#0EA5E9',
        weight: 4,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map)

      // Start marker (green)
      const startIcon = L.default.divIcon({
        html: `<div style="width:12px;height:12px;border-radius:50%;background:#10B981;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)"></div>`,
        className: '',
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      })
      // End marker (red)
      const endIcon = L.default.divIcon({
        html: `<div style="width:12px;height:12px;border-radius:50%;background:#EF4444;border:2px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)"></div>`,
        className: '',
        iconSize: [12, 12],
        iconAnchor: [6, 6],
      })

      L.default.marker(coords[0], { icon: startIcon }).addTo(map)
      L.default.marker(coords[coords.length - 1], { icon: endIcon }).addTo(map)

      map.fitBounds(polyline.getBounds(), { padding: [20, 20] })

      mapInstance.current = map
    })

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove()
        mapInstance.current = null
      }
    }
  }, [coords])

  if (!coords || coords.length < 2) {
    return (
      <div className="rounded-xl bg-sky-50 flex flex-col items-center justify-center" style={{ height }}>
        <div className="text-sky-300 text-3xl mb-2">🗺️</div>
        <p className="text-sky-500 font-bold text-sm">Route Map</p>
        <p className="text-sky-300 text-xs">No route data</p>
      </div>
    )
  }

  return (
    <div
      ref={mapRef}
      className="rounded-xl overflow-hidden border border-slate-100"
      style={{ height }}
    />
  )
}
