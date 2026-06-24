using System.ComponentModel.DataAnnotations;

namespace ClinicAPI.Models.DTOs
{
    public class CreateDoctorRequest
    {
        [Required]
        public int UserId { get; set; }

        [Required, MaxLength(100)]
        public string Specialty { get; set; } = string.Empty;

        [Required, MaxLength(50)]
        public string LicenseNumber { get; set; } = string.Empty;

        public string? Bio { get; set; }

        [Required, Range(0, 99999.99)]
        public decimal ConsultationFee { get; set; }
    }
}
