using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using SHG.Api.Data;
using SHG.Api.Models;

namespace SHG.Api.Controllers
{
    [ApiController]
    [Route("api/master")]
    public class MasterController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public MasterController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("talukas")]
        public IActionResult GetTalukas()
        {
            var talukas = _context.Talukas
                .Where(t => t.IsActive)
                .OrderBy(t => t.Name)
                .ToList();
            return Ok(talukas);
        }

        [HttpGet("activities")]
        public IActionResult GetActivities()
        {
            var activities = _context.Activities
                .Where(a => a.IsActive)
                .OrderBy(a => a.Name)
                .ToList();
            return Ok(activities);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("talukas")]
        public IActionResult AddTaluka([FromBody] Taluka taluka)
        {
            _context.Talukas.Add(taluka);
            _context.SaveChanges();
            return Ok(taluka);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("activities")]
        public IActionResult AddActivity([FromBody] Activity activity)
        {
            _context.Activities.Add(activity);
            _context.SaveChanges();
            return Ok(activity);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("talukas/{id}/toggle")]
        public IActionResult ToggleTaluka(int id)
        {
            var taluka = _context.Talukas.Find(id);
            if (taluka == null)
            {
                return NotFound();
            }
            taluka.IsActive = !taluka.IsActive;
            _context.SaveChanges();
            return Ok(new { isActive = taluka.IsActive });
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("activities/{id}/toggle")]
        public IActionResult ToggleActivity(int id)
        {
            var activity = _context.Activities.Find(id);
            if (activity == null)
            {
                return NotFound();
            }
            activity.IsActive = !activity.IsActive;
            _context.SaveChanges();
            return Ok(new { isActive = activity.IsActive });
        }

        [HttpGet("banks")]
        public IActionResult GetBanks()
        {
            var banks = _context.Banks
                .Where(b => b.IsActive)
                .OrderBy(b => b.Name)
                .ToList();
            return Ok(banks);
        }

        [HttpGet("banks/all")]
        public IActionResult GetAllBanks()
        {
            var banks = _context.Banks
                .OrderBy(b => b.Name)
                .ToList();
            return Ok(banks);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("banks")]
        public IActionResult AddBank([FromBody] Bank bank)
        {
            var existing = _context.Banks
                .FirstOrDefault(b => b.Name == bank.Name);

            if (existing != null)
            {
                return BadRequest(new { message = "Bank already exists" });
            }

            bank.IsActive = true;
            _context.Banks.Add(bank);
            _context.SaveChanges();
            return Ok(bank);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("banks/{id}")]
        public IActionResult UpdateBank(int id, [FromBody] Bank updatedBank)
        {
            var bank = _context.Banks.Find(id);

            if (bank == null)
            {
                return NotFound(new { message = "Bank not found" });
            }

            bank.Name = updatedBank.Name;
            bank.BranchName = updatedBank.BranchName;
            _context.SaveChanges();
            return Ok(bank);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("banks/{id}")]
        public IActionResult DeleteBank(int id)
        {
            var bank = _context.Banks.Find(id);

            if (bank == null)
            {
                return NotFound(new { message = "Bank not found" });
            }

            _context.Banks.Remove(bank);
            _context.SaveChanges();
            return Ok(new { message = "Bank deleted successfully..!!" });
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("talukas/all")]
        public IActionResult GetAllTalukas()
        {
            var talukas = _context.Talukas
                .OrderBy(t => t.Name)
                .ToList();
            return Ok(talukas);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("activities/all")]
        public IActionResult GetAllActivities()
        {
            var activities = _context.Activities
                .OrderBy(a => a.Name)
                .ToList();
            return Ok(activities);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("banks/{id}/toggle")]
        public IActionResult ToggleBank(int id)
        {
            var bank = _context.Banks.Find(id);

            if (bank == null)
            {
                return NotFound(new { message = "Bank Not Found" });
            }
            bank.IsActive = !bank.IsActive;
            _context.SaveChanges();
            return Ok(new { isActive = bank.IsActive });
        }
    }
}