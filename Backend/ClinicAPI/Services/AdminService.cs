using ClinicAPI.Data;
using ClinicAPI.Models;
using ClinicAPI.Models.DTOs;
using Microsoft.EntityFrameworkCore;

namespace ClinicAPI.Services
{
    public interface IAdminService
    {
        Task<ClinicSettingsResponse> GetClinicSettings();
        Task<ClinicSettingsResponse> UpdateClinicSettings(ClinicSettingsRequest request);
        Task<AppointmentStatsResponse> GetAppointmentStats();
        Task<PatientStatsResponse> GetPatientStats();
        Task<DoctorStatsResponse> GetDoctorStats();
    }

    public class AdminService : IAdminService
    {
        private readonly ClinicDbContext _db;

        public AdminService(ClinicDbContext db)
        {
            _db = db;
        }

        public async Task<ClinicSettingsResponse> GetClinicSettings()
        {
            var settings = await GetOrCreateSettings();
            return ToSettingsResponse(settings);
        }

        public async Task<ClinicSettingsResponse> UpdateClinicSettings(ClinicSettingsRequest request)
        {
            var settings = await GetOrCreateSettings();

            if (request.ClinicName  is not null) settings.ClinicName    = request.ClinicName;
            if (request.Phone       is not null) settings.ClinicPhone   = request.Phone;
            if (request.Email       is not null) settings.ClinicEmail   = request.Email;
            if (request.Address     is not null) settings.ClinicAddress = request.Address;
            if (request.OpenTime    is not null) settings.OpenTime      = request.OpenTime.Value;
            if (request.CloseTime   is not null) settings.CloseTime     = request.CloseTime.Value;

            settings.UpdatedAt = DateTime.UtcNow;
            await _db.SaveChangesAsync();

            return ToSettingsResponse(settings);
        }

        public async Task<AppointmentStatsResponse> GetAppointmentStats()
        {
            // Single round-trip: group by status in the database
            var groups = await _db.Appointments
                .GroupBy(a => a.Status)
                .Select(g => new { Status = g.Key, Count = g.Count() })
                .ToListAsync();

            var lookup = groups.ToDictionary(g => g.Status, g => g.Count);

            return new AppointmentStatsResponse
            {
                TotalAppointments = lookup.Values.Sum(),
                Scheduled         = lookup.GetValueOrDefault("Scheduled"),
                Completed         = lookup.GetValueOrDefault("Completed"),
                Cancelled         = lookup.GetValueOrDefault("Cancelled"),
                NoShow            = lookup.GetValueOrDefault("NoShow")
            };
        }

        public async Task<PatientStatsResponse> GetPatientStats()
        {
            var now = DateTime.UtcNow;
            var monthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);

            // Run both counts in a single query via projection
            var stats = await _db.Patients
                .GroupBy(_ => 1)
                .Select(g => new
                {
                    Total        = g.Count(),
                    NewThisMonth = g.Count(p => p.User.CreatedAt >= monthStart)
                })
                .FirstOrDefaultAsync();

            return new PatientStatsResponse
            {
                TotalPatients = stats?.Total        ?? 0,
                NewThisMonth  = stats?.NewThisMonth ?? 0
            };
        }

        public async Task<DoctorStatsResponse> GetDoctorStats()
        {
            var stats = await _db.Doctors
                .GroupBy(_ => 1)
                .Select(g => new
                {
                    Total  = g.Count(),
                    Active = g.Count(d => d.IsActive)
                })
                .FirstOrDefaultAsync();

            return new DoctorStatsResponse
            {
                TotalDoctors  = stats?.Total  ?? 0,
                ActiveDoctors = stats?.Active ?? 0
            };
        }

        // ── Helpers ───────────────────────────────────────────────────────────────

        // Settings table always holds exactly one row (Id = 1). Create it on first access.
        private async Task<ClinicSettings> GetOrCreateSettings()
        {
            var settings = await _db.ClinicSettings.FirstOrDefaultAsync();

            if (settings is null)
            {
                settings = new ClinicSettings { Id = 1 };
                _db.ClinicSettings.Add(settings);
                await _db.SaveChangesAsync();
            }

            return settings;
        }

        private static ClinicSettingsResponse ToSettingsResponse(ClinicSettings s) => new()
        {
            ClinicName    = s.ClinicName,
            ClinicPhone   = s.ClinicPhone,
            ClinicEmail   = s.ClinicEmail,
            ClinicAddress = s.ClinicAddress,
            OpenTime      = s.OpenTime.ToString("HH:mm"),
            CloseTime     = s.CloseTime.ToString("HH:mm"),
            UpdatedAt     = s.UpdatedAt
        };
    }
}
