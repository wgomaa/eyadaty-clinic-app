import { createContext, useContext } from 'react';
import type { Appointment, AppointmentStatus, BookingInput } from '../types';

export interface BookingContextValue {
  appointments: Appointment[];
  add: (input: BookingInput) => Appointment;
  cancel: (id: string) => void;
  setStatus: (id: string, status: AppointmentStatus) => void;
}

export const BookingContext = createContext<BookingContextValue | null>(null);

export function useBooking(): BookingContextValue {
  const value = useContext(BookingContext);
  if (!value) throw new Error('useBooking must be used inside the booking provider');
  return value;
}
