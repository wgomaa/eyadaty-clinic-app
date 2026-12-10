import { Link } from 'react-router-dom';
import { branches, doctors, specialties } from '../data/clinic';

const steps = [
  { title: 'اختار التخصص', body: 'أسنان، جلدية، أطفال، عظام أو باطنة.' },
  { title: 'اختار الدكتور والفرع', body: 'تشوف الخبرة والكشف وأقرب فرع ليك.' },
  { title: 'اختار ميعاد فاضي', body: 'المواعيد المتاحة بتظهر لحظيًا حسب حجوزات اليوم.' },
  { title: 'أكد واحتفظ بالكود', body: 'كود الحجز بيوصلك على الشاشة، وتقدر تلغي في أي وقت.' },
];

export default function Home() {
  return (
    <div className="page">
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">نظام حجز مواعيد العيادات</p>
          <h1>احجز مع دكتورك في دقيقة</h1>
          <p className="lede">
            اختار التخصص، شوف أقرب ميعاد فاضي، وأكد الحجز من غير مكالمات ولا انتظار على التليفون.
          </p>
          <p className="demo-note">
            ديمو للبورتفوليو: الحجز بيتم على جهازك بس، ومفيش أي بيانات بتتبعت لأي عيادة.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/doctors">
              ابدأ الحجز
            </Link>
            <Link className="btn btn-ghost" to="/bookings">
              حجوزاتي
            </Link>
          </div>
        </div>
        <ul className="hero-stats">
          <li>
            <strong>{doctors.length}</strong>
            <span>دكتور</span>
          </li>
          <li>
            <strong>{specialties.length}</strong>
            <span>تخصص</span>
          </li>
          <li>
            <strong>{branches.length}</strong>
            <span>فرع</span>
          </li>
        </ul>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>التخصصات</h2>
          <Link to="/doctors" className="text-link">
            كل الأطباء
          </Link>
        </div>
        <div className="grid grid-specialties">
          {specialties.map((specialty) => {
            const count = doctors.filter((doctor) => doctor.specialtyId === specialty.id).length;
            return (
              <Link key={specialty.id} to={`/doctors?specialty=${specialty.id}`} className="card specialty-card">
                <span className="specialty-icon" aria-hidden="true">
                  {specialty.icon}
                </span>
                <h3>{specialty.name}</h3>
                <p>{specialty.summary}</p>
                <span className="card-meta">{count} أطباء متاحين</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section">
        <h2>إزاي بيشتغل؟</h2>
        <ol className="steps">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="step-index">{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <h2>فروعنا</h2>
        <div className="grid grid-branches">
          {branches.map((branch) => (
            <div key={branch.id} className="card branch-card">
              <h3>{branch.name}</h3>
              <p>{branch.address}</p>
              <p className="card-meta">{branch.city}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
