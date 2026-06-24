export interface User {
  id: number
  email: string
  role: 'Admin' | 'Doctor' | 'Patient'
  firstName: string
  lastName: string
  createdAt: string
}

export interface Doctor {
  id: number
  userId: number
  firstName: string
  lastName: string
  specialization: string
  email: string
  phone: string
  licenseNumber: string
  isActive: boolean
  consultationFee: number
  createdAt: string
}

export interface Patient {
  id: number
  userId: number
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: string
  gender: string
  address: string
  medicalHistory?: string
  createdAt: string
}

export interface Appointment {
  id: number
  patientId: number
  doctorId: number
  slotId: number
  appointmentDate: string
  startTime: string
  endTime: string
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'NoShow'
  notes?: string
  patientName: string
  doctorName: string
  specialization: string
  createdAt: string
}

export interface AppointmentSlot {
  id: number
  doctorId: number
  date: string
  startTime: string
  endTime: string
  isAvailable: boolean
}

export interface Prescription {
  id: number
  appointmentId: number
  patientId: number
  doctorId: number
  medications: Medication[]
  diagnosis: string
  notes?: string
  prescribedAt: string
  doctorName: string
  patientName: string
}

export interface Medication {
  name: string
  dosage: string
  frequency: string
  duration: string
  instructions?: string
}

export interface ClinicSettings {
  clinicName: string
  address: string
  phone: string
  email: string
  openTime: string
  closeTime: string
  currency: string
}

export interface AuthResponse {
  token: string
  role: string
  userId: number
  email: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  firstName: string
  lastName: string
  role: 'Patient' | 'Doctor'
}

export interface AppointmentStats {
  totalAppointments: number
  scheduled: number
  completed: number
  cancelled: number
  noShow: number
}

export interface PatientStats {
  totalPatients: number
  newThisMonth: number
}

export interface DoctorStats {
  totalDoctors: number
  activeDoctors: number
}

export interface ApiError {
  message: string
  errors?: Record<string, string[]>
}
