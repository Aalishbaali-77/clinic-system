using System.ComponentModel.DataAnnotations;

namespace ClinicAPI.Models.DTOs
{
    public class UpdateDoctorRequest
    {
        [MaxLength(100)]
        public string? FullName { get; set; }

        [MaxLength(20)]
        public string? Phone { get; set; }

        [MaxLength(100)]
        public string? Specialty { get; set; }

        [MaxLength(50)]
        public string? LicenseNumber { get; set; }

        public string? Bio { get; set; }

        [Range(0, 99999.99)]
        public decimal? ConsultationFee { get; set; }
    }
}
