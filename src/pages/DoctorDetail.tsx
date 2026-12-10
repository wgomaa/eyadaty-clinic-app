import { useMemo, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { branches, findBranch, findDoctor, findSpecialty } from '../data/clinic';
import { formatArabicDate, formatTime12, parseDateKey, startOfToday } from '../lib/date';
import { buildSlots, upcomingWorkingDays } from '../lib/slots';
import { isSlotTaken, isValidName, isValidPhone, takenTimesByDay } from '../lib/booking';
import { useBooking } from '../lib/booking-context';
import type { Appointment } from '../types';

export default function DoctorDetail() {
  const { id = '' } = useParams();
  const doctor = findDoctor(id);
  const { appointments, add } = useBooking();

  const takenByDay = useMemo(
    () => (doctor ? takenTimesByDay(appointments, doctor.id) : {}),
    [appointments, doctor],
  );
  const days = useMemo(
    () => (doctor ? upcomingWorkingDays(doctor, startOfToday(), 21) : []),
    [doctor],
  );
  const firstOpen = days.find((day) => buildSlots(doctor!, day, takenByDay[day] ?? []).length > 0) ?? days[0] ?? '';

  const [day, setDay] = useState(firstOpen);
  const [time, setTime] = useState('');
  const [branchId, setBranchId] = useState(doctor?.branchIds[0] ?? '');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [booked, setBooked] = useState<Appointment | null>(null);

  if (!doctor) {
    return (
      <div className="page">
        <h1>الدكتور غير موجود</h1>
        <p className="lede">الرابط قديم أو غلط.</p>
        <Link className="btn btn-primary" to="/doctors">
          رجوع لقائمة الأطباء
        </Link>
      </div>
    );
  }

  const slots = buildSlots(doctor, day, takenByDay[day] ?? []);
  const specialty = findSpecialty(doctor.specialtyId);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!isValidName(name)) nextErrors.name = 'اكتب الاسم بالكامل (3 حروف على الأقل).';
    if (!isValidPhone(phone)) nextErrors.phone = 'رقم موبايل مصري صحيح مثل 01012345678.';
    if (!time) nextErrors.time = 'اختار ميعاد من المتاح.';
    if (!day) nextErrors.time = 'اختار يوم.';
    if (time && day && isSlotTaken(appointments, doctor!.id, day, time)) {
      nextErrors.time = 'الميعاد ده اتحجز في نفس اللحظة. اختار ميعاد تاني.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const appointment = add({
      doctorId: doctor!.id,
      branchId,
      date: day,
      time,
      patientName: name,
      patientPhone: phone,
      notes,
      fee: doctor!.fee,
    });
    setBooked(appointment);
  }

  function reset() {
    setBooked(null);
    setTime('');
    setName('');
    setPhone('');
    setNotes('');
    setErrors({});
  }

  if (booked) {
    return (
      <div className="page">
        <div className="card confirmation">
          <p className="eyebrow">تم الحجز (تجريبي)</p>
          <h1>كود الحجز {booked.code}</h1>
          <p className="lede">
            {doctor.name} · {formatArabicDate(parseDateKey(booked.date))} · {formatTime12(booked.time)}
          </p>
          <dl className="summary">
            <div>
              <dt>الفرع</dt>
              <dd>{findBranch(booked.branchId)?.name}</dd>
            </div>
            <div>
              <dt>الاسم</dt>
              <dd>{booked.patientName}</dd>
            </div>
            <div>
              <dt>الكشف</dt>
              <dd>{booked.fee} جنيه</dd>
            </div>
          </dl>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/bookings">
              حجوزاتي
            </Link>
            <button type="button" className="btn btn-ghost" onClick={reset}>
              حجز تاني
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <nav className="breadcrumb" aria-label="مسار الصفحة">
        <Link to="/doctors">الأطباء</Link> <span>/</span> <span>{doctor.name}</span>
      </nav>

      <div className="doctor-layout">
        <aside className="card doctor-side">
          <h1>{doctor.name}</h1>
          <p className="card-meta">{doctor.title}</p>
          <ul className="chips">
            <li className="chip">{specialty?.name}</li>
            <li className="chip">خبرة {doctor.experienceYears} سنة</li>
            <li className="chip">★ {doctor.rating.toFixed(1)} ({doctor.reviews})</li>
            <li className="chip">الكشف {doctor.fee} جنيه</li>
          </ul>
          <p className="doctor-bio">{doctor.bio}</p>
          <p className="card-meta">اللغات: {doctor.languages.join(' · ')}</p>
        </aside>

        <form className="card booking-form" onSubmit={submit} noValidate>
          <h2>اختار ميعاد</h2>
          <p className="demo-note">
            صفحة عرض: الحجز بيتحفظ على جهازك بس (مفيش سيرفر)، والكود تجريبي ومش بيوصل لأي عيادة.
          </p>

          <div className="day-strip" role="list">
            {days.map((item) => {
              const free = buildSlots(doctor, item, takenByDay[item] ?? []).length;
              return (
                <button
                  key={item}
                  type="button"
                  role="listitem"
                  className={item === day ? 'day-chip is-selected' : 'day-chip'}
                  disabled={free === 0}
                  onClick={() => {
                    setDay(item);
                    setTime('');
                  }}
                >
                  <span>{formatArabicDate(parseDateKey(item))}</span>
                  <small>{free === 0 ? 'مكتمل' : `${free} ميعاد`}</small>
                </button>
              );
            })}
          </div>

          <h3>المواعيد المتاحة</h3>
          {slots.length === 0 ? (
            <p className="empty">مفيش مواعيد فاضية في اليوم ده. اختار يوم تاني.</p>
          ) : (
            <div className="slot-grid">
              {slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={slot === time ? 'slot is-selected' : 'slot'}
                  onClick={() => {
                    setTime(slot);
                    setErrors((current) => ({ ...current, time: '' }));
                  }}
                >
                  {formatTime12(slot)}
                </button>
              ))}
            </div>
          )}
          {errors.time ? <p className="error">{errors.time}</p> : null}

          {doctor.branchIds.length > 1 ? (
            <label className="field">
              <span>الفرع</span>
              <select value={branchId} onChange={(event) => setBranchId(event.target.value)}>
                {branches
                  .filter((branch) => doctor.branchIds.includes(branch.id))
                  .map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name}
                    </option>
                  ))}
              </select>
            </label>
          ) : null}

          <label className="field">
            <span>اسم المريض</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="مثال: سارة محمد" />
            {errors.name ? <small className="error">{errors.name}</small> : null}
          </label>

          <label className="field">
            <span>رقم الموبايل</span>
            <input
              value={phone}
              inputMode="numeric"
              placeholder="01xxxxxxxxx"
              onChange={(event) => setPhone(event.target.value)}
            />
            {errors.phone ? <small className="error">{errors.phone}</small> : null}
          </label>

          <label className="field">
            <span>ملاحظات (اختياري)</span>
            <textarea value={notes} rows={2} onChange={(event) => setNotes(event.target.value)} />
          </label>

          <button type="submit" className="btn btn-primary btn-block" disabled={!time}>
            تأكيد الحجز
          </button>
        </form>
      </div>
    </div>
  );
}
