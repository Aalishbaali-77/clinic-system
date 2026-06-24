using ClinicAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace ClinicAPI.Data
{
    public static class DbSeeder
    {
        public static async Task SeedDoctorsAsync(ClinicDbContext db)
        {
            // Seed default clinic settings if none exist
            if (!await db.ClinicSettings.AnyAsync())
            {
                db.ClinicSettings.Add(new ClinicSettings
                {
                    Id            = 1,
                    ClinicName    = "City Health Clinic",
                    ClinicPhone   = "555-0000",
                    ClinicEmail   = "contact@cityhealthclinic.com",
                    ClinicAddress = "123 Main Street, Springfield",
                    OpenTime      = new TimeOnly(9, 0),
                    CloseTime     = new TimeOnly(17, 0),
                    UpdatedAt     = DateTime.UtcNow
                });
                await db.SaveChangesAsync();
            }

            if (await db.Doctors.AnyAsync())
                return;

            var passwordHash = BCrypt.Net.BCrypt.HashPassword("Doctor@123");

            var seeds = new[]
            {
                new { FullName = "Dr. Sarah Johnson",   Email = "sarah.johnson@clinic.com",   Phone = "555-0101", Specialty = "Cardiologist",          License = "LIC-CARD-001", Bio = "Specialist in heart diseases with 12 years of experience.",          Fee = 200m },
                new { FullName = "Dr. Michael Chen",    Email = "michael.chen@clinic.com",    Phone = "555-0102", Specialty = "Cardiologist",          License = "LIC-CARD-002", Bio = "Interventional cardiologist focused on preventive care.",              Fee = 220m },
                new { FullName = "Dr. Emily Williams",  Email = "emily.williams@clinic.com",  Phone = "555-0103", Specialty = "General Practitioner",  License = "LIC-GP-001",   Bio = "Primary care physician with a patient-first approach.",               Fee = 100m },
                new { FullName = "Dr. James Anderson",  Email = "james.anderson@clinic.com",  Phone = "555-0104", Specialty = "General Practitioner",  License = "LIC-GP-002",   Bio = "Family medicine specialist offering comprehensive care.",              Fee = 90m  },
                new { FullName = "Dr. Sophia Martinez", Email = "sophia.martinez@clinic.com", Phone = "555-0105", Specialty = "Dermatologist",         License = "LIC-DERM-001", Bio = "Expert in skin conditions, cosmetic and medical dermatology.",        Fee = 150m },
                new { FullName = "Dr. Liam Thompson",   Email = "liam.thompson@clinic.com",   Phone = "555-0106", Specialty = "Dermatologist",         License = "LIC-DERM-002", Bio = "Pediatric and adult dermatologist with a focus on eczema and acne.",  Fee = 160m },
                new { FullName = "Dr. Olivia Brown",    Email = "olivia.brown@clinic.com",    Phone = "555-0107", Specialty = "Orthopedic",            License = "LIC-ORTH-001", Bio = "Sports medicine and orthopedic surgery specialist.",                  Fee = 180m },
                new { FullName = "Dr. Noah Davis",      Email = "noah.davis@clinic.com",      Phone = "555-0108", Specialty = "Orthopedic",            License = "LIC-ORTH-002", Bio = "Joint replacement and spine surgery expert.",                         Fee = 190m },
                new { FullName = "Dr. Ava Wilson",      Email = "ava.wilson@clinic.com",      Phone = "555-0109", Specialty = "Pediatrician",          License = "LIC-PED-001",  Bio = "Dedicated to the health and wellbeing of children from birth.",       Fee = 120m },
                new { FullName = "Dr. Ethan Garcia",    Email = "ethan.garcia@clinic.com",    Phone = "555-0110", Specialty = "Pediatrician",          License = "LIC-PED-002",  Bio = "Pediatric care specialist with expertise in childhood development.",   Fee = 130m },
            };

            foreach (var s in seeds)
            {
                var user = new User
                {
                    FullName     = s.FullName,
                    Email        = s.Email,
                    PasswordHash = passwordHash,
                    Phone        = s.Phone,
                    Role         = "Doctor",
                    CreatedAt    = DateTime.UtcNow,
                    UpdatedAt    = DateTime.UtcNow
                };

                db.Users.Add(user);
                await db.SaveChangesAsync();

                db.Doctors.Add(new Doctor
                {
                    UserId          = user.UserId,
                    Specialty       = s.Specialty,
                    LicenseNumber   = s.License,
                    Bio             = s.Bio,
                    ConsultationFee = s.Fee,
                    IsActive        = true
                });
            }

            await db.SaveChangesAsync();
        }
    }
}
