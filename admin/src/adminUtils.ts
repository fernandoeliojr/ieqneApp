export type AdminEvent = {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  image_url: string;
  group: string;
};

export type AttendanceRecord = {
  event_id: string;
  attending: boolean;
};

export type AdminPhoto = {
  id: string;
  event_id: string;
  image_url: string;
  caption: string;
  created_at?: string;
};

export type EventStatus = 'future' | 'past';

export type EventFilters = {
  status?: 'all' | EventStatus;
  query?: string;
};

export type DashboardStats = {
  eventsThisMonth: number;
  totalAttendees: number;
  upcomingEvents: number;
};

export function getEventStatus(event: Pick<AdminEvent, 'date' | 'time'>, now: Date): EventStatus {
  return `${event.date}T${event.time}` < toLocalDateTime(now) ? 'past' : 'future';
}

export function filterAndSortEvents(
  events: AdminEvent[],
  filters: EventFilters = {},
  now: Date
) {
  const query = normalize(filters.query ?? '');
  const status = filters.status ?? 'all';

  return events
    .filter(event => {
      if (status !== 'all' && getEventStatus(event, now) !== status) {
        return false;
      }

      if (!query) return true;

      return normalize(`${event.title} ${event.location} ${event.group}`).includes(query);
    })
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));
}

export function getDashboardStats(
  events: AdminEvent[],
  attendance: AttendanceRecord[],
  now: Date
): DashboardStats {
  const currentMonth = toLocalDateTime(now).slice(0, 7);

  return {
    eventsThisMonth: events.filter(event => event.date.startsWith(currentMonth)).length,
    totalAttendees: attendance.filter(record => record.attending).length,
    upcomingEvents: events.filter(event => getEventStatus(event, now) === 'future').length,
  };
}

function toLocalDateTime(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLocaleLowerCase('pt-BR')
    .trim();
}

export function filterPhotosByEvent(photos: AdminPhoto[], eventId?: string) {
  if (!eventId || eventId === 'all') return photos;
  return photos.filter(p => p.event_id === eventId);
}
