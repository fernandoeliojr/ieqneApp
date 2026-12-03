import { describe, expect, it } from 'vitest';
import { getMonthCalendar, getDaysWithEvents } from './calendarUtils';

describe('getMonthCalendar', () => {
  it('returns weeks of days for a given month', () => {
    // December 2026 starts on Tuesday (day 2) and has 31 days
    const calendar = getMonthCalendar(2026, 12);

    expect(calendar).toHaveLength(6); // 6 weeks needed to display December
    expect(calendar[0]).toHaveLength(7); // Each week has 7 days

    // First week: Sun=0, Mon=0, Tue=1(Dec 1), ..., Sat=6(Dec 5)
    expect(calendar[0][0]).toBe(0);
    expect(calendar[0][1]).toBe(0);
    expect(calendar[0][2]).toBe(1);
    expect(calendar[0][6]).toBe(5);

    // Last day of month is on day 31
    expect(calendar[4][4]).toBe(31); // Thursday, Dec 31

    // Days after the month are 0
    expect(calendar[5][0]).toBe(0);
  });

  it('handles single-digit months', () => {
    // January 2026 starts on Thursday (day 4)
    const calendar = getMonthCalendar(2026, 1);

    expect(calendar[0][4]).toBe(1); // Thursday
    expect(calendar[0][5]).toBe(2); // Friday
  });

  it('handles February in a non-leap year', () => {
    // February 2026 has 28 days, starts on Sunday
    const calendar = getMonthCalendar(2026, 2);

    expect(calendar[0][0]).toBe(1); // Sunday
    expect(calendar[3][6]).toBe(28); // Saturday, last day
    expect(calendar[4][0]).toBe(0); // Days after month
  });

  it('handles February in a leap year', () => {
    // February 2024 has 29 days (leap year), starts on Thursday (day 4)
    const calendar = getMonthCalendar(2024, 2);

    expect(calendar[0][4]).toBe(1); // Thursday
    expect(calendar[4][4]).toBe(29); // Thursday, last day
  });
});

describe('getDaysWithEvents', () => {
  const events = [
    { id: '1', title: 'Culto', date: '2026-12-06', location: 'Templo' },
    { id: '2', title: 'Reunião', date: '2026-12-13', location: 'Salão' },
    { id: '3', title: 'Evento', date: '2026-12-06', location: 'Outro' }, // Same day as first
    { id: '4', title: 'Festa', date: '2026-12-25', location: 'Hall' },
  ];

  it('returns set of unique day numbers with events in a month', () => {
    const daysWithEvents = getDaysWithEvents(events, 2026, 12);

    expect(daysWithEvents).toEqual(new Set([6, 13, 25]));
  });

  it('filters events by month and year', () => {
    const daysWithEvents = getDaysWithEvents(events, 2026, 11);

    expect(daysWithEvents).toEqual(new Set());
  });

  it('handles empty event list', () => {
    const daysWithEvents = getDaysWithEvents([], 2026, 12);

    expect(daysWithEvents).toEqual(new Set());
  });

  it('handles events from different months', () => {
    const mixedEvents = [
      { id: '1', title: 'Dec', date: '2026-12-06', location: 'A' },
      { id: '2', title: 'Jan', date: '2027-01-10', location: 'B' },
      { id: '3', title: 'Nov', date: '2026-11-25', location: 'C' },
    ];

    const decDays = getDaysWithEvents(mixedEvents, 2026, 12);
    expect(decDays).toEqual(new Set([6]));

    const janDays = getDaysWithEvents(mixedEvents, 2027, 1);
    expect(janDays).toEqual(new Set([10]));
  });
});
