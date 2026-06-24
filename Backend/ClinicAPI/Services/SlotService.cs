using ClinicAPI.Data;
using Microsoft.EntityFrameworkCore;

namespace ClinicAPI.Services
{
    public interface ISlotService
    {
        Task<(bool DoctorExists, List<TimeOnly> Slots)> GetAvailableSlots(int doctorId, DateOnly date);
    }

    public class SlotService : ISlotService
    {
        // Default clinic schedule constants
        private static readonly TimeOnly ClinicOpen  = new(9, 0);
        private static readonly TimeOnly ClinicClose = new(17, 0);
        private static readonly TimeOnly LunchStart  = new(13, 0);
        private static readonly TimeOnly LunchEnd    = new(14, 0);
        private const int SlotMinutes = 30;

        private readonly ClinicDbContext _db;

        public SlotService(ClinicDbContext db)
        {
            _db = db;
        }

        public async Task<(bool DoctorExists, List<TimeOnly> Slots)> GetAvailableSlots(int doctorId, DateOnly date)
        {
            var doctorExists = await _db.Doctors.AnyAsync(d => d.DoctorId == doctorId && d.IsActive);
            if (!doctorExists)
                return (false, []);

            // All non-cancelled appointments for this doctor on this date
            var bookedTimes = (await _db.Appointments
                .Where(a => a.DoctorId        == doctorId &&
                            a.AppointmentDate == date     &&
                            a.Status          != "Cancelled")
                .Select(a => a.AppointmentTime)
                .ToListAsync())
                .ToHashSet();

            var available = GenerateSlots()
                .Where(slot => !bookedTimes.Contains(slot))
                .ToList();

            return (true, available);
        }

        // Produces every 30-min slot from 09:00 to 16:30, excluding the lunch break.
        private static IEnumerable<TimeOnly> GenerateSlots()
        {
            var slot = ClinicOpen;

            while (slot.Add(TimeSpan.FromMinutes(SlotMinutes)) <= ClinicClose)
            {
                // Skip slots that fall inside the lunch window
                if (slot < LunchStart || slot >= LunchEnd)
                    yield return slot;

                slot = slot.Add(TimeSpan.FromMinutes(SlotMinutes));
            }
        }
    }
}
