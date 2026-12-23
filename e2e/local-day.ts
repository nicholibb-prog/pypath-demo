/** Local calendar day. `toISOString().slice(0, 10)` is UTC and desyncs streak seeds near midnight outside UTC. */
export function localCalendarDay(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
