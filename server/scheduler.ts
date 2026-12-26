import type { Banner, Offer, OfferStatus } from '../src/types.ts';

const IST_TIMEZONE = 'Asia/Kolkata';

export interface IstDateParts {
  dateStr: string; // YYYY-MM-DD
  timeStr: string; // HH:mm
  weekday: number; // 0 = Sun ... 6 = Sat
  minutesOfDay: number;
  epochMs: number;
}

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function getIstParts(date: Date = new Date()): IstDateParts {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const pick = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const year = pick('year');
  const month = pick('month');
  const day = pick('day');
  let hour = pick('hour');
  if (hour === '24') hour = '00';
  const minute = pick('minute');
  const weekday = WEEKDAY_MAP[pick('weekday')] ?? 0;

  return {
    dateStr: `${year}-${month}-${day}`,
    timeStr: `${hour}:${minute}`,
    weekday,
    minutesOfDay: Number(hour) * 60 + Number(minute),
    epochMs: date.getTime(),
  };
}

/**
 * Parse a datetime string (either full ISO with offset or local YYYY-MM-DDTHH:mm assumed in IST +05:30).
 */
export function parseIstDateTime(input: string): number {
  const trimmed = (input || '').trim();
  if (!trimmed) return NaN;
  if (/[zZ]|[+-]\d{2}:\d{2}$/.test(trimmed)) {
    return Date.parse(trimmed);
  }
  const normalized = trimmed.length === 16 ? `${trimmed}:00+05:30` : `${trimmed}+05:30`;
  return Date.parse(normalized);
}

function parseMinutes(hhmm?: string): number | null {
  if (!hhmm || !/^\d{2}:\d{2}$/.test(hhmm)) return null;
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function evaluateOfferStatus(
  item: Pick<Offer, 'status' | 'startAt' | 'endAt' | 'recurrence'>,
  now: Date = new Date()
): OfferStatus {
  if (item.status === 'draft') return 'draft';
  if (item.status === 'paused') return 'paused';

  const startMs = parseIstDateTime(item.startAt);
  const endMs = parseIstDateTime(item.endAt);
  const nowMs = now.getTime();
  const ist = getIstParts(now);

  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return 'scheduled';
  }

  if (nowMs < startMs) return 'scheduled';
  if (nowMs > endMs) return 'expired';

  if (item.recurrence?.enabled) {
    if (item.recurrence.untilDate && ist.dateStr > item.recurrence.untilDate) {
      return 'expired';
    }
    const weekdays = Array.isArray(item.recurrence.weekdays) ? item.recurrence.weekdays : [];
    if (weekdays.length === 0) return 'scheduled';

    if (!weekdays.includes(ist.weekday)) {
      return 'scheduled';
    }

    const startMin = parseMinutes(item.recurrence.windowStartTime) ?? 0;
    const endMin = parseMinutes(item.recurrence.windowEndTime) ?? 23 * 60 + 59;
    if (ist.minutesOfDay < startMin || ist.minutesOfDay > endMin) {
      return 'scheduled';
    }
  }

  return 'active';
}

export function evaluateBannerStatus(
  banner: Pick<Banner, 'status' | 'startAt' | 'endAt'>,
  now: Date = new Date()
): OfferStatus {
  if (banner.status === 'draft') return 'draft';
  if (banner.status === 'paused') return 'paused';
  const startMs = parseIstDateTime(banner.startAt);
  const endMs = parseIstDateTime(banner.endAt);
  const nowMs = now.getTime();
  if (Number.isNaN(startMs) || Number.isNaN(endMs)) return 'scheduled';
  if (nowMs < startMs) return 'scheduled';
  if (nowMs > endMs) return 'expired';
  return 'active';
}

export function formatIstTimestamp(date: Date = new Date()): string {
  const ist = getIstParts(date);
  return `${ist.dateStr} ${ist.timeStr} IST`;
}
