using ClinicAPI.Models.DTOs;
using ClinicAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ClinicAPI.Controllers
{
    [ApiController]
    [Route("api/admin")]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly IAdminService _adminService;

        public AdminController(IAdminService adminService)
        {
            _adminService = adminService;
        }

        // GET /api/admin/settings
        [HttpGet("settings")]
        public async Task<IActionResult> GetSettings()
        {
            var settings = await _adminService.GetClinicSettings();
            return Ok(settings);
        }

        // PUT /api/admin/settings
        [HttpPut("settings")]
        public async Task<IActionResult> UpdateSettings([FromBody] ClinicSettingsRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var settings = await _adminService.UpdateClinicSettings(request);
            return Ok(settings);
        }

        // GET /api/admin/reports/appointments
        [HttpGet("reports/appointments")]
        public async Task<IActionResult> AppointmentReport()
        {
            var stats = await _adminService.GetAppointmentStats();
            return Ok(stats);
        }

        // GET /api/admin/reports/patients
        [HttpGet("reports/patients")]
        public async Task<IActionResult> PatientReport()
        {
            var stats = await _adminService.GetPatientStats();
            return Ok(stats);
        }

        // GET /api/admin/reports/doctors
        [HttpGet("reports/doctors")]
        public async Task<IActionResult> DoctorReport()
        {
            var stats = await _adminService.GetDoctorStats();
            return Ok(stats);
        }
    }
}
