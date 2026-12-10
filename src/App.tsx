import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { Route, Routes } from 'react-router-dom';
import type { Appointment, AppointmentStatus, BookingInput } from './types';
import { BookingContext } from './lib/booking-context';
import type { BookingContextValue } from './lib/booking-context';
import { bookingReducer, createAppointment, loadAppointments, saveAppointments } from './lib/booking';
import Layout from './components/Layout';
import Home from './pages/Home';
import Doctors from './pages/Doctors';
import DoctorDetail from './pages/DoctorDetail';
import MyBookings from './pages/MyBookings';
import Admin from './pages/Admin';
import NotFound from './pages/NotFound';

export default function App() {
  const [state, dispatch] = useReducer(bookingReducer, undefined, () => ({
    appointments: loadAppointments(),
  }));

  useEffect(() => {
    saveAppointments(state.appointments);
  }, [state.appointments]);

  const add = useCallback((input: BookingInput): Appointment => {
    const appointment = createAppointment(input);
    dispatch({ type: 'add', appointment });
    return appointment;
  }, []);

  const cancel = useCallback((id: string) => {
    dispatch({ type: 'cancel', id });
  }, []);

  const setStatus = useCallback((id: string, status: AppointmentStatus) => {
    dispatch({ type: 'status', id, status });
  }, []);

  const value = useMemo<BookingContextValue>(
    () => ({ appointments: state.appointments, add, cancel, setStatus }),
    [state.appointments, add, cancel, setStatus],
  );

  return (
    <BookingContext.Provider value={value}>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/doctors/:id" element={<DoctorDetail />} />
          <Route path="/bookings" element={<MyBookings />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </BookingContext.Provider>
  );
}
