using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using SHG.Api.Data;
using SHG.Api.Models;

namespace SHG.Api.Controllers
{
 [ApiController]
 [Route("api/auth")]
 public class AuthController : ControllerBase
 {
  private readonly ApplicationDbContext _context;
  private readonly IConfiguration _config;

  public AuthController(ApplicationDbContext context, IConfiguration config)
  {
   _context = context;
   _config = config;
  }

  [HttpPost("login")]
  public IActionResult Login([FromBody] LoginRequest request)
  {
   var user = _context.Users.FirstOrDefault(u => u.Username == request.Username && u.IsActive);

   if (user == null)
   {
    return Unauthorized(new { message = "Invalid Username or password" });
   }

   if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
   {
    return Unauthorized(new { message = "Invalid username or password" });
   }

   var token = GenerateToken(user);

   return Ok(new
   {
    token,
    role = user.Role,
    username = user.Username,
    fullName = user.FullName,
    taluka = user.Taluka
   });
  }

  [Authorize]
  [HttpPost("change-password")]
  public IActionResult ChangePassword([FromBody] ChangePasswordDto dto)
  {
   var username = User.FindFirst(ClaimTypes.Name)?.Value;
   var user = _context.Users.FirstOrDefault(u => u.Username == username);

   if (user == null)
   {
    return NotFound(new { message = "User not found" });
   }

   if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, user.PasswordHash))
   {
    return BadRequest(new { message = "Current password is incorrect" });
   }

   if (dto.NewPassword.Length < 8)
   {
    return BadRequest(new { message = "Password must be at least 8 characters" });
   }

   user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);

   _context.SaveChanges();

   return Ok(new { message = "Password updated Successfully..!!" });
  }

  [Authorize(Roles = "Admin")]
  [HttpPost("users")]
  public IActionResult CreateUser([FromBody] CreateUserDto dto)
  {
   var existing = _context.Users.FirstOrDefault(u => u.Username == dto.Username);

   if (existing != null)
   {
    return BadRequest(new { message = "Username already exists" });
   }

   if (dto.Role == "Officer" && string.IsNullOrEmpty(dto.Taluka))
   {
    return BadRequest(new { message = "Taluka is required for Officer role" });
   }

   var user = new User
   {
    Username = dto.Username,
    PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
    Role = dto.Role,
    Taluka = dto.Taluka,
    FullName = dto.FullName,
    Email = dto.Email,
    IsActive = true,
    CreatedAt = DateTime.UtcNow
   };

   _context.Users.Add(user);
   _context.SaveChanges();

   return Ok(new { message = "User created successfully" });
  }

  [Authorize(Roles = "Admin")]
  [HttpGet("users")]
  public IActionResult GetUsers()
  {
   var users = _context.Users
               .Select(u => new
               {
                u.Id,
                u.Username,
                u.FullName,
                u.Email,
                u.Role,
                u.Taluka,
                u.IsActive,
                u.CreatedAt
               })
               .OrderBy(u => u.Role)
               .ThenBy(u => u.Username)
               .ToList();

   return Ok(users);
  }

  [Authorize(Roles = "Admin")]
  [HttpPut("users/{id}/toggle")]
  public IActionResult ToggleUser(int id)
  {
   var user = _context.Users.Find(id);

   if (user == null)
   {
    return NotFound(new { message = "User Not Found" });
   }

   if (user.Role == "Admin")
   {
    return BadRequest(new { message = "Cannot deactivate admin user" });
   }

   user.IsActive = !user.IsActive;
   _context.SaveChanges();

   return Ok(new { isActive = user.IsActive });
  }

  [Authorize(Roles = "Admin")]
  [HttpPut("users/{id}/reset-password")]
  public IActionResult ResetPassword(int id, [FromBody] ChangePasswordDto dto)
  {
   var user = _context.Users.Find(id);

   if (user == null)
   {
    return NotFound(new { message = "User not found" });
   }

   if (dto.NewPassword.Length < 8)
   {
    return BadRequest(new { message = "Password must be at least 8 characters" });
   }

   user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);

   _context.SaveChanges();

   return Ok(new { message = "Password Reset Successfully " });
  }

  private string GenerateToken(User user)
  {
   var claims = new[]
   {
    new Claim(ClaimTypes.Name, user.Username),
    new Claim(ClaimTypes.Role, user.Role),
    new Claim("FullName", user.FullName),
    new Claim("Taluka", user.Taluka ?? ""),
    new  Claim("UserId", user.Id.ToString())
   };

   var key = new SymmetricSecurityKey(
    Encoding.UTF8.GetBytes(_config["Jwt:Key"]!)
   );

   var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

   var token = new JwtSecurityToken(
    issuer: _config["Jwt:Issuer"],
    audience: _config["Jwt:Audience"],
    claims: claims,
    expires: DateTime.UtcNow.AddHours(8),
    signingCredentials: creds
   );

   return new JwtSecurityTokenHandler().WriteToken(token);
  }
 }
}