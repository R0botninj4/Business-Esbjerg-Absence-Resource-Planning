using Infra;

namespace Service;

public class HolidayTimeBasisResult
{
    public Guid UserId { get; set; }
    public DateOnly Date { get; set; }
    public string? EventKind { get; set; }
    public DateOnly? EventDate { get; set; }
    public List<HolidayTimeBasisPeriod> Periods { get; set; } = new();
}

public class HolidayTimeBasisPeriod
{
    // Behold saldoens oprindelige perioder og beregningsgrundlag i svaret.
    public HolidayBalancePeriod Balance { get; set; } = new();
    public DateOnly ExpiryDate { get; set; }
    public decimal RemainingDays { get; set; }
    public bool IsExpired { get; set; }
    public bool RequiresAttention { get; set; }
    public List<string> AttentionReasons { get; set; } = new();
    public List<DateOnly> EmploymentEndDates { get; set; } = new();
    public List<Guid> ObstacleIds { get; set; } = new();
    public List<Guid> RuleIds { get; set; } = new();
    public List<HolidayTransfer> Transfers { get; set; } = new();

    // Historikken gemmer uge 1–5 samlet. Fordelingen må derfor ikke gættes.
    public bool HasSeparateWeekBalances { get; set; }
    public string? WeekSplitUnavailableReason { get; set; }
    public decimal? FirstFourWeeksDays { get; set; }
    public decimal? FifthWeekDays { get; set; }
    public decimal? SixthWeekDays { get; set; }
}
