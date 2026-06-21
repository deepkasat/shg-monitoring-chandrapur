namespace SHG.Api.Models
{
 public class Shg
 {
  public int Id { get; set; }
  public string Name { get; set; } = string.Empty;
  public string Taluka { get; set; } = string.Empty;
  public string Village { get; set; } = string.Empty;
  public string Address { get; set; } = string.Empty;
  public string ContactPerson { get; set; } = string.Empty;
  public string ContactPhone { get; set; } = string.Empty;
  public int Members { get; set; }
  public int YearFormed { get; set; }
  public string Activity { get; set; } = string.Empty;
  public bool BankLinked { get; set; }
  public string BankName { get; set; } = string.Empty;
  public string AccountNumber { get; set; } = string.Empty;
  public decimal LoanAmount { get; set; }
  public string LoanStatus { get; set; } = "None";
  public string Grade { get; set; } = "Ungraded";
  public bool IsActive { get; set; } = true;
  public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
  public DateTime? UpdatedAt { get; set; }
  public string CreatedBy { get; set; } = string.Empty;
  public string? UpdatedBy { get; set; }
 }
}