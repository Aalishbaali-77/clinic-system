using ClinicAPI.Data;
using ClinicAPI.Models;
using ClinicAPI.Models.DTOs;
using Microsoft.EntityFrameworkCore;

namespace ClinicAPI.Services
{
    public interface IDoctorService
    {
        Task<List<DoctorResponse>> GetAllDoctors();
        Task<DoctorResponse?> GetDoctorById(int id);
        Task<List<DoctorResponse>> GetDoctorsBySpecialty(string specialty);
        Task<(bool Success, string Message, DoctorResponse? Doctor)> CreateDoctor(CreateDoctorRequest request);
        Task<(bool Success, string Message, DoctorResponse? Doctor)> UpdateDoctor(int id, UpdateDoctorRequest request);
        Task<(bool Success, string Message)> DeleteDoctor(int id);
    }

    public class DoctorService : IDoctorService
    {
        private readonly ClinicDbContext _db;

        public DoctorService(ClinicDbContext db)
        {
            _db = db;
        }

        public async Task<List<DoctorResponse>> GetAllDoctors()
        {
            return await _db.Doctors
                .AsNoTracking()
                .Include(d => d.User)
                .Where(d => d.IsActive)
                .OrderBy(d => d.User.FullName)
                .Select(d => ToResponse(d))
                .ToListAsync();
        }

        public async Task<DoctorResponse?> GetDoctorById(int id)
        {
            var doctor = await _db.Doctors
                .AsNoTracking()
                .Include(d => d.User)
                .FirstOrDefaultAsync(d => d.DoctorId == id);

            return doctor is null ? null : ToResponse(doctor);
        }

        public async Task<List<DoctorResponse>> GetDoctorsBySpecialty(string specialty)
        {
            return await _db.Doctors
                .AsNoTracking()
                .Include(d => d.User)
                .Where(d => d.IsActive && d.Specialty.ToLower() == specialty.ToLower())
                .OrderBy(d => d.User.FullName)
                .Select(d => ToResponse(d))
                .ToListAsync();
        }

        public async Task<(bool Success, string Message, DoctorResponse? Doctor)> CreateDoctor(CreateDoctorRequest request)
        {
            var userExists = await _db.Users.AnyAsync(u => u.UserId == request.UserId && u.Role == "Doctor");
            if (!userExists)
                return (false, "User not found or user is not assigned the Doctor role.", null);

            var alreadyHasProfile = await _db.Doctors.AnyAsync(d => d.UserId == request.UserId);
            if (alreadyHasProfile)
                return (false, "A doctor profile already exists for this user.", null);

            var licenseInUse = await _db.Doctors.AnyAsync(d => d.LicenseNumber == request.LicenseNumber);
            if (licenseInUse)
                return (false, "License number is already registered.", null);

            var doctor = new Doctor
            {
                UserId          = request.UserId,
                Specialty       = request.Specialty,
                LicenseNumber   = request.LicenseNumber,
                Bio             = request.Bio,
                ConsultationFee = request.ConsultationFee,
                IsActive        = true
            };

            _db.Doctors.Add(doctor);
            await _db.SaveChangesAsync();

            await _db.Entry(doctor).Reference(d => d.User).LoadAsync();
            return (true, "Doctor profile created.", ToResponse(doctor));
        }

        public async Task<(bool Success, string Message, DoctorResponse? Doctor)> UpdateDoctor(int id, UpdateDoctorRequest request)
        {
            var doctor = await _db.Doctors
                .Include(d => d.User)
                .FirstOrDefaultAsync(d => d.DoctorId == id);

            if (doctor is null)
                return (false, "Doctor not found.", null);

            if (request.LicenseNumber is not null && request.LicenseNumber != doctor.LicenseNumber)
            {
                var licenseInUse = await _db.Doctors.AnyAsync(d => d.LicenseNumber == request.LicenseNumber);
                if (licenseInUse)
                    return (false, "License number is already registered.", null);
                doctor.LicenseNumber = request.LicenseNumber;
            }

            if (request.FullName is not null)    doctor.User.FullName     = request.FullName;
            if (request.Phone is not null)        doctor.User.Phone        = request.Phone;
            if (request.Specialty is not null)    doctor.Specialty         = request.Specialty;
            if (request.Bio is not null)          doctor.Bio               = request.Bio;
            if (request.ConsultationFee.HasValue) doctor.ConsultationFee   = request.ConsultationFee.Value;

            doctor.User.UpdatedAt = DateTime.UtcNow;

            await _db.SaveChangesAsync();
            return (true, "Doctor updated.", ToResponse(doctor));
        }

        public async Task<(bool Success, string Message)> DeleteDoctor(int id)
        {
            var doctor = await _db.Doctors.FirstOrDefaultAsync(d => d.DoctorId == id);

            if (doctor is null)
                return (false, "Doctor not found.");

            if (!doctor.IsActive)
                return (false, "Doctor is already inactive.");

            doctor.IsActive = false;
            await _db.SaveChangesAsync();
            return (true, "Doctor deactivated.");
        }

        private static DoctorResponse ToResponse(Doctor d) => new()
        {
            DoctorId        = d.DoctorId,
            UserId          = d.UserId,
            FullName        = d.User.FullName,
            Email           = d.User.Email,
            Phone           = d.User.Phone,
            Specialty       = d.Specialty,
            LicenseNumber   = d.LicenseNumber,
            Bio             = d.Bio,
            ConsultationFee = d.ConsultationFee,
            IsActive        = d.IsActive
        };
    }
}
