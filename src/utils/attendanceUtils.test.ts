import { describe, expect, it } from 'vitest';
import {
  buildAttendanceSummaries,
  toggleAttendanceState,
  type AttendanceRow,
} from './attendanceUtils';

describe('toggleAttendanceState', () => {
  it('marks a user as attending and increments the count', () => {
    expect(toggleAttendanceState({ count: 2, userAttending: false })).toEqual({
      count: 3,
      userAttending: true,
    });
  });

  it('removes a user attendance and never makes the count negative', () => {
    expect(toggleAttendanceState({ count: 1, userAttending: true })).toEqual({
      count: 0,
      userAttending: false,
    });
    expect(toggleAttendanceState({ count: 0, userAttending: true })).toEqual({
      count: 0,
      userAttending: false,
    });
  });
});

describe('buildAttendanceSummaries', () => {
  it('counts attending rows and identifies the current user per event', () => {
    const rows: AttendanceRow[] = [
      { event_id: 'event-1', user_id: 'user-1', attending: true },
      { event_id: 'event-1', user_id: 'user-2', attending: true },
      { event_id: 'event-1', user_id: 'user-3', attending: false },
      { event_id: 'event-2', user_id: 'user-1', attending: false },
    ];

    expect(buildAttendanceSummaries(rows, 'user-1')).toEqual({
      'event-1': { count: 2, userAttending: true },
      'event-2': { count: 0, userAttending: false },
    });
  });

  it('ignores malformed or incomplete attendance rows', () => {
    const rows = [
      { event_id: 'event-1', user_id: 'user-1', attending: true },
      { event_id: '', user_id: 'user-2', attending: true },
      { event_id: 'event-2', user_id: 'user-3', attending: undefined },
    ] as AttendanceRow[];

    expect(buildAttendanceSummaries(rows, 'user-1')).toEqual({
      'event-1': { count: 1, userAttending: true },
    });
  });
});
