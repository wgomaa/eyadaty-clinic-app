import type { Doctor } from '../types';
import { addDays, toDateKey } from './date';

export function isWorkingDay(doctor: Doctor, date: Date): boolean {
  return doctor.workingDays.includes(date.getDay());
}

/**
 * Every bookable start time for a doctor on one day, minus the times already
 * taken. Times run from the shift start up to (but not past) the shift end.
 */
export function buildSlots(doctor: Doctor, dateKey: string, takenTimes: string[] = []): string[] {
  const [startHour, startMinute] = doctor.shift.start.split(':').map(Number);
  const [endHour, endMinute] = doctor.shift.end.split(':').map(Number);
  if (!isWorkingDay(doctor, parseKey(dateKey))) return [];

  const taken = new Set(takenTimes);
  const slots: string[] = [];
  const end = (endHour ?? 0) * 60 + (endMinute ?? 0);

  for (let cursor = (startHour ?? 0) * 60 + (startMinute ?? 0); cursor + doctor.slotMinutes <= end; cursor += doctor.slotMinutes) {
    const time = `${String(Math.floor(cursor / 60)).padStart(2, '0')}:${String(cursor % 60).padStart(2, '0')}`;
    if (!taken.has(time)) slots.push(time);
  }
  return slots;
}

/** The next `horizonDays` calendar days the doctor actually works. */
export function upcomingWorkingDays(doctor: Doctor, from: Date, horizonDays = 14): string[] {
  const days: string[] = [];
  for (let offset = 0; offset < horizonDays; offset += 1) {
    const date = addDays(from, offset);
    if (isWorkingDay(doctor, date)) days.push(toDateKey(date));
  }
  return days;
}

/** First day (within the horizon) that still has at least one free slot. */
export function firstOpenDay(
  doctor: Doctor,
  from: Date,
  takenByDay: Record<string, string[]>,
  horizonDays = 14,
): string | null {
  for (const day of upcomingWorkingDays(doctor, from, horizonDays)) {
    if (buildSlots(doctor, day, takenByDay[day] ?? []).length > 0) return day;
  }
  return null;
}

function parseKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
}
