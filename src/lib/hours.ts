/** Opening hours as listed on the salon's Luzo page: 10:00 AM – 9:00 PM. Weekday-specific hours are NOT confirmed. */
export const OPEN_MIN = 10 * 60;
export const CLOSE_MIN = 21 * 60;

export type SalonStatus = { open: boolean; text: string };

/** Minutes since midnight in India Standard Time for the given instant. */
export function istMinutes(d: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(d);
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}

export function salonStatus(d: Date = new Date()): SalonStatus {
  const t = istMinutes(d);
  if (t >= OPEN_MIN && t < CLOSE_MIN) return { open: true, text: t >= CLOSE_MIN - 60 ? "Open now, closing at 9 PM" : "Open now, until 9 PM" };
  if (t < OPEN_MIN) return { open: false, text: "Opens today at 10 AM" };
  return { open: false, text: "Closed now, opens at 10 AM" };
}
