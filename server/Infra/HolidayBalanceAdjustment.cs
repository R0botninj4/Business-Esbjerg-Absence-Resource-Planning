using LinqToDB.Mapping;

namespace Infra;

[Table("holiday_balance_adjustments")]
public class HolidayBalanceAdjustment
{
    [PrimaryKey, Column("id")]
    public Guid Id { get; set; }

    [Column("user_id"), NotNull]
    public Guid UserId { get; set; }

    [Column("operation_id"), NotNull]
    public Guid OperationId { get; set; }

    [Column("accrual_day_id"), Nullable]
    public Guid? AccrualDayId { get; set; }

    [Column("account")] public HolidayAccount Account { get; set; }
    [Column("earning_start")] public DateOnly EarningStart { get; set; }
    [Column("earning_end")] public DateOnly EarningEnd { get; set; }
    [Column("usage_start")] public DateOnly UsageStart { get; set; }
    [Column("usage_end")] public DateOnly UsageEnd { get; set; }

    [Column("date"), NotNull]
    public DateOnly Date { get; set; }

    [Column("hours"), NotNull]
    public decimal Hours { get; set; }

    [Column("day_length")] public decimal DayLength { get; set; }

    // Supplerer en gammel postering uden at ændre dens timer eller perioder.
    [Column("first_four_weeks_hours"), Nullable] public decimal? FirstFourWeeksHours { get; set; }
    [Column("fifth_week_hours"), Nullable] public decimal? FifthWeekHours { get; set; }
    [Column("prior_first_four_weeks_earned_days"), Nullable] public decimal? PriorFirstFourWeeksEarnedDays { get; set; }
    [Column("week_split_reference"), Nullable] public string? WeekSplitReference { get; set; }
    [Column("week_split_recorded_at"), Nullable] public DateTime? WeekSplitRecordedAt { get; set; }
    [Column("week_split_recorded_by"), Nullable] public Guid? WeekSplitRecordedBy { get; set; }

    [Column("reason"), NotNull]
    public string Reason { get; set; } = "";

    [Column("created_at"), NotNull]
    public DateTime CreatedAt { get; set; }

    [Column("created_by"), NotNull]
    public Guid CreatedBy { get; set; }
}
