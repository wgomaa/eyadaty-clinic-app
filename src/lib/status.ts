import type { AppointmentStatus } from '../types';

export const statusLabels: Record<AppointmentStatus, string> = {
  confirmed: 'مؤكد',
  cancelled: 'ملغي',
  completed: 'تم',
  'no-show': 'لم يحضر',
};
