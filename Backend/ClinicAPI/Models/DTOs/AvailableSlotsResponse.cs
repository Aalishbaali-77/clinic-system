namespace ClinicAPI.Models.DTOs
{
    public class AvailableSlotsResponse
    {
        public int DoctorId { get; set; }
        public string Date { get; set; } = string.Empty;
        public List<string> AvailableSlots { get; set; } = [];
    }
}
