export type AttendanceRow = {
  event_id: string;
  user_id: string;
  attending?: boolean | null;
};

export type AttendanceSummary = {
  count: number;
  userAttending: boolean;
};

export type AttendanceSummaries = Record<string, AttendanceSummary>;

export function toggleAttendanceState(summary: AttendanceSummary): AttendanceSummary {
  if (summary.userAttending) {
    return {
      count: Math.max(0, summary.count - 1),
      userAttending: false,
    };
  }

  return {
    count: summary.count + 1,
    userAttending: true,
  };
}

export function buildAttendanceSummaries(
  rows: AttendanceRow[],
  currentUserId: string
): AttendanceSummaries {
  const summaries: AttendanceSummaries = {};

  for (const row of rows) {
    if (!row.event_id || !row.user_id || typeof row.attending !== 'boolean') {
      continue;
    }

    const summary = summaries[row.event_id] ?? { count: 0, userAttending: false };

    if (row.attending) {
      summary.count += 1;
    }

    if (row.user_id === currentUserId) {
      summary.userAttending = row.attending;
    }

    summaries[row.event_id] = summary;
  }

  return summaries;
}
