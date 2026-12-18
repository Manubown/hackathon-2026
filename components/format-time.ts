function parse(iso: string): Date | null {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "14:37:04" */
export function formatClock(iso: string): string {
  const date = parse(iso);
  if (!date) return iso;
  return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

/** "14:37" today, "17 Dec, 07:38" on another day. `now` is the station's last sync time. */
export function formatWhen(iso: string, now?: string | null): string {
  const date = parse(iso);
  if (!date) return iso;
  const ref = now ? parse(now) : null;
  const sameDay = ref ? date.toDateString() === ref.toDateString() : false;
  const time = date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (sameDay) return time;
  return `${date.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}, ${time}`;
}

/** "0:12" between two instants, never negative. */
export function formatElapsed(fromIso: string, toIso: string | null): string {
  const from = parse(fromIso);
  const to = toIso ? parse(toIso) : null;
  if (!from || !to) return "";
  const seconds = Math.max(0, Math.round((to.getTime() - from.getTime()) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
