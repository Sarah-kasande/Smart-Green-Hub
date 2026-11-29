// Leaflet maps with OpenStreetMap tiles.
// Markers are drawn as circles (CircleMarker), so no marker image files are needed.
// Tapping a marker opens its details with a "Get directions" link (Google Maps, opens the route from where you are).
import { useEffect } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { useI18n } from '../../i18n/I18nProvider'

// Centre of Kigali
const KIGALI = [-1.9441, 30.0619]

// Route from the visitor's own position to a point. On a phone this opens the Google Maps app.
export function directionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`
}

// Shows every marker: with several points the map zooms out until all of them are visible.
function FitToPoints({ points }) {
  const map = useMap()
  const key = points.map((p) => `${p.lat},${p.lng}`).join('|')
  useEffect(() => {
    if (points.length > 1) map.fitBounds(points.map((p) => [p.lat, p.lng]), { padding: [40, 40], maxZoom: 15 })
    else if (points.length === 1) map.setView([points[0].lat, points[0].lng], 15)
    // key covers the points; map is stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return null
}

// Leaflet measures its box once. When the page layout is still settling (cards, fonts, lazy loading)
// that size can be wrong and only part of the map gets tiles. Measuring again fixes it.
function FixSize() {
  const map = useMap()
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 250)
    return () => clearTimeout(timer)
  }, [map])
  return null
}

function Tiles() {
  return (
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
  )
}

// points: [{ id, lat, lng, title, lines: [], action? }]
export function PointsMap({ points, height = 360, label }) {
  const { t } = useI18n()
  const located = points
    .filter((p) => p.lat !== null && p.lng !== null && p.lat !== undefined && p.lng !== undefined)
    .map((p) => ({ ...p, lat: Number(p.lat), lng: Number(p.lng) }))
  const center = located.length ? [located[0].lat, located[0].lng] : KIGALI
  return (
    <div>
      <div role="region" aria-label={label} style={{ height }} className="overflow-hidden rounded-2xl border border-line">
        <MapContainer center={center} zoom={12} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
          <Tiles />
          <FixSize />
          <FitToPoints points={located} />
          {located.map((p) => (
            <CircleMarker key={p.id} center={[p.lat, p.lng]} radius={11} pathOptions={{ color: '#ffffff', weight: 2, fillColor: '#2E7D32', fillOpacity: 0.95 }}>
              <Popup>
                <strong>{p.title}</strong>
                {p.lines?.filter(Boolean).map((line) => (
                  <div key={line}>{line}</div>
                ))}
                <a href={directionsUrl(p.lat, p.lng)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-semibold text-teal-text underline">
                  {t('map.directions')}
                </a>
                {p.action}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
      {located.length > 0 && <p className="mt-2 text-sm text-ink-soft">{t('map.hint')}</p>}
    </div>
  )
}

function ClickToPick({ onPick }) {
  useMapEvents({
    click(e) {
      onPick({ lat: Number(e.latlng.lat.toFixed(6)), lng: Number(e.latlng.lng.toFixed(6)) })
    },
  })
  return null
}

// Tap the map to place the nursery pin (FR03)
export function LocationPicker({ value, onChange, height = 300, label }) {
  const center = value?.lat ? [value.lat, value.lng] : KIGALI
  return (
    <div role="region" aria-label={label} style={{ height }} className="overflow-hidden rounded-2xl border border-line">
      <MapContainer center={center} zoom={value?.lat ? 15 : 12} style={{ height: '100%', width: '100%' }}>
        <Tiles />
        <FixSize />
        <ClickToPick onPick={onChange} />
        {value?.lat && <CircleMarker center={[value.lat, value.lng]} radius={11} pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#2E7D32', fillOpacity: 1 }} />}
      </MapContainer>
    </div>
  )
}
