namespace ClinicAPI.Models.DTOs
{
    public class ClinicSettingsResponse
    {
        public string ClinicName { get; set; } = string.Empty;
        public string? ClinicPhone { get; set; }
        public string? ClinicEmail { get; set; }
        public string? ClinicAddress { get; set; }
        public string OpenTime { get; set; } = string.Empty;
        public string CloseTime { get; set; } = string.Empty;
        public DateTime UpdatedAt { get; set; }
    }
}
