using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using SHG.Api.Data;
using SHG.Api.Models;

namespace SHG.Api.Controllers
{
 [ApiController]
 [Route("api/shg")]
 public class ShgController : ControllerBase
 {
  private readonly ApplicationDbContext _context;

  public ShgController(ApplicationDbContext context)
  {
   _context = context;
  }

  [HttpGet]
  public IActionResult GetAll([FromQuery] string? taluka, [FromQuery] string? activity, [FromQuery] string? grade, [FromQuery] bool? bankLinked)
  {
   var role = User.FindFirst(ClaimTypes.Role)?.Value;
   var userTaluka = User.FindFirst("Taluka")?.Value;

   var query = _context.Shgs.Where(s => s.IsActive).AsQueryable();

   // Officers only see their own Taluka.

   if (role == "Officer" && !string.IsNullOrEmpty(userTaluka))
   {
    query = query.Where(s => s.Taluka == userTaluka);
   }
   else if (!string.IsNullOrEmpty(taluka))
   {
    query = query.Where(s => s.Taluka == taluka);
   }

   if (!string.IsNullOrEmpty(activity))
   {
    query = query.Where(s => s.Activity == activity);
   }

   if (!string.IsNullOrEmpty(grade))
   {
    query = query.Where(s => s.Grade == grade);
   }

   if (bankLinked.HasValue)
   {
    query = query.Where(s => s.BankLinked == bankLinked.Value);
   }

   return Ok(query.OrderBy(s => s.Taluka).ThenBy(s => s.Name).ToList());
  }

  [HttpGet("{id}")]
  public IActionResult GetById(int id)
  {
   var shg = _context.Shgs.Find(id);

   if (shg == null || !shg.IsActive)
   {
    return NotFound(new { message = "SHG not found" });
   }

   return Ok(shg);
  }

  [Authorize(Roles = "Admin,Officer")]
  [HttpPost]
  public IActionResult Create([FromBody] Shg shg)
  {
   var role = User.FindFirst(ClaimTypes.Role)?.Value;
   var userTaluka = User.FindFirst("Taluka")?.Value;
   var username = User.FindFirst(ClaimTypes.Name)?.Value;

   // Officer can only create in their own taluka
   if (role == "Officer")
   {
    shg.Taluka = userTaluka!;
   }

   shg.CreatedAt = DateTime.UtcNow;
   shg.CreatedBy = username!;
   shg.IsActive = true;

   _context.Shgs.Add(shg);
   _context.SaveChanges();

   return CreatedAtAction(nameof(GetById), new { id = shg.Id }, shg);
  }

  [Authorize(Roles = "Admin,Officer")]
  [HttpPut("{id}")]
  public IActionResult Update(int id, [FromBody] Shg updatedShg)
  {
   var role = User.FindFirst(ClaimTypes.Role)?.Value;
   var userTaluka = User.FindFirst("Taluka")?.Value;
   var username = User.FindFirst(ClaimTypes.Name)?.Value;

   var shg = _context.Shgs.Find(id);

   if (shg == null || !shg.IsActive)
   {
    return NotFound(new { message = "SHG not found" });
   }

   // Officer can only edit their Taluka.
   if (role == "Officer" && shg.Taluka != userTaluka)
   {
    return Forbid();
   }

   shg.Name = updatedShg.Name;
   shg.Village = updatedShg.Village;
   shg.Address = updatedShg.Address;
   shg.ContactPerson = updatedShg.ContactPerson;
   shg.ContactPhone = updatedShg.ContactPhone;
   shg.Members = updatedShg.Members;
   shg.YearFormed = updatedShg.YearFormed;
   shg.Activity = updatedShg.Activity;
   shg.BankLinked = updatedShg.BankLinked;
   shg.BankName = updatedShg.BankName;
   shg.AccountNumber = updatedShg.AccountNumber;
   shg.LoanAmount = updatedShg.LoanAmount;
   shg.LoanStatus = updatedShg.LoanStatus;
   shg.Grade = updatedShg.Grade;
   shg.UpdatedAt = DateTime.UtcNow;
   shg.UpdatedBy = username;

   if (role == "Admin")
   {
    shg.Taluka = updatedShg.Taluka;
   }

   _context.SaveChanges();

   return Ok(shg);
  }

  [Authorize(Roles = "Admin,Officer")]
  [HttpDelete("{id}")]
  public IActionResult Delete(int id)
  {
   var role = User.FindFirst(ClaimTypes.Role)?.Value;
   var userTaluka = User.FindFirst("Taluka")?.Value;

   var shg = _context.Shgs.Find(id);

   if (shg == null || !shg.IsActive)
   {
    return NotFound(new { message = "SHG not found" });
   }

   if (role == "Officer" && shg.Taluka != userTaluka)
   {
    return Forbid();
   }

   // Soft Delete
   shg.IsActive = false;
   shg.UpdatedAt = DateTime.UtcNow;
   _context.SaveChanges();

   return Ok(new { message = "shg deleted Successfully..!!" });
  }
 }
}