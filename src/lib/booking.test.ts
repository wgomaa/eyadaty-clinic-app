import { describe, expect, it } from 'vitest';
import type { Appointment } from '../types';
import {
  appointmentsOn,
  bookingReducer,
  createAppointment,
  isSlotTaken,
  isValidName,
  isValidPhone,
  makeBookingCode,
  takenTimesByDay,
} from './booking';

const base = {
  doctorId: 'd-mona',
  branchId: 'qena',
  date: '2026-12-12',
  time: '16:30',
  patientName: 'سارة محمد',
  patientPhone: '01012345678',
  notes: '',
  fee: 250,
};

describe('isValidPhone', () => {
  it('accepts Egyptian mobile prefixes', () => {
    expect(isValidPhone('01012345678')).toBe(true);
    expect(isValidPhone('01112345678')).toBe(true);
    expect(isValidPhone('01212345678')).toBe(true);
    expect(isValidPhone('01512345678')).toBe(true);
  });

  it('ignores spaces and dashes', () => {
    expect(isValidPhone('010 1234 5678')).toBe(true);
    expect(isValidPhone('010-1234-5678')).toBe(true);
  });

  it('rejects wrong length or landline numbers', () => {
    expect(isValidPhone('0101234567')).toBe(false);
    expect(isValidPhone('010123456789')).toBe(false);
    expect(isValidPhone('0961234567')).toBe(false);
    expect(isValidPhone('+201012345678')).toBe(false);
  });
});

describe('isValidName', () => {
  it('accepts Arabic and Latin names', () => {
    expect(isValidName('وائل جمعة')).toBe(true);
    expect(isValidName('Wael Gomaa')).toBe(true);
  });

  it('rejects short names, digits and symbols', () => {
    expect(isValidName('وي')).toBe(false);
    expect(isValidName('01234')).toBe(false);
    expect(isValidName('a@b')).toBe(false);
  });
});

describe('makeBookingCode', () => {
  it('formats as EY- plus six characters', () => {
    expect(makeBookingCode()).toMatch(/^EY-[A-Z2-9]{6}$/);
  });

  it('does not repeat itself', () => {
    const codes = new Set(Array.from({ length: 200 }, () => makeBookingCode()));
    expect(codes.size).toBeGreaterThan(190);
  });
});

describe('createAppointment', () => {
  it('normalises the phone and trims the name', () => {
    const appointment = createAppointment({ ...base, patientName: '  سارة محمد ', patientPhone: '010 1234 5678' });
    expect(appointment.patientName).toBe('سارة محمد');
    expect(appointment.patientPhone).toBe('01012345678');
    expect(appointment.status).toBe('confirmed');
    expect(appointment.code).toMatch(/^EY-/);
  });
});

describe('bookingReducer', () => {
  const appointment = createAppointment(base);

  it('adds new appointments to the front', () => {
    const state = bookingReducer({ appointments: [] }, { type: 'add', appointment });
    expect(state.appointments).toHaveLength(1);
    expect(state.appointments[0]?.id).toBe(appointment.id);
  });

  it('cancels by id without touching other rows', () => {
    const other = createAppointment({ ...base, time: '17:00' });
    const state = bookingReducer(
      { appointments: [appointment, other] },
      { type: 'cancel', id: appointment.id },
    );
    expect(state.appointments[0]?.status).toBe('cancelled');
    expect(state.appointments[1]?.status).toBe('confirmed');
  });

  it('sets an explicit status', () => {
    const state = bookingReducer({ appointments: [appointment] }, { type: 'status', id: appointment.id, status: 'completed' });
    expect(state.appointments[0]?.status).toBe('completed');
  });
});

describe('slot occupancy helpers', () => {
  const appointment: Appointment = createAppointment(base);

  it('treats a confirmed booking as taken', () => {
    expect(isSlotTaken([appointment], 'd-mona', '2026-12-12', '16:30')).toBe(true);
    expect(isSlotTaken([appointment], 'd-mona', '2026-12-12', '17:00')).toBe(false);
    expect(isSlotTaken([appointment], 'd-ahmed', '2026-12-12', '16:30')).toBe(false);
  });

  it('frees the slot again once cancelled', () => {
    const cancelled: Appointment = { ...appointment, status: 'cancelled' };
    expect(isSlotTaken([cancelled], 'd-mona', '2026-12-12', '16:30')).toBe(false);
    expect(takenTimesByDay([cancelled], 'd-mona')).toEqual({});
  });

  it('groups taken times by day for one doctor', () => {
    const second = createAppointment({ ...base, time: '17:00' });
    expect(takenTimesByDay([appointment, second], 'd-mona')).toEqual({ '2026-12-12': ['16:30', '17:00'] });
  });

  it('sorts a day by time', () => {
    const late = createAppointment({ ...base, time: '20:00' });
    expect(appointmentsOn([late, appointment], '2026-12-12').map((item) => item.time)).toEqual(['16:30', '20:00']);
  });
});
