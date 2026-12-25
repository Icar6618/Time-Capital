import { getSupabase } from './supabaseClient';

export interface CalendarSyncTask {
  id: string;
  dateKey: string; // YYYY-MM-DD
  title: string;
  startTime: string; // HH:MM
  durationMin: number;
  done: boolean;
}

const GCAL_TOKEN_SESSION_KEY = 'tc3_gcal_provider_token';
const GCAL_LAST_SYNC_KEY = 'tc3_gcal_last_sync_iso';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toLocalDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function toLocalTimeHHMM(d: Date): string {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/**
 * Initiates Google OAuth via Supabase requesting calendar.events scope
 * so Time Capital can read & write Google Calendar events directly.
 */
export async function connectGoogleCalendarOAuth(): Promise<{ error?: string }> {
  const sb = getSupabase();
  if (!sb) {
    return { error: 'Supabase ще не підключено (перевір ключі у .env).' };
  }
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: {
      scopes: 'https://www.googleapis.com/auth/calendar.events',
      redirectTo: typeof window !== 'undefined' ? window.location.origin : undefined,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent'
      }
    }
  });
  return error ? { error: error.message } : {};
}

/**
 * Returns the active Google OAuth access token from Supabase session (if available).
 */
export async function getGoogleCalendarAccessToken(): Promise<string | null> {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data } = await sb.auth.getSession();
      const token = data.session?.provider_token;
      if (token) {
        try {
          sessionStorage.setItem(GCAL_TOKEN_SESSION_KEY, token);
        } catch {
          // ignore
        }
        return token;
      }
    } catch {
      // ignore
    }
  }
  try {
    return sessionStorage.getItem(GCAL_TOKEN_SESSION_KEY);
  } catch {
    return null;
  }
}

export function getLastGoogleSyncTime(): string | null {
  try {
    return localStorage.getItem(GCAL_LAST_SYNC_KEY);
  } catch {
    return null;
  }
}

/**
 * Fetches upcoming events from the user's primary Google Calendar (default: -7 to +30 days).
 */
export async function fetchGoogleCalendarEvents(
  daysBack = 7,
  daysAhead = 30
): Promise<{ tasks: CalendarSyncTask[]; error?: string }> {
  const token = await getGoogleCalendarAccessToken();
  if (!token) {
    return {
      tasks: [],
      error: 'Спочатку підключи Google Календар через кнопку «Підключити Google».'
    };
  }

  const now = new Date();
  const timeMin = new Date(now.getTime() - daysBack * 86400_000).toISOString();
  const timeMax = new Date(now.getTime() + daysAhead * 86400_000).toISOString();

  const url =
    `https://www.googleapis.com/calendar/v3/calendars/primary/events` +
    `?timeMin=${encodeURIComponent(timeMin)}` +
    `&timeMax=${encodeURIComponent(timeMax)}` +
    `&singleEvents=true&orderBy=startTime&maxResults=250`;

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (res.status === 401 || res.status === 403) {
      return {
        tasks: [],
        error:
          'Доступ до Google Календаря відхилено або прострочено. Натисни «Підключити Google» ще раз та переконайся, що Google Calendar API увімкнено.'
      };
    }

    if (!res.ok) {
      return { tasks: [], error: `Помилка Google Calendar API (${res.status}).` };
    }

    const json = (await res.json()) as {
      items?: Array<{
        id?: string;
        summary?: string;
        status?: string;
        start?: { dateTime?: string; date?: string };
        end?: { dateTime?: string; date?: string };
      }>;
    };

    const items = json.items || [];
    const tasks: CalendarSyncTask[] = [];

    for (const ev of items) {
      if (ev.status === 'cancelled') continue;
      const title = (ev.summary || '').trim();
      if (!title) continue;

      if (ev.start?.dateTime) {
        const startDt = new Date(ev.start.dateTime);
        const endDt = ev.end?.dateTime ? new Date(ev.end.dateTime) : null;
        if (Number.isNaN(startDt.getTime())) continue;
        const diffMin =
          endDt && !Number.isNaN(endDt.getTime())
            ? Math.round((endDt.getTime() - startDt.getTime()) / 60000)
            : 60;
        tasks.push({
          id: `gcal_${ev.id || `${startDt.getTime()}_${tasks.length}`}`,
          dateKey: toLocalDateKey(startDt),
          title,
          startTime: toLocalTimeHHMM(startDt),
          durationMin: Math.max(15, Math.min(480, diffMin > 0 ? diffMin : 60)),
          done: false
        });
      } else if (ev.start?.date) {
        // All-day event
        tasks.push({
          id: `gcal_${ev.id || `${ev.start.date}_${tasks.length}`}`,
          dateKey: ev.start.date.slice(0, 10),
          title,
          startTime: '09:00',
          durationMin: 60,
          done: false
        });
      }
    }

    try {
      localStorage.setItem(GCAL_LAST_SYNC_KEY, new Date().toISOString());
    } catch {
      // ignore
    }

    return { tasks };
  } catch (err) {
    return {
      tasks: [],
      error: err instanceof Error ? err.message : 'Не вдалося з’єднатись із Google Календарем.'
    };
  }
}

