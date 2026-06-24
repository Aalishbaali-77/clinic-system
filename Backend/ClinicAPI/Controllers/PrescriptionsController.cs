using System.Security.Claims;
using ClinicAPI.Models.DTOs;
using ClinicAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ClinicAPI.Controllers
{
    [ApiController]
    [Route("api/prescriptions")]
    [Authorize]
    public class PrescriptionsController : ControllerBase
    {
        private readonly IPrescriptionService _prescriptionService;

        public PrescriptionsController(IPrescriptionService prescriptionService)
        {
            _prescriptionService = prescriptionService;
        }

        // GET /api/prescriptions
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var (userId, role) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var prescriptions = await _prescriptionService.GetUserPrescriptions(userId.Value, role!);
            return Ok(prescriptions);
        }

        // GET /api/prescriptions/{id}
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var (userId, role) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var prescription = await _prescriptionService.GetPrescriptionById(id, userId.Value, role!);
            return prescription is null
                ? NotFound(new { message = "Prescription not found or access denied." })
                : Ok(prescription);
        }

        // POST /api/prescriptions — Doctor only
        [Authorize(Roles = "Doctor")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreatePrescriptionRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var (userId, _) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var (success, message, prescription) = await _prescriptionService.CreatePrescription(userId.Value, request);

            if (!success)
                return BadRequest(new { message });

            return CreatedAtAction(nameof(GetById), new { id = prescription!.PrescriptionId }, prescription);
        }

        // GET /api/appointments/{appointmentId}/prescriptions
        // Absolute route overrides the class-level [Route] prefix
        [HttpGet("/api/appointments/{appointmentId:int}/prescriptions")]
        public async Task<IActionResult> GetByAppointment(int appointmentId)
        {
            var (userId, role) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var (found, authorized, prescriptions) =
                await _prescriptionService.GetAppointmentPrescriptions(appointmentId, userId.Value, role!);

            if (!found)      return NotFound(new { message = "Appointment not found." });
            if (!authorized) return Forbid();

            return Ok(prescriptions);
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
