using System.ComponentModel.DataAnnotations;

namespace ClinicAPI.Models
{
    public class ClinicSettings
    {
        // Singleton row — always Id = 1
        [Key]
        public int Id { get; set; }

        [Required, MaxLength(150)]
        public string ClinicName { get; set; } = "My Clinic";

        [MaxLength(20)]
        public string? ClinicPhone { get; set; }

        [MaxLength(150)]
        public string? ClinicEmail { get; set; }

        [MaxLength(500)]
        public string? ClinicAddress { get; set; }

        public TimeOnly OpenTime { get; set; } = new(9, 0);

        public TimeOnly CloseTime { get; set; } = new(17, 0);

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
