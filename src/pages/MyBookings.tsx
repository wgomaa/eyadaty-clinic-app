import { Link } from 'react-router-dom';
import { findBranch, findDoctor } from '../data/clinic';
import { formatArabicDate, formatTime12, parseDateKey, startOfToday, toDateKey } from '../lib/date';
import { useBooking } from '../lib/booking-context';
import type { AppointmentStatus } from '../types';

const statusLabels: Record<AppointmentStatus, string> = {
  confirmed: 'مؤكد',
  cancelled: 'ملغي',
  completed: 'تم',
  'no-show': 'لم يحضر',
};

export default function MyBookings() {
  const { appointments, cancel } = useBooking();
  const todayKey = toDateKey(startOfToday());

  const sorted = [...appointments].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  if (sorted.length === 0) {
    return (
      <div className="page">
        <div className="page-head">
          <h1>حجوزاتي</h1>
        </div>
        <p className="empty">مفيش حجوزات لسه. ابدأ من صفحة الأطباء.</p>
        <Link className="btn btn-primary" to="/doctors">
          احجز ميعاد
        </Link>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>حجوزاتي</h1>
        <p className="lede">{sorted.length} حجز محفوظ على الجهاز ده.</p>
      </div>
      <ul className="booking-list">
        {sorted.map((appointment) => {
          const doctor = findDoctor(appointment.doctorId);
          const branch = findBranch(appointment.branchId);
          const canCancel = appointment.status === 'confirmed' && appointment.date >= todayKey;
          return (
            <li key={appointment.id} className="card booking-row">
              <div>
                <p className="code">{appointment.code}</p>
                <h2>{doctor?.name ?? 'دكتور'}</h2>
                <p className="card-meta">
                  {formatArabicDate(parseDateKey(appointment.date))} · {formatTime12(appointment.time)} · {branch?.name}
                </p>
                <p className="card-meta">
                  {appointment.patientName} · {appointment.patientPhone}
                </p>
              </div>
              <div className="booking-actions">
                <span className={`badge badge-${appointment.status}`}>{statusLabels[appointment.status]}</span>
                {canCancel ? (
                  <button type="button" className="btn btn-danger" onClick={() => cancel(appointment.id)}>
                    إلغاء
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
