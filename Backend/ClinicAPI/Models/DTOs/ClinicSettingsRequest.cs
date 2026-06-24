using System.ComponentModel.DataAnnotations;

namespace ClinicAPI.Models.DTOs
{
    public class ClinicSettingsRequest
    {
        [MaxLength(150)]
        public string? ClinicName { get; set; }

        [MaxLength(20)]
        public string? Phone { get; set; }

        [EmailAddress, MaxLength(150)]
        public string? Email { get; set; }

        [MaxLength(500)]
        public string? Address { get; set; }

        public TimeOnly? OpenTime { get; set; }

        public TimeOnly? CloseTime { get; set; }
    }
}
