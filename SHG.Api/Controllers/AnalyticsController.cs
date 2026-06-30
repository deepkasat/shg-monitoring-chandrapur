using Microsoft.AspNetCore.Mvc;
using SHG.Api.Data;

namespace SHG.Api.Controllers
{
    [ApiController]
    [Route("api/analytics")]
    public class AnalyticsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AnalyticsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("summary")]
        public IActionResult GetSummary([FromQuery] string? taluka)
        {
            var query = _context.Shgs.Where(s => s.IsActive).AsQueryable();
            if (!string.IsNullOrEmpty(taluka))
                query = query.Where(s => s.Taluka == taluka);

            var shgs = query.ToList();

            return Ok(new
            {
                totalShgs = shgs.Count,
                totalMembers = shgs.Sum(s => s.Members),
                totalLoanAmount = shgs.Sum(s => s.LoanAmount),
                bankLinkedCount = shgs.Count(s => s.BankLinked),
                notBankLinked = shgs.Count(s => !s.BankLinked),
                talukasCovered = shgs.Select(s => s.Taluka).Distinct().Count(),
                activeLoans = shgs.Count(s => s.LoanStatus == "Active"),
                gradeA = shgs.Count(s => s.Grade == "A"),
                gradeB = shgs.Count(s => s.Grade == "B"),
                gradeC = shgs.Count(s => s.Grade == "C"),
                ungraded = shgs.Count(s => s.Grade == "Ungraded")
            });
        }

        [HttpGet("taluka-wise")]
        public IActionResult GetTalukaWise([FromQuery] string? taluka)
        {
            var query = _context.Shgs.Where(s => s.IsActive).AsQueryable();
            if (!string.IsNullOrEmpty(taluka))
                query = query.Where(s => s.Taluka == taluka);

            var data = query
                .GroupBy(s => s.Taluka)
                .Select(g => new
                {
                    taluka = g.Key,
                    count = g.Count(),
                    members = g.Sum(s => s.Members),
                    bankLinked = g.Count(s => s.BankLinked),
                    totalLoan = g.Sum(s => s.LoanAmount)
                })
                .OrderByDescending(x => x.count)
                .ToList();

            return Ok(data);
        }

        [HttpGet("activity-wise")]
        public IActionResult GetActivityWise([FromQuery] string? taluka)
        {
            var query = _context.Shgs.Where(s => s.IsActive).AsQueryable();
            if (!string.IsNullOrEmpty(taluka))
                query = query.Where(s => s.Taluka == taluka);

            var data = query
                .GroupBy(s => s.Activity)
                .Select(g => new
                {
                    activity = g.Key,
                    count = g.Count()
                })
                .OrderByDescending(x => x.count)
                .ToList();

            return Ok(data);
        }

        [HttpGet("bank-wise")]
        public IActionResult GetBankWise([FromQuery] string? taluka)
        {
            var query = _context.Shgs.Where(s => s.IsActive && s.BankLinked).AsQueryable();
            if (!string.IsNullOrEmpty(taluka))
                query = query.Where(s => s.Taluka == taluka);

            var data = query
                .GroupBy(s => s.BankName)
                .Select(g => new
                {
                    bank = g.Key,
                    count = g.Count(),
                    totalLoan = g.Sum(s => s.LoanAmount)
                })
                .OrderByDescending(x => x.totalLoan)
                .ToList();

            return Ok(data);
        }

        [HttpGet("grade-wise")]
        public IActionResult GetGradeWise([FromQuery] string? taluka)
        {
            var query = _context.Shgs.Where(s => s.IsActive).AsQueryable();
            if (!string.IsNullOrEmpty(taluka))
                query = query.Where(s => s.Taluka == taluka);

            var data = query
                .GroupBy(s => s.Grade)
                .Select(g => new
                {
                    grade = g.Key,
                    count = g.Count()
                })
                .ToList();

            return Ok(data);
        }

        [HttpGet("year-wise")]
        public IActionResult GetYearWise([FromQuery] string? taluka)
        {
            var query = _context.Shgs.Where(s => s.IsActive).AsQueryable();
            if (!string.IsNullOrEmpty(taluka))
                query = query.Where(s => s.Taluka == taluka);

            var data = query
                .GroupBy(s => s.YearFormed)
                .Select(g => new
                {
                    year = g.Key,
                    count = g.Count()
                })
                .OrderBy(x => x.year)
                .ToList();

            return Ok(data);
        }

        [HttpGet("loan-status")]
        public IActionResult GetLoanStatus([FromQuery] string? taluka)
        {
            var query = _context.Shgs.Where(s => s.IsActive).AsQueryable();
            if (!string.IsNullOrEmpty(taluka))
                query = query.Where(s => s.Taluka == taluka);

            var data = query
                .GroupBy(s => s.LoanStatus)
                .Select(g => new
                {
                    status = g.Key,
                    count = g.Count(),
                    totalAmount = g.Sum(s => s.LoanAmount)
                })
                .ToList();

            return Ok(data);
        }
    }
}