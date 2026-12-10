# Eyadaty — Clinic Appointment Booking (React + TypeScript)

An Arabic-first (RTL) booking app for small clinics: a patient picks a specialty, filters doctors by
branch, sees the times that are actually free and confirms a booking with a code. The clinic gets a
daily board to mark arrivals, no-shows and cancellations.

نظام حجز مواعيد للعيادات مكتوب بـ React + TypeScript: التخصصات، الأطباء، الفروع، المواعيد الفاضية،
كود حجز، ولوحة إدارة لليوم.

**Live demo:** https://wgomaa.github.io/eyadaty-clinic-app/

> **Demo notice.** This is a portfolio demo. Doctors, prices, branches and appointments are made-up
> sample data, bookings are stored in the browser's `localStorage` only, and no clinic receives them.
> The admin page is open by design for the demo and has no real permissions.

## Screenshots

![Home page](docs/home.png)

*Home — specialties, the two branches, and the four steps of a booking.*

![Doctor page with the slot picker](docs/booking.png)

*Doctor page — free times built from the doctor's shift and filtered against confirmed bookings.*

![Clinic board](docs/clinic-board.png)

*Clinic board — one day at a time, with statuses and expected revenue.*

## Features

- **Specialties → doctors → slots.** Five specialties, two branches, eight doctors with their own
  working days, shift hours and slot length.
- **Real availability.** Slots are generated from each doctor's shift and filtered against confirmed
  bookings, so a booked time disappears for everyone using that browser.
- **Filters in the URL.** `/doctors?specialty=dental&branch=qena&q=منى` is shareable and back-button
  friendly.
- **Booking flow with validation.** Name and Egyptian mobile number checks (`01[0125]` + 8 digits),
  branch choice when a doctor works in more than one place, and a booking code the patient keeps.
- **My bookings.** Cancel a future confirmed booking; the slot goes back into circulation.
- **Clinic board.** One day at a time: counts, expected revenue, and buttons for *done*, *no-show*
  and *cancel*.
- **Tested logic.** 23 Vitest tests cover the slot engine, phone/name validation, the booking
  reducer and slot occupancy.

## Stack

| Layer | Choice |
| --- | --- |
| UI | React 19 (function components + hooks) |
| Language | TypeScript, `strict`, no `any` |
| Build | Vite |
| Routing | React Router 7 (`BrowserRouter` with the Pages base path) |
| State | `useReducer` + a typed context, persisted to `localStorage` |
| Styling | Hand-written CSS, RTL first, no UI kit |
| Tests | Vitest (pure logic, no DOM needed) |
| CI/CD | GitHub Actions: typecheck → tests → build, then deploy to GitHub Pages |

## Project layout

```
src/
  types.ts               domain types (Doctor, Branch, Specialty, Appointment)
  data/clinic.ts         seeded demo data: branches, specialties, doctors
  lib/date.ts            local-date keys, Arabic weekday/month formatting, 12h time
  lib/slots.ts           slot generation, working days, first open day  (tested)
  lib/booking.ts         reducer, storage, validation, booking codes    (tested)
  lib/booking-context.tsx typed context + useBooking hook
  pages/                 Home, Doctors, DoctorDetail, MyBookings, Admin, NotFound
  components/Layout.tsx  header, navigation, footer
  styles.css             design tokens + layout, mobile first
.github/workflows/       ci.yml (verify) and deploy.yml (GitHub Pages)
```

The slot and booking modules are plain functions with no React imports, which is why they can be
tested in Node without a DOM.

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # 23 tests
npm run typecheck
npm run build
```

## Decisions worth knowing

- **Local dates, not UTC.** `toDateKey` builds `YYYY-MM-DD` from the local calendar so a 21:00
  appointment never jumps to the next day.
- **Cancelled bookings free the slot.** `takenTimesByDay` only counts `confirmed` rows.
- **Storage is a seam.** Every read and write of appointments goes through `loadAppointments` /
  `saveAppointments`, so swapping `localStorage` for an API is a change in one file.
- **Demo data is fake.** Names, fees and branch addresses are samples; the admin page is open in
  this demo and needs authentication in production.

## Roadmap

- [ ] Move persistence behind a small API (Fastify + Postgres) with a real login for the clinic
- [ ] Doctor-side day calendar and drag-to-reschedule
- [ ] SMS/WhatsApp reminder stub behind an interface
- [ ] Playwright smoke test for the booking flow

## License

MIT — see [LICENSE](LICENSE).

---

Built by [Wael Gomaa](https://wael-portfolio.surge.sh) — front-end developer, Qena, Egypt.
