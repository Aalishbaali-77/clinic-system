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
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly ClinicDbContext _db;

        public AuthController(IAuthService authService, ClinicDbContext db)
        {
            _authService = authService;
            _db = db;
        }

        // POST /api/auth/register
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _authService.RegisterUser(
                request.FullName,
                request.Email,
                request.Password,
                request.Phone,
                request.Role
            );

            return result.Success ? Ok(result) : Conflict(result);
        }

        // POST /api/auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _authService.LoginUser(request.Email, request.Password);

            return result.Success ? Ok(result) : Unauthorized(result);
        }

        // GET /api/auth/me
        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> Me()
        {
            var userIdClaim = User.FindFirstValue("UserId")
                              ?? User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (userIdClaim is null || !int.TryParse(userIdClaim, out var userId))
                return Unauthorized();

            var user = await _db.Users
                .AsNoTracking()
                .Select(u => new { u.UserId, u.FullName, u.Email, u.Phone, u.Role, u.CreatedAt })
                .FirstOrDefaultAsync(u => u.UserId == userId);

            if (user is null)
                return NotFound();

            return Ok(user);
        }
    }
}
