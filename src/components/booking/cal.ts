/** Cal.com's public API, and the dates that come with it. */

const USER = "ankitzm";
const EVENT = "15min";
/** How far ahead to offer, in days. */
const RANGE = 60;

const API = "https://api.cal.com/v2";
export const CAL_URL = `https://cal.com/${USER}/${EVENT}`;

/** Open times by day, "2026-12-31". Days without any may be missing. */
export type Slots = Record<string, { start: string }[]>;

export const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Noon, so no time zone or clock change can move it to another day. */
export const day = (key: string) => new Date(`${key}T12:00:00`);

export const longDay = (key: string) =>
  day(key).toLocaleDateString([], {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

export const time = (start: string) =>
  new Date(start).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });

async function call(path: string, version: string, init?: RequestInit) {
  const res = await fetch(`${API}/${path}`, {
    ...init,
    headers: { ...init?.headers, "cal-api-version": version },
  });
  if (!res.ok) throw new Error(`Cal.com answered ${res.status}`);
  return res;
}

export async function getSlots(signal: AbortSignal): Promise<Slots> {
  const end = new Date();
  end.setDate(end.getDate() + RANGE);
  const query = new URLSearchParams({
    username: USER,
    eventTypeSlug: EVENT,
    start: iso(new Date()),
    end: iso(end),
    timeZone: zone(),
  });
  const res = await call(`slots?${query}`, "2024-09-04", { signal });
  return ((await res.json()) as { data: Slots }).data;
}

export async function book(
  start: string,
  guest: { name: string; email: string; notes: string },
) {
  const { name, email, notes } = guest;
  await call("bookings", "2026-02-25", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      start: new Date(start).toISOString(),
      username: USER,
      eventTypeSlug: EVENT,
      attendee: { name, email, timeZone: zone() },
      ...(notes && { bookingFieldsResponses: { notes } }),
    }),
  });
}
