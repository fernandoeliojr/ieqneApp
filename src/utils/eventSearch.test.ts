import { describe, expect, it } from 'vitest';
import { filterEvents } from './eventSearch';

describe('filterEvents', () => {
  const events = [
    {
      id: 'culto',
      title: 'Culto de Celebração',
      date: '2026-12-06',
      time: '09:00',
      location: 'Templo Principal',
    },
    {
      id: 'jovens',
      title: 'Reunião de Jovens',
      date: '2026-12-05',
      time: '20:00',
      location: 'Salão de eventos',
    },
  ];

  it('matches title, location, and displayed date without considering letter case', () => {
    expect(filterEvents(events, 'culto')).toEqual([events[0]]);
    expect(filterEvents(events, 'SALÃO')).toEqual([events[1]]);
    expect(filterEvents(events, '06/12/2026')).toEqual([events[0]]);
  });

  it('returns all events for an empty query and no events for an unknown query', () => {
    expect(filterEvents(events, '  ')).toEqual(events);
    expect(filterEvents(events, 'XYZ123')).toEqual([]);
  });
});
