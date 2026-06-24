using System.Text.Json;
using ClinicAPI.Data;
using ClinicAPI.Models;
using ClinicAPI.Models.DTOs;
using Microsoft.EntityFrameworkCore;

namespace ClinicAPI.Services
{
    public interface IPatientService
    {
        Task<PatientProfileResponse?> GetPatientProfile(int patientId, int callerId, string role);
        Task<(bool Success, string Message, PatientProfileResponse? Profile)> UpdatePatientProfile(
            int patientId, int callerId, string role, UpdatePatientRequest request);
        Task<(bool Found, bool Authorized, List<MedicalHistoryEntry> Entries)> GetMedicalHistory(
            int patientId, int callerId, string role);
        Task<(bool Found, bool Authorized, string Message)> AddMedicalHistoryEntry(
            int patientId, int callerId, string role, string entry);
    }

    public class PatientService : IPatientService
    {
        private readonly ClinicDbContext _db;

        public PatientService(ClinicDbContext db)
        {
            _db = db;
        }

        public async Task<PatientProfileResponse?> GetPatientProfile(int patientId, int callerId, string role)
        {
            var patient = await _db.Patients
                .AsNoTracking()
                .Include(p => p.User)
                .FirstOrDefaultAsync(p => p.PatientId == patientId);

            if (patient is null)
                return null;

            // Patients may only view their own profile
            if (role == "Patient" && patient.UserId != callerId)
                return null;

            return ToProfileResponse(patient);
        }

        public async Task<(bool Success, string Message, PatientProfileResponse? Profile)> UpdatePatientProfile(
            int patientId, int callerId, string role, UpdatePatientRequest request)
        {
            var patient = await _db.Patients
                .Include(p => p.User)
                .FirstOrDefaultAsync(p => p.PatientId == patientId);

            if (patient is null)
                return (false, "Patient not found.", null);

            // Only the patient themselves or an admin may update
            if (role == "Patient" && patient.UserId != callerId)
                return (false, "You can only update your own profile.", null);

            if (role == "Doctor")
                return (false, "Doctors are not permitted to update patient profiles.", null);

            if (request.DateOfBirth is not null) patient.DateOfBirth  = request.DateOfBirth;
            if (request.Gender      is not null) patient.Gender        = request.Gender;
            if (request.BloodType   is not null) patient.BloodType     = request.BloodType;
            if (request.Allergies   is not null) patient.Allergies     = request.Allergies;
            if (request.MedicalHistory is not null) patient.MedicalHistory = request.MedicalHistory;

            await _db.SaveChangesAsync();
            return (true, "Profile updated.", ToProfileResponse(patient));
        }

        public async Task<(bool Found, bool Authorized, List<MedicalHistoryEntry> Entries)> GetMedicalHistory(
            int patientId, int callerId, string role)
        {
            var patient = await _db.Patients
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.PatientId == patientId);

            if (patient is null)
                return (false, false, []);

            if (role == "Patient" && patient.UserId != callerId)
                return (true, false, []);

            var entries = DeserializeHistory(patient.MedicalHistory);
            return (true, true, entries);
        }

        public async Task<(bool Found, bool Authorized, string Message)> AddMedicalHistoryEntry(
            int patientId, int callerId, string role, string entry)
        {
            var patient = await _db.Patients
                .FirstOrDefaultAsync(p => p.PatientId == patientId);

            if (patient is null)
                return (false, false, "Patient not found.");

            if (role == "Patient" && patient.UserId != callerId)
                return (true, false, "You can only update your own medical history.");

            var entries = DeserializeHistory(patient.MedicalHistory);
            entries.Add(new MedicalHistoryEntry { Entry = entry, AddedAt = DateTime.UtcNow });
            patient.MedicalHistory = JsonSerializer.Serialize(entries);

            await _db.SaveChangesAsync();
            return (true, true, "Medical history entry added.");
        }

        // ── Helpers ───────────────────────────────────────────────────────────────

        private static List<MedicalHistoryEntry> DeserializeHistory(string? raw)
        {
            if (string.IsNullOrWhiteSpace(raw))
                return [];

            try
            {
                return JsonSerializer.Deserialize<List<MedicalHistoryEntry>>(raw) ?? [];
            }
            catch (JsonException)
            {
                // Legacy plain-text value — wrap it as a single entry
                return [new MedicalHistoryEntry { Entry = raw, AddedAt = DateTime.MinValue }];
            }
        }

        private static PatientProfileResponse ToProfileResponse(Patient p) => new()
        {
            PatientId   = p.PatientId,
            UserId      = p.UserId,
            FullName    = p.User.FullName,
            Email       = p.User.Email,
            Phone       = p.User.Phone,
            DateOfBirth = p.DateOfBirth,
            Gender      = p.Gender,
            BloodType   = p.BloodType,
            Allergies   = p.Allergies
        };
    }
}
