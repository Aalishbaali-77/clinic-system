using System.ComponentModel.DataAnnotations;

namespace ClinicAPI.Models.DTOs
{
    public class CreatePrescriptionRequest
    {
        [Required]
        public int AppointmentId { get; set; }

        [Required, MaxLength(200)]
        public string Medication { get; set; } = string.Empty;

        [Required, MaxLength(100)]
        public string Dosage { get; set; } = string.Empty;

        [Required, MaxLength(100)]
        public string Frequency { get; set; } = string.Empty;

        [Required, MaxLength(100)]
        public string Duration { get; set; } = string.Empty;

        public DateTime? ExpiryDate { get; set; }
    }
}
