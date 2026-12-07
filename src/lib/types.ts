// Defines shared frontend data and payload types that match the backend API.
export type UserRole = "admin" | "doctor" | "patient";

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
  mustChangePassword: boolean;
}

export interface ApiEnvelope<T> {
  data: T;
}

export interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  createdAt: string;
}

export interface Patient {
  _id: string;
  name: string;
  age?: number;
  phone?: string;
  email?: string;
  condition?: string;
  doctorId?:
    | string
    | Pick<Doctor, "_id" | "name" | "specialization" | "hospital">
    | null;
  createdAt: string;
}

export interface TemporaryCredentials {
  email: string;
  temporaryPassword: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ListResponse<T> {
  data: T[];
  pagination: Pagination;
}

export interface DoctorInput {
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
}

export interface PatientInput {
  name: string;
  age?: number;
  phone?: string;
  email?: string;
  condition: string;
  doctorId: string;
}

export interface DashboardData {
  totalDoctors: number;
  totalPatients: number;
  patientsPerDoctor: Array<{
    doctorId: string;
    doctorName: string;
    patientCount: number;
  }>;
  patientsByDate: Array<{ date: string; count: number }>;
  dailyStats: Array<{
    date: string;
    doctorCount: number;
    patientCount: number;
  }>;
  dateRange: {
    startDate: string;
    endDate: string;
  };
}
