namespace ClinicAPI.Models.DTOs
{
    public class UpdatePatientRequest
    {
        public DateOnly? DateOfBirth { get; set; }
        public string? Gender { get; set; }
        public string? BloodType { get; set; }
        public string? Allergies { get; set; }
        public string? MedicalHistory { get; set; }
    }
}
