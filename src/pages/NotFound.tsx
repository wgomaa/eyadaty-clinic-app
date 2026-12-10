import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page">
      <h1>الصفحة غير موجودة</h1>
      <p className="lede">الرابط غلط أو الصفحة اتشالت.</p>
      <Link className="btn btn-primary" to="/">
        الرئيسية
      </Link>
    </div>
  );
}
