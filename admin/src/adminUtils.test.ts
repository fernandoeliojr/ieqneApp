import { describe, expect, it } from 'vitest';
import {
  filterAndSortEvents,
  filterPhotosByEvent,
  getDashboardStats,
  getEventStatus,
  type AdminEvent,
  type AdminPhoto,
  type AttendanceRecord,
} from './adminUtils';

const now = new Date('2026-12-03T12:00:00');

const events: AdminEvent[] = [
  {
    id: 'event-2',
    title: 'Culto de Celebração',
    date: '2026-12-06',
    time: '09:00',
    location: 'Templo Principal',
    description: 'Culto de louvor',
    image_url: '',
    group: 'Todos',
  },
  {
    id: 'event-1',
    title: 'Reunião de Jovens',
    date: '2026-11-30',
    time: '20:00',
    location: 'Salão',
    description: 'Encontro da juventude',
    image_url: '',
    group: 'Jovens',
  },
];

describe('getEventStatus', () => {
  it('classifies events using date and time instead of date alone', () => {
    expect(getEventStatus({ ...events[0], date: '2026-12-03', time: '11:59' }, now)).toBe('past');
    expect(getEventStatus({ ...events[0], date: '2026-12-03', time: '12:01' }, now)).toBe('future');
  });
});

describe('filterAndSortEvents', () => {
  it('filters by status and sorts future events first by date', () => {
    const result = filterAndSortEvents(events, { status: 'future' }, now);
    expect(result.map(event => event.id)).toEqual(['event-2']);
  });

  it('searches title, location, and group case-insensitively', () => {
    expect(filterAndSortEvents(events, { query: 'jovens' }, now).map(event => event.id)).toEqual([
      'event-1',
    ]);
  });
});

describe('getDashboardStats', () => {
  it('summarizes current-month events, attendees, and upcoming events', () => {
    const attendance: AttendanceRecord[] = [
      { event_id: 'event-2', attending: true },
      { event_id: 'event-2', attending: true },
      { event_id: 'event-1', attending: false },
    ];

    expect(getDashboardStats(events, attendance, now)).toEqual({
      eventsThisMonth: 1,
      totalAttendees: 2,
      upcomingEvents: 1,
    });
  });
});

describe('filterPhotosByEvent', () => {
  it('filters photos by event id or returns all when all/empty', () => {
    const photos: AdminPhoto[] = [
      { id: 'p1', event_id: 'event-1', image_url: 'url1', caption: 'Cap 1' },
      { id: 'p2', event_id: 'event-2', image_url: 'url2', caption: 'Cap 2' },
    ];

    expect(filterPhotosByEvent(photos, 'event-1')).toHaveLength(1);
    expect(filterPhotosByEvent(photos, 'all')).toHaveLength(2);
    expect(filterPhotosByEvent(photos)).toHaveLength(2);
  });
});
