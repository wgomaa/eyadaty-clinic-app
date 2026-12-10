import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'الرئيسية' },
  { to: '/doctors', label: 'الأطباء' },
  { to: '/bookings', label: 'حجوزاتي' },
  { to: '/admin', label: 'لوحة الإدارة' },
];

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app">
      <div className="demo-banner" role="note">
        <strong>نسخة عرض (Demo)</strong> — دي نسخة تجريبية للبورتفوليو: الأطباء والمواعيد والأسعار كلها بيانات وهمية،
        ومفيش أي عيادة حقيقية بتستقبل الحجوزات.
      </div>
      <header className="site-header">
        <Link to="/" className="brand">
          <span className="brand-mark">عيادتي</span>
          <span className="brand-sub">Eyadaty</span>
        </Link>
        <nav className="site-nav" aria-label="التنقل الرئيسي">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <p>عيادتي — نظام حجز مواعيد للعيادات، بيانات تجريبية للعرض فقط.</p>
        <p className="footer-credit">
          صُنع بواسطة وائل جمعة ·{' '}
          <a href="https://wael-portfolio.surge.sh" target="_blank" rel="noreferrer">
            البورتفوليو
          </a>
        </p>
      </footer>
    </div>
  );
}
