import type { Appointment, AppointmentStatus, BookingInput } from '../types';

export const STORAGE_KEY = 'eyadaty.appointments.v1';

export interface BookingState {
  appointments: Appointment[];
}

export type BookingAction =
  | { type: 'add'; appointment: Appointment }
  | { type: 'cancel'; id: string }
  | { type: 'status'; id: string; status: AppointmentStatus };

export function bookingReducer(state: BookingState, action: BookingAction): BookingState {
  switch (action.type) {
    case 'add':
      return { appointments: [action.appointment, ...state.appointments] };
    case 'cancel':
      return {
        appointments: state.appointments.map((item) =>
          item.id === action.id ? { ...item, status: 'cancelled' as AppointmentStatus } : item,
        ),
      };
    case 'status':
      return {
        appointments: state.appointments.map((item) =>
          item.id === action.id ? { ...item, status: action.status } : item,
        ),
      };
    default:
      return state;
  }
}

export function loadAppointments(): Appointment[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isAppointment);
  } catch {
    return [];
  }
}

export function saveAppointments(appointments: Appointment[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
  } catch {
    /* storage full or blocked: the in-memory state still works */
  }
}

/** Egyptian mobile numbers: 010, 011, 012 or 015 followed by 8 digits. */
export function isValidPhone(phone: string): boolean {
  return /^01[0125]\d{8}$/.test(phone.replace(/[\s-]/g, ''));
}

export function isValidName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 3 && /^[\p{L}\s'.-]+$/u.test(trimmed);
}

export function makeBookingCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  let code = '';
  for (const byte of bytes) code += alphabet[byte % alphabet.length];
  return `EY-${code}`;
}

export function createAppointment(input: BookingInput, now = new Date()): Appointment {
  return {
    id: crypto.randomUUID(),
    code: makeBookingCode(),
    doctorId: input.doctorId,
    branchId: input.branchId,
    date: input.date,
    time: input.time,
    patientName: input.patientName.trim(),
    patientPhone: input.patientPhone.replace(/[\s-]/g, ''),
    notes: input.notes.trim(),
    fee: input.fee,
    status: 'confirmed',
    createdAt: now.toISOString(),
  };
}

export function isSlotTaken(
  appointments: Appointment[],
  doctorId: string,
  date: string,
  time: string,
): boolean {
  return appointments.some(
    (item) => item.doctorId === doctorId && item.date === date && item.time === time && item.status === 'confirmed',
  );
}

/** Taken times per day for one doctor, in the shape buildSlots expects. */
export function takenTimesByDay(appointments: Appointment[], doctorId: string): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const item of appointments) {
    if (item.doctorId !== doctorId || item.status !== 'confirmed') continue;
    const list = result[item.date] ?? [];
    list.push(item.time);
    result[item.date] = list;
  }
  return result;
}

export function appointmentsOn(appointments: Appointment[], dateKey: string): Appointment[] {
  return appointments
    .filter((item) => item.date === dateKey)
    .sort((a, b) => a.time.localeCompare(b.time));
}

function isAppointment(value: unknown): value is Appointment {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.code === 'string' &&
    typeof item.doctorId === 'string' &&
    typeof item.date === 'string' &&
    typeof item.time === 'string' &&
    typeof item.patientName === 'string' &&
    typeof item.status === 'string'
  );
}
