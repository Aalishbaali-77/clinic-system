using ClinicAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace ClinicAPI.Data
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(ClinicDbContext db)
        {
            await SeedClinicSettingsAsync(db);
            await SeedAdminAsync(db);
            await SeedDoctorsAsync(db);
            await SeedPatientsAsync(db);
            await SeedAppointmentsAsync(db);
            await SeedPrescriptionsAsync(db);
        }

        // ── 1. Clinic settings ─────────────────────────────────────────────────────
        private static async Task SeedClinicSettingsAsync(ClinicDbContext db)
        {
            if (await db.ClinicSettings.AnyAsync()) return;

            db.ClinicSettings.Add(new ClinicSettings
            {
                Id            = 1,
                ClinicName    = "City Care Clinic",
                ClinicPhone   = "555-0000",
                ClinicEmail   = "contact@citycareclinic.com",
                ClinicAddress = "123 Main Street, Springfield",
                OpenTime      = new TimeOnly(9, 0),
                CloseTime     = new TimeOnly(17, 0),
                UpdatedAt     = DateTime.UtcNow
            });
            await db.SaveChangesAsync();
        }

        // ── 2. Admin user ──────────────────────────────────────────────────────────
        private static async Task SeedAdminAsync(ClinicDbContext db)
        {
            if (await db.Users.AnyAsync(u => u.Email == "admin@clinic.com")) return;

            db.Users.Add(new User
            {
                FullName     = "System Administrator",
                Email        = "admin@clinic.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Phone        = "555-0001",
                Role         = "Admin",
                CreatedAt    = DateTime.UtcNow,
                UpdatedAt    = DateTime.UtcNow
            });
            await db.SaveChangesAsync();
        }

        // ── 3. Doctors ─────────────────────────────────────────────────────────────
        private static async Task SeedDoctorsAsync(ClinicDbContext db)
        {
            if (await db.Doctors.AnyAsync()) return;

            var hash = BCrypt.Net.BCrypt.HashPassword("Doctor@123");

            var seeds = new[]
            {
                new { Name = "Dr. Sarah Johnson",   Email = "sarah.johnson@clinic.com",   Phone = "555-0101", Specialty = "Cardiologist",         License = "LIC-CARD-001", Bio = "Specialist in heart diseases with 12 years of experience.",         Fee = 200m },
                new { Name = "Dr. Michael Chen",    Email = "michael.chen@clinic.com",    Phone = "555-0102", Specialty = "Cardiologist",         License = "LIC-CARD-002", Bio = "Interventional cardiologist focused on preventive care.",             Fee = 220m },
                new { Name = "Dr. Emily Williams",  Email = "emily.williams@clinic.com",  Phone = "555-0103", Specialty = "General Practitioner", License = "LIC-GP-001",   Bio = "Primary care physician with a patient-first approach.",              Fee = 100m },
                new { Name = "Dr. James Anderson",  Email = "james.anderson@clinic.com",  Phone = "555-0104", Specialty = "General Practitioner", License = "LIC-GP-002",   Bio = "Family medicine specialist offering comprehensive care.",             Fee = 90m  },
                new { Name = "Dr. Sophia Martinez", Email = "sophia.martinez@clinic.com", Phone = "555-0105", Specialty = "Dermatologist",        License = "LIC-DERM-001", Bio = "Expert in skin conditions, cosmetic and medical dermatology.",       Fee = 150m },
                new { Name = "Dr. Liam Thompson",   Email = "liam.thompson@clinic.com",   Phone = "555-0106", Specialty = "Dermatologist",        License = "LIC-DERM-002", Bio = "Pediatric and adult dermatologist with a focus on eczema and acne.", Fee = 160m },
                new { Name = "Dr. Olivia Brown",    Email = "olivia.brown@clinic.com",    Phone = "555-0107", Specialty = "Orthopedic",           License = "LIC-ORTH-001", Bio = "Sports medicine and orthopedic surgery specialist.",                 Fee = 180m },
                new { Name = "Dr. Noah Davis",      Email = "noah.davis@clinic.com",      Phone = "555-0108", Specialty = "Orthopedic",           License = "LIC-ORTH-002", Bio = "Joint replacement and spine surgery expert.",                        Fee = 190m },
                new { Name = "Dr. Ava Wilson",      Email = "ava.wilson@clinic.com",      Phone = "555-0109", Specialty = "Pediatrician",         License = "LIC-PED-001",  Bio = "Dedicated to the health and wellbeing of children from birth.",      Fee = 120m },
                new { Name = "Dr. Ethan Garcia",    Email = "ethan.garcia@clinic.com",    Phone = "555-0110", Specialty = "Pediatrician",         License = "LIC-PED-002",  Bio = "Pediatric care specialist with expertise in childhood development.",  Fee = 130m },
            };

            foreach (var s in seeds)
            {
                var user = new User
                {
                    FullName     = s.Name,
                    Email        = s.Email,
                    PasswordHash = hash,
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

        // ── 4. Patients ────────────────────────────────────────────────────────────
        private static async Task SeedPatientsAsync(ClinicDbContext db)
        {
            if (await db.Patients.AnyAsync()) return;

            var hash = BCrypt.Net.BCrypt.HashPassword("Patient@123");
            var now  = DateTime.UtcNow;

            // MonthsAgo controls User.CreatedAt so GetPatientStats "new this month"
            // reflects a realistic split: patients 0-4 joined this month, 5-9 are older.
            var seeds = new[]
            {
                new { Name = "Alice Turner",  Email = "alice.turner@email.com",  Phone = "555-1001", Dob = new DateOnly(1990,  3, 15), Gender = "Female", Blood = "A+",  Allergies = (string?)"Penicillin",  History = "Hypertension diagnosed 2018.",         MonthsAgo = 0  },
                new { Name = "Bob Martinez",  Email = "bob.martinez@email.com",  Phone = "555-1002", Dob = new DateOnly(1985,  7, 22), Gender = "Male",   Blood = "O+",  Allergies = (string?)null,           History = "No significant medical history.",      MonthsAgo = 0  },
                new { Name = "Carol White",   Email = "carol.white@email.com",   Phone = "555-1003", Dob = new DateOnly(1978, 11,  8), Gender = "Female", Blood = "B+",  Allergies = (string?)"Aspirin",      History = "Type 2 diabetes, diet-managed.",       MonthsAgo = 0  },
                new { Name = "David Lee",     Email = "david.lee@email.com",     Phone = "555-1004", Dob = new DateOnly(1995,  4, 30), Gender = "Male",   Blood = "AB-", Allergies = (string?)null,           History = "Seasonal allergic rhinitis.",          MonthsAgo = 0  },
                new { Name = "Emma Davis",    Email = "emma.davis@email.com",    Phone = "555-1005", Dob = new DateOnly(2000,  9, 12), Gender = "Female", Blood = "O-",  Allergies = (string?)"Latex",        History = "Asthma, well-controlled on inhaler.", MonthsAgo = 0  },
                new { Name = "Frank Wilson",  Email = "frank.wilson@email.com",  Phone = "555-1006", Dob = new DateOnly(1970,  1, 25), Gender = "Male",   Blood = "A-",  Allergies = (string?)null,           History = "Hyperlipidemia, on statin therapy.",  MonthsAgo = 3  },
                new { Name = "Grace Kim",     Email = "grace.kim@email.com",     Phone = "555-1007", Dob = new DateOnly(1988,  6,  3), Gender = "Female", Blood = "B-",  Allergies = (string?)"Sulfa drugs",  History = "Eczema since childhood.",              MonthsAgo = 4  },
                new { Name = "Henry Brown",   Email = "henry.brown@email.com",   Phone = "555-1008", Dob = new DateOnly(1965, 12, 17), Gender = "Male",   Blood = "AB+", Allergies = (string?)null,           History = "Knee osteoarthritis, post-surgery.",  MonthsAgo = 6  },
                new { Name = "Isla Johnson",  Email = "isla.johnson@email.com",  Phone = "555-1009", Dob = new DateOnly(1998,  8,  9), Gender = "Female", Blood = "O+",  Allergies = (string?)"Peanuts",      History = "Food allergy — carries EpiPen.",      MonthsAgo = 8  },
                new { Name = "Jake Thompson", Email = "jake.thompson@email.com", Phone = "555-1010", Dob = new DateOnly(1982,  2, 28), Gender = "Male",   Blood = "A+",  Allergies = (string?)null,           History = "GERD, managed with medication.",       MonthsAgo = 12 },
            };

            foreach (var s in seeds)
            {
                var createdAt = now.AddMonths(-s.MonthsAgo);
                var user = new User
                {
                    FullName     = s.Name,
                    Email        = s.Email,
                    PasswordHash = hash,
                    Phone        = s.Phone,
                    Role         = "Patient",
                    CreatedAt    = createdAt,
                    UpdatedAt    = createdAt
                };
                db.Users.Add(user);
                await db.SaveChangesAsync();

                db.Patients.Add(new Patient
                {
                    UserId         = user.UserId,
                    DateOfBirth    = s.Dob,
                    Gender         = s.Gender,
                    BloodType      = s.Blood,
                    Allergies      = s.Allergies,
                    MedicalHistory = s.History
                });
            }
            await db.SaveChangesAsync();
        }

        // ── 5. Appointments ────────────────────────────────────────────────────────
        private static async Task SeedAppointmentsAsync(ClinicDbContext db)
        {
            if (await db.Appointments.AnyAsync()) return;

            var doctors  = await db.Doctors.OrderBy(d => d.DoctorId).ToListAsync();
            var patients = await db.Patients.OrderBy(p => p.PatientId).ToListAsync();

            if (doctors.Count < 10 || patients.Count < 10) return;

            var today = DateOnly.FromDateTime(DateTime.UtcNow);

            // Value tuples: (patient index, doctor index, days from today, slot time, status)
            // Constraint: no two rows share the same (doctorIdx, daysOffset, time).
            (int P, int D, int Days, TimeOnly Time, string Status)[] seeds =
            [
                // 10 Completed — past dates; each gets a prescription in step 6
                (0, 0, -14, new TimeOnly( 9,  0), "Completed"),
                (1, 2, -12, new TimeOnly(10,  0), "Completed"),
                (2, 4, -10, new TimeOnly(11,  0), "Completed"),
                (3, 6,  -9, new TimeOnly(14,  0), "Completed"),
                (4, 8,  -8, new TimeOnly( 9, 30), "Completed"),
                (5, 1,  -7, new TimeOnly(10, 30), "Completed"),
                (6, 3,  -5, new TimeOnly(15,  0), "Completed"),
                (7, 5,  -4, new TimeOnly(11, 30), "Completed"),
                (8, 7,  -3, new TimeOnly(14, 30), "Completed"),
                (9, 9,  -2, new TimeOnly(12,  0), "Completed"),

                // 6 Scheduled — next two weeks
                (0, 2,  +1, new TimeOnly( 9,  0), "Scheduled"),
                (1, 4,  +2, new TimeOnly(10, 30), "Scheduled"),
                (2, 6,  +3, new TimeOnly(14,  0), "Scheduled"),
                (3, 0,  +5, new TimeOnly(11,  0), "Scheduled"),
                (4, 3,  +7, new TimeOnly(15, 30), "Scheduled"),
                (5, 7, +10, new TimeOnly( 9, 30), "Scheduled"),

                // 4 Cancelled — mix of past and future
                (6, 1,  -6, new TimeOnly(12, 30), "Cancelled"),
                (7, 3, -13, new TimeOnly(16,  0), "Cancelled"),
                (8, 9,  +4, new TimeOnly(10,  0), "Cancelled"),
                (9, 8,  +8, new TimeOnly(14, 30), "Cancelled"),
            ];

            foreach (var s in seeds)
            {
                db.Appointments.Add(new Appointment
                {
                    PatientId       = patients[s.P].PatientId,
                    DoctorId        = doctors[s.D].DoctorId,
                    AppointmentDate = today.AddDays(s.Days),
                    AppointmentTime = s.Time,
                    Status          = s.Status,
                    CreatedAt       = DateTime.UtcNow,
                    UpdatedAt       = DateTime.UtcNow
                });
            }
            await db.SaveChangesAsync();
        }

        // ── 6. Prescriptions ───────────────────────────────────────────────────────
        private static async Task SeedPrescriptionsAsync(ClinicDbContext db)
        {
            if (await db.Prescriptions.AnyAsync()) return;

            // One prescription per completed appointment, ordered by AppointmentId
            var completed = await db.Appointments
                .Where(a => a.Status == "Completed")
                .OrderBy(a => a.AppointmentId)
                .ToListAsync();

            if (completed.Count < 10) return;

            var seeds = new[]
            {
                new { Medication = "Lisinopril",          Dosage = "10mg",   Frequency = "Once daily",        Duration = "30 days", ExpiryDays = 60  },
                new { Medication = "Metformin",            Dosage = "500mg",  Frequency = "Twice daily",       Duration = "60 days", ExpiryDays = 90  },
                new { Medication = "Amoxicillin",          Dosage = "250mg",  Frequency = "Three times daily", Duration = "7 days",  ExpiryDays = 30  },
                new { Medication = "Ibuprofen",            Dosage = "400mg",  Frequency = "As needed",         Duration = "14 days", ExpiryDays = 30  },
                new { Medication = "Hydrocortisone cream", Dosage = "1%",     Frequency = "Twice daily",       Duration = "14 days", ExpiryDays = 30  },
                new { Medication = "Salbutamol inhaler",   Dosage = "100mcg", Frequency = "As needed",         Duration = "30 days", ExpiryDays = 90  },
                new { Medication = "Naproxen",             Dosage = "250mg",  Frequency = "Twice daily",       Duration = "10 days", ExpiryDays = 30  },
                new { Medication = "Omeprazole",           Dosage = "20mg",   Frequency = "Once daily",        Duration = "28 days", ExpiryDays = 60  },
                new { Medication = "Atorvastatin",         Dosage = "20mg",   Frequency = "Once daily",        Duration = "90 days", ExpiryDays = 120 },
                new { Medication = "Cetirizine",           Dosage = "10mg",   Frequency = "Once daily",        Duration = "30 days", ExpiryDays = 60  },
            };

            for (var i = 0; i < seeds.Length; i++)
            {
                var appt = completed[i];
                var seed = seeds[i];

                db.Prescriptions.Add(new Prescription
                {
                    AppointmentId = appt.AppointmentId,
                    PatientId     = appt.PatientId,
                    DoctorId      = appt.DoctorId,
                    Medication    = seed.Medication,
                    Dosage        = seed.Dosage,
                    Frequency     = seed.Frequency,
                    Duration      = seed.Duration,
                    CreatedAt     = DateTime.UtcNow,
                    ExpiryDate    = DateTime.UtcNow.AddDays(seed.ExpiryDays)
                });
            }
            await db.SaveChangesAsync();
        }
    }
}
