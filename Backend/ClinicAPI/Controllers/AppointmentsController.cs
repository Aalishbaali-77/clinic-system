using System.Security.Claims;
using ClinicAPI.Models.DTOs;
using ClinicAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ClinicAPI.Controllers
{
    [ApiController]
    [Route("api/appointments")]
    [Authorize]
    public class AppointmentsController : ControllerBase
    {
        private readonly IAppointmentService _appointmentService;
        private readonly ISlotService _slotService;

        public AppointmentsController(IAppointmentService appointmentService, ISlotService slotService)
        {
            _appointmentService = appointmentService;
            _slotService = slotService;
        }

        // GET /api/appointments/available-slots?doctorId=1&date=2026-07-15
        [AllowAnonymous]
        [HttpGet("available-slots")]
        public async Task<IActionResult> GetAvailableSlots([FromQuery] int doctorId, [FromQuery] string date)
        {
            if (!DateOnly.TryParseExact(date, "yyyy-MM-dd", out var parsedDate))
                return BadRequest(new { message = "Invalid date format. Use yyyy-MM-dd." });

            var (doctorExists, slots) = await _slotService.GetAvailableSlots(doctorId, parsedDate);

            if (!doctorExists)
                return NotFound(new { message = "Doctor not found or is inactive." });

            return Ok(new AvailableSlotsResponse
            {
                DoctorId       = doctorId,
                Date           = date,
                AvailableSlots = slots.Select(t => t.ToString("HH:mm")).ToList()
            });
        }

        // GET /api/appointments
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var (userId, role) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var appointments = await _appointmentService.GetUserAppointments(userId.Value, role!);
            return Ok(appointments);
        }

        // GET /api/appointments/{id}
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var (userId, role) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var appointment = await _appointmentService.GetAppointmentById(id, userId.Value, role!);
            return appointment is null
                ? NotFound(new { message = "Appointment not found or access denied." })
                : Ok(appointment);
        }

        // POST /api/appointments
        [HttpPost]
        public async Task<IActionResult> Book([FromBody] BookAppointmentRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var (userId, _) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var (success, message, appointment) = await _appointmentService.BookAppointment(userId.Value, request);

            if (!success)
                return BadRequest(new { message });

            return CreatedAtAction(nameof(GetById), new { id = appointment!.AppointmentId }, appointment);
        }

        // PUT /api/appointments/{id}  — Doctor or Admin only
        [Authorize(Roles = "Doctor,Admin")]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateAppointmentRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var (userId, role) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var (success, message, appointment) = await _appointmentService.UpdateAppointment(id, userId.Value, role!, request);

            if (!success)
                return BadRequest(new { message });

            return Ok(appointment);
        }

        // DELETE /api/appointments/{id}
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Cancel(int id)
        {
            var (userId, role) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var (success, message) = await _appointmentService.CancelAppointment(id, userId.Value, role!);

            if (!success)
                return BadRequest(new { message });

            return Ok(new { message });
        }

        // ── Helpers ───────────────────────────────────────────────────────────────

        private (int? UserId, string? Role) GetCallerIdentity()
        {
            var userIdClaim = User.FindFirstValue("UserId")
                              ?? User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out var userId))
                return (null, null);

            var role = User.FindFirstValue(ClaimTypes.Role);
            return (userId, role);
        }
    }
}
