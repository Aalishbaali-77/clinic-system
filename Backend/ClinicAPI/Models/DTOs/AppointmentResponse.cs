namespace ClinicAPI.Models.DTOs
{
    public class AppointmentResponse
    {
        public int AppointmentId { get; set; }
        public int DoctorId { get; set; }
        public string DoctorName { get; set; } = string.Empty;
        public int PatientId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public DateOnly AppointmentDate { get; set; }
        public TimeOnly AppointmentTime { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? ConsultationNotes { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
