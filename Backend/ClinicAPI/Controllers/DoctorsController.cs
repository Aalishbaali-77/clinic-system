using System.Security.Claims;
using ClinicAPI.Data;
using ClinicAPI.Models.DTOs;
using ClinicAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ClinicAPI.Controllers
{
    [ApiController]
    [Route("api/doctors")]
    public class DoctorsController : ControllerBase
    {
        private readonly IDoctorService _doctorService;
        private readonly ClinicDbContext _db;

        public DoctorsController(IDoctorService doctorService, ClinicDbContext db)
        {
            _doctorService = doctorService;
            _db = db;
        }

        // GET /api/doctors
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var doctors = await _doctorService.GetAllDoctors();
            return Ok(doctors);
        }

        // GET /api/doctors/{id}
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var doctor = await _doctorService.GetDoctorById(id);
            return doctor is null ? NotFound(new { message = "Doctor not found." }) : Ok(doctor);
        }

        // GET /api/doctors/by-specialty/{specialty}
        [HttpGet("by-specialty/{specialty}")]
        public async Task<IActionResult> GetBySpecialty(string specialty)
        {
            var doctors = await _doctorService.GetDoctorsBySpecialty(specialty);
            return Ok(doctors);
        }

        // POST /api/doctors
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateDoctorRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var (success, message, doctor) = await _doctorService.CreateDoctor(request);

            if (!success)
                return Conflict(new { message });

            return CreatedAtAction(nameof(GetById), new { id = doctor!.DoctorId }, doctor);
        }

        // PUT /api/doctors/{id}
        [Authorize(Roles = "Doctor,Admin")]
        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateDoctorRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            // A Doctor can only update their own profile
            if (User.IsInRole("Doctor") && !IsOwner(id))
                return Forbid();

            var (success, message, doctor) = await _doctorService.UpdateDoctor(id, request);

            if (!success)
                return NotFound(new { message });

            return Ok(doctor);
        }

        // DELETE /api/doctors/{id}
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var (success, message) = await _doctorService.DeleteDoctor(id);

            if (!success)
                return NotFound(new { message });

            return Ok(new { message });
        }

        // Checks whether the JWT's UserId maps to this doctor record
        private bool IsOwner(int doctorId)
        {
            var userIdClaim = User.FindFirstValue("UserId")
                              ?? User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(userIdClaim, out var userId))
                return false;

            return _db.Doctors.AsNoTracking()
                      .Any(d => d.DoctorId == doctorId && d.UserId == userId);
        }
    }
}
