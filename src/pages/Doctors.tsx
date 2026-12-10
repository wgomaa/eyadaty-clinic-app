import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { branches, doctors, specialties } from '../data/clinic';
import { weekdayName } from '../lib/date';

export default function Doctors() {
  const [params, setParams] = useSearchParams();
  const specialty = params.get('specialty') ?? '';
  const branch = params.get('branch') ?? '';
  const query = params.get('q') ?? '';

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return doctors.filter((doctor) => {
      if (specialty && doctor.specialtyId !== specialty) return false;
      if (branch && !doctor.branchIds.includes(branch)) return false;
      if (needle && !doctor.name.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [specialty, branch, query]);

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  return (
    <div className="page">
      <div className="page-head">
        <h1>الأطباء</h1>
        <p className="lede">{visible.length} دكتور متاح حسب اختيارك.</p>
      </div>

      <div className="filters">
        <label className="field">
          <span>التخصص</span>
          <select value={specialty} onChange={(event) => update('specialty', event.target.value)}>
            <option value="">كل التخصصات</option>
            {specialties.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>الفرع</span>
          <select value={branch} onChange={(event) => update('branch', event.target.value)}>
            <option value="">كل الفروع</option>
            {branches.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field field-grow">
          <span>بحث بالاسم</span>
          <input
            type="search"
            value={query}
            placeholder="اكتب اسم الدكتور"
            onChange={(event) => update('q', event.target.value)}
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="empty">مفيش أطباء مطابقين للاختيار ده. جرّب تغيّر الفلتر.</p>
      ) : (
        <div className="grid grid-doctors">
          {visible.map((doctor) => {
            const specialtyInfo = specialties.find((item) => item.id === doctor.specialtyId);
            return (
              <article key={doctor.id} className="card doctor-card">
                <header>
                  <h2>{doctor.name}</h2>
                  <p className="card-meta">{doctor.title}</p>
                </header>
                <p className="doctor-bio">{doctor.bio}</p>
                <ul className="chips">
                  <li className="chip">{specialtyInfo?.name}</li>
                  <li className="chip">خبرة {doctor.experienceYears} سنة</li>
                  <li className="chip">★ {doctor.rating.toFixed(1)}</li>
                  <li className="chip">الكشف {doctor.fee} جنيه</li>
                </ul>
                <p className="card-meta">
                  أيام العمل: {doctor.workingDays.map((day) => weekdayName(day)).join(' · ')}
                </p>
                <Link className="btn btn-primary btn-block" to={`/doctors/${doctor.id}`}>
                  احجز ميعاد
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
