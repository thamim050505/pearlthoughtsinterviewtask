// appointmentService.ts
import type { Appointment, Doctor, Patient, PopulatedAppointment } from '@/types';
import {
  MOCK_APPOINTMENTS,
  MOCK_DOCTORS,
  MOCK_PATIENTS,
  getDoctorById,
  getPatientById,
} from '@/data/mockData';
/**
 * AppointmentService
 * - Provides methods to query and manipulate appointment mock data.
 *
 * Implemented methods:
 *  - getAppointmentsByDoctor(doctorId)
 *  - getAppointmentsByDoctorAndDate(doctorId, date)
 *  - getAppointmentsByDoctorAndDateRange(doctorId, startDate, endDate)
 *  - getPopulatedAppointment(appointment)
 *  - getAllDoctors()
 *  - getDoctorById(id)
 *  - getPatientById(id)
 *
 * Notes on dates:
 *  - Methods comparing dates ignore time when appropriate (same-day checks).
 *  - Date inputs may be Date objects or ISO strings; methods normalize internally.
 */

export class AppointmentService {
  // In a real app this would be replaced with API calls / DB access
  private appointments: Appointment[] = MOCK_APPOINTMENTS.slice();
  private doctors: Doctor[] = MOCK_DOCTORS.slice();
  private patients: Patient[] = MOCK_PATIENTS.slice();

  constructor(init?: {
    appointments?: Appointment[];
    doctors?: Doctor[];
    patients?: Patient[];
  }) {
    if (init?.appointments) this.appointments = init.appointments.slice();
    if (init?.doctors) this.doctors = init.doctors.slice();
    if (init?.patients) this.patients = init.patients.slice();
  }

  /** Helper: normalize a value to a Date object */
  private toDate(value: string | Date): Date {
    if (value instanceof Date) return new Date(value.getTime());
    return new Date(value);
  }

  /** Helper: check if two dates are the same calendar day (ignores time) */
  private isSameDay(a: Date, b: Date): boolean {
    return (
      a.getUTCFullYear() === b.getUTCFullYear() &&
      a.getUTCMonth() === b.getUTCMonth() &&
      a.getUTCDate() === b.getUTCDate()
    );
  }

  /** Helper: normalize date to UTC midnight for range comparisons */
  private startOfDayUTC(d: Date): Date {
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  }

  /** Return all appointments for a specific doctor (unsorted) */
  getAppointmentsByDoctor(doctorId: string): Appointment[] {
    return this.appointments.filter((a) => a.doctorId === doctorId);
  }

  /**
   * Get appointments for a specific doctor on a specific date.
   * The 'date' parameter is treated as a calendar date (time ignored).
   */
  getAppointmentsByDoctorAndDate(doctorId: string, date: Date | string): Appointment[] {
    const target = this.toDate(date);
    return this.appointments.filter((a) => {
      if (a.doctorId !== doctorId) return false;
      const apptStart = this.toDate(a.startTime);
      return this.isSameDay(apptStart, target);
    });
  }

  /**
   * Get appointments for a specific doctor within an inclusive date range.
   * Useful for a "week view".
   *
   * startDate and endDate are inclusive and are treated as calendar days (time ignored).
   */
  getAppointmentsByDoctorAndDateRange(
    doctorId: string,
    startDate: Date | string,
    endDate: Date | string
  ): Appointment[] {
    const start = this.startOfDayUTC(this.toDate(startDate)).getTime();
    // end of day: add one full day and use strictly less than next day start + 24h
    const end = this.startOfDayUTC(this.toDate(endDate)).getTime() + 24 * 60 * 60 * 1000 - 1;

    return this.appointments.filter((a) => {
      if (a.doctorId !== doctorId) return false;
      const apptStartMs = this.toDate(a.startTime).getTime();
      return apptStartMs >= start && apptStartMs <= end;
    });
  }

  /**
   * Convert an Appointment to a PopulatedAppointment that includes doctor and patient objects.
   * If the doctor or patient is not found, fields will be null.
   */
  getPopulatedAppointment(appointment: Appointment): PopulatedAppointment {
    const doctor = this.getDoctorById(appointment.doctorId) ?? null;
    const patient = this.getPatientById(appointment.patientId) ?? null;
    return { ...appointment, doctor, patient };
  }

  /** Return all doctors */
  getAllDoctors(): Doctor[] {
    return this.doctors.slice();
  }

  /** Find doctor by id */
  getDoctorById(id: string): Doctor | undefined {
    return this.doctors.find((d) => d.id === id);
  }

  /** Find patient by id */
  getPatientById(id: string): Patient | undefined {
    return this.patients.find((p) => p.id === id);
  }

}

/** Export a singleton instance (optional pattern) */
export const appointmentService = new AppointmentService();
export default appointmentService;