export type SpecialtyId = 'dental' | 'derma' | 'pediatrics' | 'ortho' | 'internal';

export interface Specialty {
  id: SpecialtyId;
  name: string;
  nameEn: string;
  icon: string;
  summary: string;
}

export interface Branch {
  id: string;
  name: string;
  city: string;
  address: string;
  phone: string;
}

export interface Doctor {
  id: string;
  name: string;
  title: string;
  specialtyId: SpecialtyId;
  branchIds: string[];
  experienceYears: number;
  fee: number;
  rating: number;
  reviews: number;
  bio: string;
  languages: string[];
  /** 0 = Sunday … 6 = Saturday */
  workingDays: number[];
  /** 24h clock, "HH:mm" */
  shift: { start: string; end: string };
  slotMinutes: number;
}

export type AppointmentStatus = 'confirmed' | 'cancelled' | 'completed' | 'no-show';

export interface Appointment {
  id: string;
  code: string;
  doctorId: string;
  branchId: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string;
  patientName: string;
  patientPhone: string;
  notes: string;
  fee: number;
  status: AppointmentStatus;
  createdAt: string;
}

export interface BookingInput {
  doctorId: string;
  branchId: string;
  date: string;
  time: string;
  patientName: string;
  patientPhone: string;
  notes: string;
  fee: number;
}
