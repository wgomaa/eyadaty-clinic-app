import { useState } from 'react';
import { findBranch, findDoctor } from '../data/clinic';
import { formatArabicDate, formatTime12, parseDateKey, startOfToday, toDateKey } from '../lib/date';
import { appointmentsOn } from '../lib/booking';
import { useBooking } from '../lib/booking-context';
import { statusLabels } from '../lib/status';

export default function Admin() {
  const { appointments, setStatus } = useBooking();
  const [day, setDay] = useState(toDateKey(startOfToday()));

  const dayAppointments = appointmentsOn(appointments, day);
  const confirmed = dayAppointments.filter((item) => item.status === 'confirmed').length;
  const revenue = dayAppointments
    .filter((item) => item.status === 'confirmed' || item.status === 'completed')
    .reduce((total, item) => total + item.fee, 0);

  return (
    <div className="page">
      <div className="page-head">
        <h1>لوحة الإدارة</h1>
        <p className="lede">جدول العيادة ليوم واحد: تأكيد الحضور، تسجيل الغياب والإلغاء. (نسخة عرض)</p>
      </div>

      <div className="filters">
        <label className="field">
          <span>اليوم</span>
          <input type="date" value={day} onChange={(event) => setDay(event.target.value)} />
        </label>
        <div className="stat-card">
          <strong>{dayAppointments.length}</strong>
          <span>حجز</span>
        </div>
        <div className="stat-card">
          <strong>{confirmed}</strong>
          <span>مؤكد</span>
        </div>
        <div className="stat-card">
          <strong>{revenue}</strong>
          <span>جنيه متوقع</span>
        </div>
      </div>

      <h2>{formatArabicDate(parseDateKey(day))}</h2>

      {dayAppointments.length === 0 ? (
        <p className="empty">مفيش حجوزات في اليوم ده.</p>
      ) : (
        <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>الميعاد</th>
              <th>المريض</th>
              <th>الدكتور</th>
              <th>الفرع</th>
              <th>الحالة</th>
              <th>إجراء</th>
            </tr>
          </thead>
          <tbody>
            {dayAppointments.map((item) => (
              <tr key={item.id}>
                <td>{formatTime12(item.time)}</td>
                <td>
                  {item.patientName}
                  <small className="card-meta"> {item.patientPhone}</small>
                </td>
                <td>{findDoctor(item.doctorId)?.name}</td>
                <td>{findBranch(item.branchId)?.name}</td>
                <td>
                  <span className={`badge badge-${item.status}`}>{statusLabels[item.status]}</span>
                </td>
                <td className="table-actions">
                  <button type="button" className="btn btn-small" onClick={() => setStatus(item.id, 'completed')}>
                    تم
                  </button>
                  <button type="button" className="btn btn-small" onClick={() => setStatus(item.id, 'no-show')}>
                    لم يحضر
                  </button>
                  <button type="button" className="btn btn-small btn-danger" onClick={() => setStatus(item.id, 'cancelled')}>
                    إلغاء
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}

      <p className="note">
        <strong>Demo only:</strong> الصفحة دي للعرض في البورتفوليو. مفيش تسجيل دخول، ومفيش بيانات حقيقية،
        والأزرار بتغيّر الحالة على جهازك بس. في النسخة الحقيقية الصفحة بتتقفل بتسجيل دخول للعيادة.
      </p>
    </div>
  );
}
