using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ClinicAPI.Data;
using ClinicAPI.Models;
using ClinicAPI.Models.DTOs;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace ClinicAPI.Services
{
    public interface IAuthService
    {
        Task<AuthResponse> RegisterUser(string fullName, string email, string password, string? phone, string role);
        Task<AuthResponse> LoginUser(string email, string password);
        string GenerateJwtToken(User user);
    }

    public class AuthService : IAuthService
    {
        private readonly ClinicDbContext _db;
        private readonly IConfiguration _config;

        public AuthService(ClinicDbContext db, IConfiguration config)
        {
            _db = db;
            _config = config;
        }

        public async Task<AuthResponse> RegisterUser(string fullName, string email, string password, string? phone, string role)
        {
            if (await _db.Users.AnyAsync(u => u.Email == email))
                return new AuthResponse { Success = false, Message = "Email is already registered." };

            var user = new User
            {
                FullName     = fullName,
                Email        = email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
                Phone        = phone,
                Role         = role,
                CreatedAt    = DateTime.UtcNow,
                UpdatedAt    = DateTime.UtcNow
            };

            _db.Users.Add(user);
            await _db.SaveChangesAsync();

            var token = GenerateJwtToken(user);
            return new AuthResponse
            {
                Success = true,
                Message = "Registration successful.",
                Token   = token,
                UserId  = user.UserId,
                Role    = user.Role
            };
        }

        public async Task<AuthResponse> LoginUser(string email, string password)
        {
            var user = await _db.Users.SingleOrDefaultAsync(u => u.Email == email);

            if (user is null || !BCrypt.Net.BCrypt.Verify(password, user.PasswordHash))
                return new AuthResponse { Success = false, Message = "Invalid email or password." };

            var token = GenerateJwtToken(user);
            return new AuthResponse
            {
                Success = true,
                Message = "Login successful.",
                Token   = token,
                UserId  = user.UserId,
                Role    = user.Role
            };
        }

        public string GenerateJwtToken(User user)
        {
            var jwtSection     = _config.GetSection("Jwt");
            var key            = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSection["Key"]!));
            var creds          = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var expiryMinutes  = int.TryParse(jwtSection["ExpiryMinutes"], out var m) ? m : 1440;

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub,   user.UserId.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email),
                new Claim(ClaimTypes.Role,               user.Role),
                new Claim("UserId",                      user.UserId.ToString()),
                new Claim(JwtRegisteredClaimNames.Jti,   Guid.NewGuid().ToString())
            };

            var token = new JwtSecurityToken(
                issuer:             jwtSection["Issuer"],
                audience:           jwtSection["Audience"],
                claims:             claims,
                expires:            DateTime.UtcNow.AddMinutes(expiryMinutes),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
