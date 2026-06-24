using System.ComponentModel.DataAnnotations;

namespace ClinicAPI.Models.DTOs
{
    public class UpdateAppointmentRequest
    {
        public string? ConsultationNotes { get; set; }

        // Doctor can mark Completed or NoShow; Cancelled is handled via DELETE
        [RegularExpression("^(Completed|NoShow)$", ErrorMessage = "Status must be 'Completed' or 'NoShow'.")]
        public string? Status { get; set; }
    }
}
