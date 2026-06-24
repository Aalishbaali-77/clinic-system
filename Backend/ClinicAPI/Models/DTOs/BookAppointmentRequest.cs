using System.ComponentModel.DataAnnotations;

namespace ClinicAPI.Models.DTOs
{
    public class BookAppointmentRequest
    {
        [Required]
        public int DoctorId { get; set; }

        [Required]
        public DateOnly AppointmentDate { get; set; }

        [Required]
        public TimeOnly AppointmentTime { get; set; }
    }
}
