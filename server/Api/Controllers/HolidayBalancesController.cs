using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Service;
using Infra;
using Npgsql;
using System.Security.Claims;

namespace Api.Controllers;

[ApiController]
[Authorize]
[Route("api/users/{userId:guid}/holiday-balances")]
public class HolidayBalancesController : ControllerBase
{
    private readonly HolidayBalanceService balances;
    private readonly UserService users;
    private readonly HolidayAdjustmentService adjustments;
    private readonly HolidayTimeBasisService timeBasis;

    public HolidayBalancesController(HolidayBalanceService service, UserService userService,
        HolidayAdjustmentService adjustmentService, HolidayTimeBasisService timeBasisService)
    {
        balances = service;
        users = userService;
        adjustments = adjustmentService;
        timeBasis = timeBasisService;
    }

    [HttpGet("time-basis")]
    public ActionResult<HolidayTimeBasisResult> GetTimeBasis(Guid userId, [FromQuery] DateOnly date)
    {
        if (!CanRead(userId))
        {
            return Forbid();
        }
        if (users.Find(userId) == null)
        {
            return NotFound();
        }
        try
        {
            return Ok(timeBasis.Get(userId, date));
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet]
    public ActionResult<HolidayBalanceResult> Get(Guid userId, [FromQuery] DateOnly date)
    {
        var employee = users.Find(userId);
        if (employee == null)
        {
            return NotFound();
        }

        if (!CanRead(userId))
        {
            return Forbid();
        }

        if (date == default)
        {
            return BadRequest(new { message = "Angiv den dato, oversigten skal beregnes til." });
        }

        return Ok(balances.Get(userId, date));
    }

    [HttpGet("forecast")]
    public ActionResult<HolidayBalanceResult> Forecast(Guid userId, [FromQuery] DateOnly date)
    {
        if (!CanRead(userId))
        {
            return Forbid();
        }
        if (users.Find(userId) == null)
        {
            return NotFound();
        }
        if (date == default)
        {
            return BadRequest(new { message = "Vælg en dato til prognosen." });
        }
        try
        {
            return Ok(balances.Forecast(userId, date));
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
        catch (HolidayRequestConflictException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPost("reconcile")]
    public ActionResult<HolidayBalanceResult> Reconcile(Guid userId)
    {
        if (!CanRead(userId))
        {
            return Forbid();
        }
        if (users.Find(userId) == null)
        {
            return NotFound();
        }
        try
        {
            return Ok(balances.Reconcile(userId));
        }
        catch (ArgumentException exception)
        {
            // Vis fx manglende regler eller ugeplan i stedet for en misvisende nulsaldo.
            return BadRequest(new { message = exception.Message });
        }
    }

    [HttpGet("conversions")]
    public ActionResult<HolidayBalanceConversion[]> GetConversions(Guid userId)
    {
        if (!CanRead(userId))
        {
            return Forbid();
        }
        if (users.Find(userId) == null)
        {
            return NotFound();
        }
        return Ok(balances.GetConversions(userId));
    }

    [HttpGet("adjustments")]
    public ActionResult<HolidayBalanceAdjustment[]> GetAdjustments(Guid userId)
    {
        var employee = users.Find(userId);
        if (employee == null)
        {
            return NotFound();
        }

        if (!CanRead(userId))
        {
            return Forbid();
        }

        return Ok(adjustments.GetHistory(userId));
    }

    [HttpPost("adjustments")]
    [Authorize(Roles = "Admin")]
    public ActionResult<HolidayBalanceAdjustment> CreateAdjustment(Guid userId, HolidayAdjustmentRequest request)
    {
        if (users.Find(userId) == null)
        {
            return NotFound();
        }

        var userIdText = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdText, out var createdBy))
        {
            return Unauthorized();
        }

        try
        {
            return Ok(adjustments.Create(userId, request, createdBy));
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
        catch (PostgresException exception) when (exception.SqlState == PostgresErrorCodes.UniqueViolation)
        {
            return Conflict(new { message = "Operations-ID'et er allerede gemt. Gentag kaldet med samme indhold." });
        }
        catch (HolidayRequestConflictException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPost("adjustments/{adjustmentId:guid}/week-split")]
    [Authorize(Roles = "Admin")]
    public ActionResult<HolidayBalanceAdjustment> RecordWeekSplit(Guid userId, Guid adjustmentId,
        HolidayWeekSplitRequest request)
    {
        if (users.Find(userId) == null)
        {
            return NotFound();
        }
        if (!Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var recordedBy))
        {
            return Unauthorized();
        }
        try
        {
            return Ok(adjustments.RecordWeekSplit(userId, adjustmentId, request, recordedBy));
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
    }

    [HttpPost("opening-balances")]
    [Authorize(Roles = "Admin")]
    public ActionResult<HolidayBalanceAdjustment> CreateOpeningBalance(Guid userId, HolidayOpeningBalanceRequest request)
    {
        if (users.Find(userId) == null)
        {
            return NotFound();
        }
        if (!Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var createdBy))
        {
            return Unauthorized();
        }
        try
        {
            return Ok(adjustments.CreateOpeningBalance(userId, request, createdBy));
        }
        catch (ArgumentException exception)
        {
            return BadRequest(new { message = exception.Message });
        }
        catch (InvalidOperationException exception)
        {
            return Conflict(new { message = exception.Message });
        }
        catch (HolidayRequestConflictException exception)
        {
            return Conflict(new { message = exception.Message });
        }
        catch (PostgresException exception) when (exception.SqlState == PostgresErrorCodes.UniqueViolation)
        {
            return Conflict(new { message = "Startsaldoen eller operations-ID'et er allerede gemt." });
        }
    }

    private bool CanRead(Guid userId)
    {
        if (User.IsInRole("Admin"))
        {
            return true;
        }

        if (User.IsInRole("Accounting"))
        {
            return true;
        }

        // Andre brugere må kun læse deres egne oplysninger.
        var loggedInUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (loggedInUserId == userId.ToString())
        {
            return true;
        }

        return false;
    }
}
