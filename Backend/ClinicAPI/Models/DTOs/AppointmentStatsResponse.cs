namespace ClinicAPI.Models.DTOs
{
    public class AppointmentStatsResponse
    {
        public int TotalAppointments { get; set; }
        public int Scheduled { get; set; }
        public int Completed { get; set; }
        public int Cancelled { get; set; }
        public int NoShow { get; set; }
    }
}
