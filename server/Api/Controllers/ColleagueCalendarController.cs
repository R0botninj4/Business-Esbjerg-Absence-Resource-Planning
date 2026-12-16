using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Service;

namespace Api.Controllers;

[ApiController]
[Authorize(Roles = "Employee,Accounting,Admin")]
[Route("api/colleague-calendar")]
public class ColleagueCalendarController : ControllerBase
{
    private readonly ColleagueCalendarService calendar;

    public ColleagueCalendarController(ColleagueCalendarService service)
    {
        calendar = service;
    }

    [HttpGet]
    public ActionResult<ColleagueCalendarResult> Get([FromQuery] DateOnly startDate, [FromQuery] DateOnly endDate)
    {
        try
        {
            Guid? employeeId = null;
            if (User.IsInRole("Employee"))
            {
                if (!Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var userId))
                {
                    return Unauthorized();
                }
                employeeId = userId;
            }
            return Ok(calendar.Get(startDate, endDate, employeeId));
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }
}
