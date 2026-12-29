import type { CeremonyRecord } from '../types/wedding';

/**
 * Formats an ISO string with +05:30 offset (e.g. "2027-01-31T16:30:00+05:30")
 * into an iCalendar local timestamp "20270131T163000" for TZID=Asia/Kolkata.
 */
function formatIcsLocalDateTime(iso: string): string {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})/);
  if (!match) {
    return '20270131T163000';
  }
  const [, year, month, day, hour, minute, second] = match;
  return `${year}${month}${day}T${hour}${minute}${second}`;
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildCeremonyIcs(ceremony: CeremonyRecord): string {
  const dtStart = formatIcsLocalDateTime(ceremony.isoStart);
  const nowStamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');

  const location =
    ceremony.venue.confirmed && ceremony.venue.name
      ? `${ceremony.venue.name}, ${ceremony.venue.address ?? ''}`
      : 'Venue to be confirmed';

  const summary = `Sambit & Suprabha — ${ceremony.title} (${ceremony.odiaTitle})`;
  const description = `${ceremony.description}\n\nDate: ${ceremony.dateDisplay}\nTime: ${ceremony.timeDisplay} IST`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Invitoq.com//Sambit & Suprabha Signature Wedding//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    'TZID:Asia/Kolkata',
    'BEGIN:STANDARD',
    'DTSTART:19700101T000000',
    'TZOFFSETFROM:+0530',
    'TZOFFSETTO:+0530',
    'TZNAME:IST',
    'END:STANDARD',
    'END:VTIMEZONE',
    'BEGIN:VEVENT',
    `UID:${ceremony.id}-sambit-suprabha-2027@invitoq.com`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;TZID=Asia/Kolkata:${dtStart}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

export function downloadCeremonyIcs(ceremony: CeremonyRecord): void {
  const icsContent = buildCeremonyIcs(ceremony);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `sambit-suprabha-${ceremony.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
