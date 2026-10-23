/**
 * Converts a wall-clock date/time in an IANA time zone to an absolute ISO instant.
 * `new Date("2027-02-14T09:00[Asia/Kolkata]")` is Invalid Date, so countdowns need this.
 */

function offsetMs(utcMs: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(utcMs));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asIfUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  return asIfUtc - Math.floor(utcMs / 1000) * 1000;
}

/**
 * @param date `YYYY-MM-DD`
 * @param time `HH:mm`
 * @param timeZone IANA zone name; when missing or invalid the value is treated as UTC.
 */
export function zonedDateTimeToIso(
  date: string,
  time: string,
  timeZone?: string,
): string {
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const wallAsUtc = Date.UTC(y, m - 1, d, hh, mm);
  if (!timeZone) return new Date(wallAsUtc).toISOString();
  try {
    return new Date(wallAsUtc - offsetMs(wallAsUtc, timeZone)).toISOString();
  } catch {
    return new Date(wallAsUtc).toISOString();
  }
}
