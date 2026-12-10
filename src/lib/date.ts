const AR_WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const AR_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

/** Local date -> "YYYY-MM-DD" (never UTC, so the day does not shift). */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function arabicWeekday(date: Date): string {
  return AR_WEEKDAYS[date.getDay()] ?? '';
}

export function weekdayName(index: number): string {
  return AR_WEEKDAYS[index] ?? '';
}

export function formatArabicDate(date: Date): string {
  return `${arabicWeekday(date)} ${date.getDate()} ${AR_MONTHS[date.getMonth()] ?? ''}`;
}

/** "16:30" -> "4:30 م" */
export function formatTime12(time: string): string {
  const [hourText, minuteText] = time.split(':');
  const hour = Number(hourText ?? 0);
  const suffix = hour < 12 ? 'ص' : 'م';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minuteText ?? '00'} ${suffix}`;
}

export function isPastDay(dateKey: string, today = startOfToday()): boolean {
  return dateKey < toDateKey(today);
}
