const KAABA_LAT = (21.4225 * Math.PI) / 180
const KAABA_LNG = (39.8262 * Math.PI) / 180

export function calculateQiblaBearing(latDeg, lngDeg) {
  const lat = (latDeg * Math.PI) / 180
  const lng = (lngDeg * Math.PI) / 180
  const dLng = KAABA_LNG - lng

  const y = Math.sin(dLng)
  const x =
    Math.cos(lat) * Math.tan(KAABA_LAT) - Math.sin(lat) * Math.cos(dLng)
  const bearingRad = Math.atan2(y, x)
  const bearingDeg = ((bearingRad * 180) / Math.PI + 360) % 360
  return Math.round(bearingDeg)
}
