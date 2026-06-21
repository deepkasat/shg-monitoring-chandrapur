namespace SHG.Api.Models
{
 public class Bank
 {
  public int Id { get; set; }
  public string Name { get; set; } = string.Empty;
  public string? BranchName { get; set; }
  public bool IsActive { get; set; } = true;
 }
}