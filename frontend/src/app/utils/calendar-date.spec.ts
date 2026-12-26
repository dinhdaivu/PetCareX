import { calendarDate } from './calendar-date';

describe('appointment dates', () => {
  it('keeps local midnight on the selected calendar day', () => {
    expect(calendarDate(new Date(2026, 2, 1))).toBe('2026-03-01');
    expect(calendarDate(new Date(2024, 1, 29))).toBe('2024-02-29');
  });

  it('preserves the API date without time zone conversion', () => {
    expect(calendarDate('2026-03-31')).toBe('2026-03-31');
    expect(calendarDate('2026-03-31T00:00:00.000Z')).toBe('2026-03-31');
  });
});
