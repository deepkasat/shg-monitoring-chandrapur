namespace SHG.Api.Models
{
 public class LoginRequest
 {
  public string Username { get; set; } = string.Empty;

  public string Password { get; set; } = string.Empty;
 }

 public class ChangePasswordDto
 {
  public string CurrentPassword { get; set; } = string.Empty;

  public string NewPassword { get; set; } = string.Empty;
 }

 public class CreateUserDto
 {
  public string Username { get; set; } = string.Empty;
  public string Password { get; set; } = string.Empty;
  public string Role { get; set; } = string.Empty;
  public string? Taluka { get; set; }
  public string FullName { get; set; } = string.Empty;
  public string Email { get; set; } = string.Empty;
 }
}