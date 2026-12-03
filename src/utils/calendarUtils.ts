export type CalendarEvent = {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  location: string;
};

/**
 * Returns a 2D array representing a month calendar grid.
 * Each week is an array of 7 days (Sun-Sat).
 * Days outside the month are 0; days in month are 1-31.
 * Always returns 6 weeks to maintain consistent grid size.
 */
export function getMonthCalendar(year: number, month: number): number[][] {
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);

  const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday, 6 = Saturday
  const daysInMonth = lastDay.getDate();

  const weeks: number[][] = [];
  let currentWeek: number[] = Array(startingDayOfWeek).fill(0);

  for (let day = 1; day <= daysInMonth; day++) {
    currentWeek.push(day);

    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  // Fill remaining days in last week with 0
  while (currentWeek.length < 7) {
    currentWeek.push(0);
  }

  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  // Ensure we always have 6 weeks
  while (weeks.length < 6) {
    weeks.push([0, 0, 0, 0, 0, 0, 0]);
  }

  return weeks;
}

/**
 * Returns a Set of day numbers (1-31) that have events in the given month/year.
 */
export function getDaysWithEvents(
  events: CalendarEvent[],
  year: number,
  month: number
): Set<number> {
  const daysWithEvents = new Set<number>();

  for (const event of events) {
    const [eventYear, eventMonth, eventDay] = event.date.split('-').map(Number);

    if (eventYear === year && eventMonth === month) {
      daysWithEvents.add(eventDay);
    }
  }

  return daysWithEvents;
}
