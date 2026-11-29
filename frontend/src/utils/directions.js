// "Get directions" link: Google Maps shows the route from the visitor's own position to the point.
// On a phone it opens the Google Maps app. Kept outside components/map so pages can use it without
// loading the map library.
export function directionsUrl(lat, lng) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`
}
