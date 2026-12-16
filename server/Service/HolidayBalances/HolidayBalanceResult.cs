using Infra;

namespace Service;

public class HolidayBalanceResult
{
    public DateOnly Date { get; set; }

    public bool IncludesExpectedAccrual { get; set; }

    public decimal WeeksOneToFiveHours { get; set; }

    public decimal SixthWeekHours { get; set; }

    public decimal WeeksOneToFiveDebtHours { get; set; }
    public decimal SixthWeekDebtHours { get; set; }

    public bool IncludesHolidayUsage { get; set; }

    public bool IncludesScheduleConversions { get; set; }

    public List<HolidayBalancePeriod> Periods { get; set; } = new List<HolidayBalancePeriod>();
}

public class HolidayBalancePeriod
{
    public HolidayAccount Account { get; set; }

    public DateOnly EarningStart { get; set; }

    public DateOnly EarningEnd { get; set; }

    public DateOnly UsageStart { get; set; }

    public DateOnly UsageEnd { get; set; }

    public decimal PostedHours { get; set; }

    public decimal ExpectedHours { get; set; }

    public decimal AdjustmentHours { get; set; }
    public decimal TransferInHours { get; set; }
    public decimal TransferOutHours { get; set; }

    public decimal UsedHours { get; set; }

    public decimal ReservedHours { get; set; }

    public decimal Hours { get; set; }

    public decimal ConversionHours { get; set; }
    public decimal DebtHours { get; set; }
    public decimal DayLength { get; set; }

    internal decimal Days { get; set; }
    internal decimal ReservedDays { get; set; }
    internal bool IsTransferred { get; set; }

    public bool Matches(HolidayAccrualDay day)
    {
        if (Account != day.Account)
        {
            return false;
        }

        if (EarningStart != day.EarningStart)
        {
            return false;
        }

        if (EarningEnd != day.EarningEnd)
        {
            return false;
        }

        if (UsageStart != day.UsageStart)
        {
            return false;
        }

        if (UsageEnd != day.UsageEnd)
        {
            return false;
        }

        return true;
    }
}
