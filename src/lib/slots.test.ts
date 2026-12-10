import { describe, expect, it } from 'vitest';
import type { Doctor } from '../types';
import { buildSlots, firstOpenDay, isWorkingDay, upcomingWorkingDays } from './slots';

const doctor: Doctor = {
  id: 'd-test',
  name: 'د. تجريبي',
  title: 'أخصائي',
  specialtyId: 'dental',
  branchIds: ['qena'],
  experienceYears: 3,
  fee: 200,
  rating: 4,
  reviews: 1,
  bio: '',
  languages: ['العربية'],
  workingDays: [0, 1, 2],
  shift: { start: '16:00', end: '18:00' },
  slotMinutes: 30,
};

// 2026-12-13 is a Sunday (day 0), 2026-12-14 Monday, 2026-12-18 Friday.
describe('isWorkingDay', () => {
  it('follows the doctor schedule', () => {
    expect(isWorkingDay(doctor, new Date(2026, 11, 13))).toBe(true);
    expect(isWorkingDay(doctor, new Date(2026, 11, 18))).toBe(false);
  });
});

describe('buildSlots', () => {
  it('walks the shift in slot steps', () => {
    expect(buildSlots(doctor, '2026-12-13')).toEqual(['16:00', '16:30', '17:00', '17:30']);
  });

  it('skips taken times', () => {
    expect(buildSlots(doctor, '2026-12-13', ['16:30', '17:30'])).toEqual(['16:00', '17:00']);
  });

  it('returns nothing on a day off', () => {
    expect(buildSlots(doctor, '2026-12-18')).toEqual([]);
  });

  it('never books past the end of the shift', () => {
    const tight: Doctor = { ...doctor, shift: { start: '16:00', end: '16:40' }, slotMinutes: 30 };
    expect(buildSlots(tight, '2026-12-13')).toEqual(['16:00']);
  });
});

describe('upcomingWorkingDays', () => {
  it('returns only working days inside the horizon', () => {
    const days = upcomingWorkingDays(doctor, new Date(2026, 11, 13), 7);
    expect(days).toEqual(['2026-12-13', '2026-12-14', '2026-12-15']);
  });
});

describe('firstOpenDay', () => {
  it('skips days that are fully booked', () => {
    const full = ['16:00', '16:30', '17:00', '17:30'];
    const day = firstOpenDay(doctor, new Date(2026, 11, 13), { '2026-12-13': full });
    expect(day).toBe('2026-12-14');
  });

  it('walks further ahead when several days are full', () => {
    const full = ['16:00', '16:30', '17:00', '17:30'];
    const day = firstOpenDay(doctor, new Date(2026, 11, 13), {
      '2026-12-13': full,
      '2026-12-14': full,
      '2026-12-15': full,
    }, 9);
    expect(day).toBe('2026-12-20');
  });
});
