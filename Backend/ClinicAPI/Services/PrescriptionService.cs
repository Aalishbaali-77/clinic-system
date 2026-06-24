using ClinicAPI.Data;
using ClinicAPI.Models;
using ClinicAPI.Models.DTOs;
using Microsoft.EntityFrameworkCore;

namespace ClinicAPI.Services
{
    public interface IPrescriptionService
    {
        Task<(bool Success, string Message, PrescriptionResponse? Prescription)> CreatePrescription(
            int doctorUserId, CreatePrescriptionRequest request);
        Task<List<PrescriptionResponse>> GetUserPrescriptions(int userId, string role);
        Task<PrescriptionResponse?> GetPrescriptionById(int prescriptionId, int userId, string role);
        Task<(bool Found, bool Authorized, List<PrescriptionResponse> Prescriptions)> GetAppointmentPrescriptions(
            int appointmentId, int userId, string role);
    }

    public class PrescriptionService : IPrescriptionService
    {
        private readonly ClinicDbContext _db;

        public PrescriptionService(ClinicDbContext db)
        {
            _db = db;
        }

        public async Task<(bool Success, string Message, PrescriptionResponse? Prescription)> CreatePrescription(
            int doctorUserId, CreatePrescriptionRequest request)
        {
            // Resolve the Doctor record for the calling user
            var doctor = await _db.Doctors
                .Include(d => d.User)
                .FirstOrDefaultAsync(d => d.UserId == doctorUserId && d.IsActive);

            if (doctor is null)
                return (false, "Doctor profile not found or is inactive.", null);

            // The appointment must exist and belong to this doctor
            var appointment = await _db.Appointments
                .Include(a => a.Patient).ThenInclude(p => p.User)
                .FirstOrDefaultAsync(a => a.AppointmentId == request.AppointmentId);

            if (appointment is null)
                return (false, "Appointment not found.", null);

            if (appointment.DoctorId != doctor.DoctorId)
                return (false, "You can only write prescriptions for your own appointments.", null);

            if (appointment.Status == "Cancelled")
                return (false, "Cannot create a prescription for a cancelled appointment.", null);

            // Each appointment may have at most one prescription (1-to-1 FK constraint)
            var alreadyExists = await _db.Prescriptions
                .AnyAsync(rx => rx.AppointmentId == request.AppointmentId);

            if (alreadyExists)
                return (false, "A prescription already exists for this appointment.", null);

            var prescription = new Prescription
            {
                AppointmentId = request.AppointmentId,
                PatientId     = appointment.PatientId,
                DoctorId      = doctor.DoctorId,
                Medication    = request.Medication,
                Dosage        = request.Dosage,
                Frequency     = request.Frequency,
                Duration      = request.Duration,
                ExpiryDate    = request.ExpiryDate,
                CreatedAt     = DateTime.UtcNow
            };

            _db.Prescriptions.Add(prescription);
            await _db.SaveChangesAsync();

            return (true, "Prescription created.", ToResponse(prescription, doctor.User.FullName, appointment.Patient.User.FullName));
        }

        public async Task<List<PrescriptionResponse>> GetUserPrescriptions(int userId, string role)
        {
            IQueryable<Prescription> query = _db.Prescriptions
                .AsNoTracking()
                .Include(rx => rx.Doctor).ThenInclude(d => d.User)
                .Include(rx => rx.Patient).ThenInclude(p => p.User);

            query = role switch
            {
                "Patient" => query.Where(rx => rx.Patient.UserId == userId),
                "Doctor"  => query.Where(rx => rx.Doctor.UserId  == userId),
                _         => query  // Admin sees all
            };

            var prescriptions = await query
                .OrderByDescending(rx => rx.CreatedAt)
                .ToListAsync();

            return prescriptions
                .Select(rx => ToResponse(rx, rx.Doctor.User.FullName, rx.Patient.User.FullName))
                .ToList();
        }

        public async Task<PrescriptionResponse?> GetPrescriptionById(int prescriptionId, int userId, string role)
        {
            var rx = await _db.Prescriptions
                .AsNoTracking()
                .Include(rx => rx.Doctor).ThenInclude(d => d.User)
                .Include(rx => rx.Patient).ThenInclude(p => p.User)
                .FirstOrDefaultAsync(rx => rx.PrescriptionId == prescriptionId);

            if (rx is null)
                return null;

            // Ownership check — Admin bypasses
            if (role == "Patient" && rx.Patient.UserId != userId) return null;
            if (role == "Doctor"  && rx.Doctor.UserId  != userId) return null;

            return ToResponse(rx, rx.Doctor.User.FullName, rx.Patient.User.FullName);
        }

        public async Task<(bool Found, bool Authorized, List<PrescriptionResponse> Prescriptions)> GetAppointmentPrescriptions(
            int appointmentId, int userId, string role)
        {
            var appointment = await _db.Appointments
                .AsNoTracking()
                .Include(a => a.Doctor)
                .Include(a => a.Patient)
                .FirstOrDefaultAsync(a => a.AppointmentId == appointmentId);

            if (appointment is null)
                return (false, false, []);

            // Patients and doctors may only access appointments they are part of
            if (role == "Patient" && appointment.Patient.UserId != userId)
                return (true, false, []);

            if (role == "Doctor" && appointment.Doctor.UserId != userId)
                return (true, false, []);

            var prescriptions = await _db.Prescriptions
                .AsNoTracking()
                .Include(rx => rx.Doctor).ThenInclude(d => d.User)
                .Include(rx => rx.Patient).ThenInclude(p => p.User)
                .Where(rx => rx.AppointmentId == appointmentId)
                .OrderByDescending(rx => rx.CreatedAt)
                .ToListAsync();

            return (true, true, prescriptions
                .Select(rx => ToResponse(rx, rx.Doctor.User.FullName, rx.Patient.User.FullName))
                .ToList());
        }

        private static PrescriptionResponse ToResponse(Prescription rx, string doctorName, string patientName) => new()
        {
            PrescriptionId = rx.PrescriptionId,
            AppointmentId  = rx.AppointmentId,
            PatientId      = rx.PatientId,
            PatientName    = patientName,
            DoctorId       = rx.DoctorId,
            DoctorName     = doctorName,
            Medication     = rx.Medication,
            Dosage         = rx.Dosage,
            Frequency      = rx.Frequency,
            Duration       = rx.Duration,
            CreatedDate    = rx.CreatedAt,
            ExpiryDate     = rx.ExpiryDate
        };
    }
}
