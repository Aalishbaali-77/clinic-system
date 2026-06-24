using System.ComponentModel.DataAnnotations;

namespace ClinicAPI.Models.DTOs
{
    public class MedicalHistoryEntryRequest
    {
        [Required, MaxLength(1000)]
        public string Entry { get; set; } = string.Empty;
    }

    // Internal shape used for JSON storage in the MedicalHistory column
    public class MedicalHistoryEntry
    {
        public string Entry { get; set; } = string.Empty;
        public DateTime AddedAt { get; set; }
    }
}
