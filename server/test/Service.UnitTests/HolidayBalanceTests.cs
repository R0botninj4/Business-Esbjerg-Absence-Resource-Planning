using Infra;
using Service;
using Xunit;

namespace Service.UnitTests;

public class HolidayBalanceTests
{
    [Fact]
    public void BalanceAddsEarningsAndSubtractsHoliday()
    {
        var periods = new List<HolidayBalancePeriod>();
        var date = new DateOnly(2026, 12, 1);
        var posted = CreateCredit(HolidayAccount.WeeksOneToFive, 74m);
        var expected = CreateCredit(HolidayAccount.WeeksOneToFive, 14.8m);
        expected.AccrualMonthId = Guid.Empty;

        HolidayLedgerService.ApplyCredit(periods, posted, 7.4m);
        HolidayLedgerService.ApplyCredit(periods, expected, 7.4m);
        HolidayLedgerService.ApplyAdjustment(periods, CreateOpeningBalance(posted));
        HolidayLedgerService.ApplyUsage(periods, CreateUsage(posted, 7.4m, new DateOnly(2026, 11, 2)), date);
        HolidayLedgerService.ApplyUsage(periods, CreateUsage(posted, 14.8m, new DateOnly(2026, 12, 24)), date);
        var result = HolidayLedgerService.CalculateBalance(periods, date, 7.4m, true);

        // 74 bogført + 14,8 forventet + 7,4 startsaldo - 7,4 brugt - 14,8 reserveret.
        Assert.Equal(74m, result.WeeksOneToFiveHours);
        Assert.Equal(14.8m, periods[0].ExpectedHours);
        Assert.Equal(7.4m, periods[0].UsedHours);
        Assert.Equal(14.8m, periods[0].ReservedHours);
        Assert.True(result.IncludesExpectedAccrual);
    }

    [Fact]
    public void BalanceKeepsDaysAndRespectsTheUsagePeriod()
    {
        var periods = new List<HolidayBalancePeriod>();
        var credit = CreateCredit(HolidayAccount.WeeksOneToFive, 74m);
        HolidayLedgerService.ApplyCredit(periods, credit, 7.4m);
        HolidayLedgerService.ApplyCredit(periods, CreateCredit(HolidayAccount.SixthWeek, 37m), 7.4m);
        var date = new DateOnly(2026, 12, 1);

        var fullTime = HolidayLedgerService.CalculateBalance(periods, date, 7.4m, false);
        var partTime = HolidayLedgerService.CalculateBalance(periods, date, 3.7m, false);
        Assert.Equal(74m, fullTime.WeeksOneToFiveHours);
        Assert.Equal(37m, partTime.WeeksOneToFiveHours);
        Assert.Equal(10m, periods[0].Days); // Stadig 10 feriedage ved halv arbejdstid.
        Assert.Equal(74m, credit.Hours); // Den gamle post er uændret.

        // Uge 6 bliver først tilgængelig fra maj. Udløbet ferie tæller ikke med.
        var may = HolidayLedgerService.CalculateBalance(periods, new DateOnly(2027, 5, 1), 7.4m, false);
        var expired = HolidayLedgerService.CalculateBalance(periods, new DateOnly(2028, 5, 1), 7.4m, false);
        Assert.Equal(0m, fullTime.SixthWeekHours);
        Assert.Equal(37m, may.SixthWeekHours);
        Assert.Equal(0m, expired.WeeksOneToFiveHours);
        Assert.Equal(0m, expired.SixthWeekHours);
        Assert.Equal(2, expired.Periods.Count); // Historikken bliver ikke slettet.
    }

    private static HolidayBalanceAdjustment CreateOpeningBalance(HolidayAccrualDay credit)
    {
        var opening = new HolidayBalanceAdjustment();
        opening.Account = credit.Account;
        opening.EarningStart = credit.EarningStart;
        opening.EarningEnd = credit.EarningEnd;
        opening.UsageStart = credit.UsageStart;
        opening.UsageEnd = credit.UsageEnd;
        opening.Hours = 7.4m;
        opening.DayLength = 7.4m;
        return opening;
    }

    private static HolidayAccrualDay CreateCredit(HolidayAccount account, decimal hours)
    {
        var credit = new HolidayAccrualDay();
        credit.Account = account;
        credit.Hours = hours;
        credit.AccrualMonthId = Guid.NewGuid();
        credit.EarningStart = new DateOnly(2026, 9, 1);
        credit.EarningEnd = new DateOnly(2027, 8, 31);
        credit.UsageStart = new DateOnly(2026, 9, 1);
        credit.UsageEnd = new DateOnly(2027, 12, 31);
        if (account == HolidayAccount.SixthWeek)
        {
            credit.EarningStart = new DateOnly(2026, 1, 1);
            credit.EarningEnd = new DateOnly(2026, 12, 31);
            credit.UsageStart = new DateOnly(2027, 5, 1);
            credit.UsageEnd = new DateOnly(2028, 4, 30);
        }
        return credit;
    }

    private static HolidayUsage CreateUsage(HolidayAccrualDay credit, decimal hours, DateOnly date)
    {
        var usage = new HolidayUsage();
        usage.Account = credit.Account;
        usage.EarningStart = credit.EarningStart;
        usage.EarningEnd = credit.EarningEnd;
        usage.UsageStart = credit.UsageStart;
        usage.UsageEnd = credit.UsageEnd;
        usage.Date = date;
        usage.Hours = hours;
        usage.Days = HolidayLedgerService.ToDays(hours, 7.4m);
        return usage;
    }
}
