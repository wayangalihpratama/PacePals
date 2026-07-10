/**
 * Formats a duration in seconds to MM:SS string representation.
 */
export function formatDuration(sec: number): string {
  const mins = Math.floor(sec / 60);
  const secs = sec % 60;
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Converts distance in meters to a formatted kilometer string (2 decimal places).
 */
export function formatDistance(meters: number): string {
  return (meters / 1000).toFixed(2);
}

/**
 * Formats a pace in seconds per kilometer to M:SS string representation.
 */
export function formatPace(secPerKm: number): string {
  if (isNaN(secPerKm) || secPerKm === Infinity || secPerKm === 0) return "0:00";
  const mins = Math.floor(secPerKm / 60);
  const secs = secPerKm % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
