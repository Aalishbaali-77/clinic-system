using ClinicAPI.Data;
using ClinicAPI.Models;
using ClinicAPI.Models.DTOs;
using Microsoft.EntityFrameworkCore;

namespace ClinicAPI.Services
{
    public interface IAppointmentService
    {
        Task<(bool Success, string Message, AppointmentResponse? Appointment)> BookAppointment(int userId, BookAppointmentRequest request);
        Task<List<AppointmentResponse>> GetUserAppointments(int userId, string role);
        Task<AppointmentResponse?> GetAppointmentById(int appointmentId, int userId, string role);
        Task<(bool Success, string Message)> CancelAppointment(int appointmentId, int userId, string role);
        Task<(bool Success, string Message, AppointmentResponse? Appointment)> UpdateAppointment(int appointmentId, int userId, string role, UpdateAppointmentRequest request);
        Task<bool> ValidateAppointmentSlot(int doctorId, DateOnly date, TimeOnly time);
    }

    public class AppointmentService : IAppointmentService
    {
        private readonly ClinicDbContext _db;

        public AppointmentService(ClinicDbContext db)
        {
            _db = db;
        }

        public async Task<(bool Success, string Message, AppointmentResponse? Appointment)> BookAppointment(
            int userId, BookAppointmentRequest request)
        {
            // Resolve or auto-create patient profile
            var patient = await _db.Patients.FirstOrDefaultAsync(p => p.UserId == userId);
            if (patient is null)
            {
                var user = await _db.Users.FindAsync(userId);
                if (user is null)
                    return (false, "User not found.", null);

                patient = new Patient { UserId = userId };
                _db.Patients.Add(patient);
                await _db.SaveChangesAsync();
            }

            // Doctor must exist and be active
            var doctor = await _db.Doctors
                .Include(d => d.User)
                .FirstOrDefaultAsync(d => d.DoctorId == request.DoctorId && d.IsActive);

            if (doctor is null)
                return (false, "Doctor not found or is inactive.", null);

            // No booking in the past
            var appointmentDateTime = request.AppointmentDate.ToDateTime(request.AppointmentTime);
            if (appointmentDateTime <= DateTime.UtcNow)
                return (false, "Cannot book an appointment in the past.", null);

            // Slot conflict check
            if (!await ValidateAppointmentSlot(request.DoctorId, request.AppointmentDate, request.AppointmentTime))
                return (false, "This time slot is already booked for the selected doctor.", null);

            var appointment = new Appointment
            {
                PatientId       = patient.PatientId,
                DoctorId        = request.DoctorId,
                AppointmentDate = request.AppointmentDate,
                AppointmentTime = request.AppointmentTime,
                Status          = "Scheduled",
                CreatedAt       = DateTime.UtcNow,
                UpdatedAt       = DateTime.UtcNow
            };

            _db.Appointments.Add(appointment);
            await _db.SaveChangesAsync();

            await _db.Entry(appointment).Reference(a => a.Patient).Query()
                .Include(p => p.User).LoadAsync();

            return (true, "Appointment booked.", ToResponse(appointment, doctor.User.FullName, appointment.Patient.User.FullName));
        }

        public async Task<List<AppointmentResponse>> GetUserAppointments(int userId, string role)
        {
            IQueryable<Appointment> query = _db.Appointments
                .AsNoTracking()
                .Include(a => a.Doctor).ThenInclude(d => d.User)
                .Include(a => a.Patient).ThenInclude(p => p.User);

            query = role switch
            {
                "Doctor"  => query.Where(a => a.Doctor.UserId == userId),
                "Patient" => query.Where(a => a.Patient.UserId == userId),
                _         => query   // Admin sees all
            };

            var appointments = await query
                .OrderByDescending(a => a.AppointmentDate)
                .ThenByDescending(a => a.AppointmentTime)
                .ToListAsync();

            return appointments
                .Select(a => ToResponse(a, a.Doctor.User.FullName, a.Patient.User.FullName))
                .ToList();
        }

        public async Task<AppointmentResponse?> GetAppointmentById(int appointmentId, int userId, string role)
        {
            var a = await _db.Appointments
                .AsNoTracking()
                .Include(a => a.Doctor).ThenInclude(d => d.User)
                .Include(a => a.Patient).ThenInclude(p => p.User)
                .FirstOrDefaultAsync(a => a.AppointmentId == appointmentId);

            if (a is null)
                return null;

            // Patients and doctors can only see appointments they're part of
            if (role == "Patient" && a.Patient.UserId != userId)
                return null;

            if (role == "Doctor" && a.Doctor.UserId != userId)
                return null;

            return ToResponse(a, a.Doctor.User.FullName, a.Patient.User.FullName);
        }

        public async Task<(bool Success, string Message)> CancelAppointment(int appointmentId, int userId, string role)
        {
            var appointment = await _db.Appointments
                .Include(a => a.Doctor)
                .Include(a => a.Patient)
                .FirstOrDefaultAsync(a => a.AppointmentId == appointmentId);

            if (appointment is null)
                return (false, "Appointment not found.");

            // Ownership check — Admin bypasses
            if (role == "Patient" && appointment.Patient.UserId != userId)
                return (false, "You can only cancel your own appointments.");

            if (role == "Doctor" && appointment.Doctor.UserId != userId)
                return (false, "You can only cancel appointments assigned to you.");

            if (appointment.Status == "Cancelled")
                return (false, "Appointment is already cancelled.");

            if (appointment.Status == "Completed")
                return (false, "Cannot cancel a completed appointment.");

            appointment.Status    = "Cancelled";
            appointment.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();
            return (true, "Appointment cancelled.");
        }

        public async Task<(bool Success, string Message, AppointmentResponse? Appointment)> UpdateAppointment(
            int appointmentId, int userId, string role, UpdateAppointmentRequest request)
        {
            var appointment = await _db.Appointments
                .Include(a => a.Doctor).ThenInclude(d => d.User)
                .Include(a => a.Patient).ThenInclude(p => p.User)
                .FirstOrDefaultAsync(a => a.AppointmentId == appointmentId);

            if (appointment is null)
                return (false, "Appointment not found.", null);

            // Only the assigned doctor may update; Admin bypasses
            if (role != "Admin" && appointment.Doctor.UserId != userId)
                return (false, "You can only update appointments assigned to you.", null);

            if (appointment.Status == "Cancelled")
                return (false, "Cannot update a cancelled appointment.", null);

            if (request.ConsultationNotes is not null)
                appointment.ConsultationNotes = request.ConsultationNotes;

            if (request.Status is not null)
                appointment.Status = request.Status;

            appointment.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            return (true, "Appointment updated.", ToResponse(appointment, appointment.Doctor.User.FullName, appointment.Patient.User.FullName));
        }

        public async Task<bool> ValidateAppointmentSlot(int doctorId, DateOnly date, TimeOnly time)
        {
            return !await _db.Appointments.AnyAsync(a =>
                a.DoctorId        == doctorId &&
                a.AppointmentDate == date     &&
                a.AppointmentTime == time     &&
                a.Status          != "Cancelled");
        }

        private static AppointmentResponse ToResponse(Appointment a, string doctorName, string patientName) => new()
        {
            AppointmentId     = a.AppointmentId,
            DoctorId          = a.DoctorId,
            DoctorName        = doctorName,
            PatientId         = a.PatientId,
            PatientName       = patientName,
            AppointmentDate   = a.AppointmentDate,
            AppointmentTime   = a.AppointmentTime,
            Status            = a.Status,
            ConsultationNotes = a.ConsultationNotes,
            CreatedAt         = a.CreatedAt
        };
    }
}
