using System.Security.Claims;
using ClinicAPI.Models.DTOs;
using ClinicAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ClinicAPI.Controllers
{
    [ApiController]
    [Route("api/patients")]
    [Authorize]
    public class PatientsController : ControllerBase
    {
        private readonly IPatientService _patientService;

        public PatientsController(IPatientService patientService)
        {
            _patientService = patientService;
        }

        // GET /api/patients/{id}
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetProfile(int id)
        {
            var (userId, role) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var profile = await _patientService.GetPatientProfile(id, userId.Value, role!);
            return profile is null
                ? NotFound(new { message = "Patient not found or access denied." })
                : Ok(profile);
        }

        // PUT /api/patients/{id}
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateProfile(int id, [FromBody] UpdatePatientRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var (userId, role) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var (success, message, profile) = await _patientService.UpdatePatientProfile(id, userId.Value, role!, request);

            if (!success)
                return BadRequest(new { message });

            return Ok(profile);
        }

        // GET /api/patients/{id}/medical-history
        [HttpGet("{id:int}/medical-history")]
        public async Task<IActionResult> GetMedicalHistory(int id)
        {
            var (userId, role) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var (found, authorized, entries) = await _patientService.GetMedicalHistory(id, userId.Value, role!);

            if (!found)       return NotFound(new { message = "Patient not found." });
            if (!authorized)  return Forbid();

            return Ok(new { patientId = id, entries });
        }

        // POST /api/patients/{id}/medical-history
        [HttpPost("{id:int}/medical-history")]
        public async Task<IActionResult> AddMedicalHistory(int id, [FromBody] MedicalHistoryEntryRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var (userId, role) = GetCallerIdentity();
            if (userId is null) return Unauthorized();

            var (found, authorized, message) = await _patientService.AddMedicalHistoryEntry(id, userId.Value, role!, request.Entry);

            if (!found)      return NotFound(new { message });
            if (!authorized) return Forbid();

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