/**
 * Parses an RFC 5545 .ics (iCalendar) file into Time Capital ScheduleTasks.
 */
export function parseIcsEvents(icsText: string): CalendarSyncTask[] {
  // Unfold RFC 5545 folded lines (CRLF/LF followed by space or tab)
  const unfolded = icsText.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/);

  const tasks: CalendarSyncTask[] = [];
  let inEvent = false;
  let summary = '';
  let dtStartRaw = '';
  let dtEndRaw = '';
  let uid = '';

  const parseIcsDate = (raw: string): { dateKey: string; time: string; ms: number | null } | null => {
    const clean = raw.trim();
    // Format: YYYYMMDDTHHMMSSZ or YYYYMMDDTHHMMSS
    const dtMatch = clean.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z)?$/);
    if (dtMatch) {
      const [, y, m, d, hh, mm, ss, z] = dtMatch;
      const dt = z
        ? new Date(Date.UTC(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss)))
        : new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm), Number(ss));
      if (Number.isNaN(dt.getTime())) return null;
      return {
        dateKey: toLocalDateKey(dt),
        time: toLocalTimeHHMM(dt),
        ms: dt.getTime()
      };
    }
    // All-day format: YYYYMMDD
    const dMatch = clean.match(/^(\d{4})(\d{2})(\d{2})$/);
    if (dMatch) {
      const [, y, m, d] = dMatch;
      return {
        dateKey: `${y}-${m}-${d}`,
        time: '09:00',
        ms: null
      };
    }
    return null;
  };

  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      inEvent = true;
      summary = '';
      dtStartRaw = '';
      dtEndRaw = '';
      uid = '';
      continue;
    }
    if (line === 'END:VEVENT') {
      if (inEvent && summary && dtStartRaw) {
        const startParsed = parseIcsDate(dtStartRaw);
        const endParsed = dtEndRaw ? parseIcsDate(dtEndRaw) : null;
        if (startParsed) {
          let durationMin = 60;
          if (startParsed.ms !== null && endParsed?.ms != null) {
            const diff = Math.round((endParsed.ms - startParsed.ms) / 60000);
            if (diff > 0) durationMin = Math.max(15, Math.min(480, diff));
          }
          const cleanTitle = summary
            .replace(/\\,/g, ',')
            .replace(/\\;/g, ';')
            .replace(/\\n/gi, ' ')
            .trim();
          if (cleanTitle) {
            tasks.push({
              id: `ics_${uid || `${startParsed.dateKey}_${startParsed.time}_${tasks.length}`}`,
              dateKey: startParsed.dateKey,
              title: cleanTitle,
              startTime: startParsed.time,
              durationMin,
              done: false
            });
          }
        }
      }
      inEvent = false;
      continue;
    }
    if (!inEvent) continue;

    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const keyPart = line.slice(0, colonIdx).toUpperCase();
    const valuePart = line.slice(colonIdx + 1);

    if (keyPart === 'SUMMARY' || keyPart.startsWith('SUMMARY;')) {
      summary = valuePart;
    } else if (keyPart === 'DTSTART' || keyPart.startsWith('DTSTART;')) {
      dtStartRaw = valuePart;
    } else if (keyPart === 'DTEND' || keyPart.startsWith('DTEND;')) {
      dtEndRaw = valuePart;
    } else if (keyPart === 'UID') {
      uid = valuePart.trim();
    }
  }

  return tasks;
}

/**
 * Generates an RFC 5545 .ics file from Time Capital tasks and triggers a download.
 */
export function downloadTasksAsIcs(tasks: CalendarSyncTask[]): void {
  const escapeIcs = (str: string) =>
    str.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  const formatLocalIcsDt = (dateKey: string, timeHHMM: string, addMin = 0): string => {
    const [y, m, d] = dateKey.split('-').map(Number);
    const [hh, mm] = timeHHMM.split(':').map(Number);
    const dt = new Date(y || 2026, (m || 1) - 1, d || 1, hh || 9, (mm || 0) + addMin, 0);
    return `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}T${pad2(dt.getHours())}${pad2(dt.getMinutes())}00`;
  };

  const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TIME CAPITAL 3.0//Schedule Export//UK',
    'CALSCALE:GREGORIAN'
  ];

  for (const t of tasks) {
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${t.id}@timecapital.app`);
    lines.push(`DTSTAMP:${nowStamp}`);
    lines.push(`DTSTART:${formatLocalIcsDt(t.dateKey, t.startTime, 0)}`);
    lines.push(`DTEND:${formatLocalIcsDt(t.dateKey, t.startTime, t.durationMin || 60)}`);
    lines.push(`SUMMARY:${escapeIcs(t.title)}`);
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `time-capital-schedule-${toLocalDateKey(new Date())}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
