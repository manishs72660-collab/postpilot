import assert from 'node:assert/strict';
import test from 'node:test';
import { calendarDateKey, getMonthCalendarDates, getPostCalendarDate } from './calendarUtils.js';

const months = [
  { year: 2026, month: 11, firstWeekday: 1, days: 31, cells: 35, name: 'December 2026' },
  { year: 2027, month: 0, firstWeekday: 4, days: 31, cells: 35, name: 'January 2027' },
  { year: 2027, month: 1, firstWeekday: 0, days: 28, cells: 28, name: 'February 2027' },
  { year: 2028, month: 1, firstWeekday: 1, days: 29, cells: 35, name: 'February 2028' },
  { year: 2027, month: 7, firstWeekday: 6, days: 31, cells: 42, name: 'August 2027 (Sunday start)' },
];

for (const month of months) {
  test(`${month.name} aligns weekdays and month boundaries`, () => {
    const cells = getMonthCalendarDates(month.year, month.month);
    const dates = cells.filter(Boolean);

    assert.equal(cells.length, month.cells);
    assert.equal(cells.indexOf(dates[0]), month.firstWeekday);
    assert.equal(dates.length, month.days);
    assert.equal(calendarDateKey(dates[0]), calendarDateKey(new Date(month.year, month.month, 1)));
    assert.equal(calendarDateKey(dates.at(-1)), calendarDateKey(new Date(month.year, month.month, month.days)));
    assert.ok(cells.slice(0, month.firstWeekday).every((date) => date === null));
    assert.ok(cells.slice(month.firstWeekday + month.days).every((date) => date === null));
  });
}

test('post calendar date prefers scheduled date and keeps date-only values local', () => {
  const timestamp = '2026-12-01T00:30:00.000Z';
  assert.equal(
    calendarDateKey(getPostCalendarDate({ scheduledAt: '2026-12-01', updatedAt: '2027-01-01' })),
    '2026-12-01',
  );
  assert.equal(calendarDateKey(getPostCalendarDate({ createdAt: '2027-01-01' })), '2027-01-01');
  assert.equal(calendarDateKey(getPostCalendarDate({ scheduledAt: timestamp })), calendarDateKey(new Date(timestamp)));
});
