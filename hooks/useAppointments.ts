/**
 * useAppointments Hook
 *
 * This is a custom hook that encapsulates the business logic for fetching
 * and managing appointments. This is the "headless" pattern - separating
 * logic from presentation.
 *
 * TODO for candidates:
 * 1. Implement the hook to fetch appointments based on filters
 * 2. Add loading and error states
 * 3. Consider memoization for performance
 * 4. Think about how to make this reusable for both day and week views
 */

import { useState, useEffect, useMemo } from 'react';
import type { Appointment, Doctor } from '@/types';
import { appointmentService } from '@/services/appointmentService';
import { getAppointmentsByDoctor } from '@/data/mockData';

/**
 * Hook parameters
 */
interface UseAppointmentsParams {
  doctorId: string;
  date?: Date;           // for single day view
  startDate?: Date;      // for week view
  endDate?: Date;        // for week view
}

// Hook return value
interface UseAppointmentsReturn {
  appointments: Appointment[];
  doctor?: Doctor;
  loading: boolean;
  error: Error | null;
}

// Main Hook
export function useAppointments(params: UseAppointmentsParams): UseAppointmentsReturn {
  const { doctorId, date, startDate, endDate } = params;

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctor, setDoctor] = useState<Doctor | undefined>();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<Error | null>(null);

  // Memoize date filters to avoid unnecessary reloads
  const dateRange = useMemo(() => {
    if (startDate && endDate) return { startDate, endDate };
    if (date) return { startDate: date, endDate: date };
    return null;
  }, [date, startDate, endDate]);

  useEffect(() => {
    const fetchAppointments = async () => {
      if (!doctorId || !dateRange) return;

      setLoading(true);
      setError(null);

      try {
        // Fetch doctor data
        const doctorData = await appointmentService.getDoctorById(doctorId);
        setDoctor(doctorData);

        // Fetch appointments (daily or weekly)
        const fetchedAppointments = await appointmentService.getPopulatedAppointment({
          doctorId,
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
        });

        setAppointments(fetchedAppointments);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Unknown error'));
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [doctorId, dateRange]);

  return {
    appointments,
    doctor,
    loading,
    error,
  };
}

