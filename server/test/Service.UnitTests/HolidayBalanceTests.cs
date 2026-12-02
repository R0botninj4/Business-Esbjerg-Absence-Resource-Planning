using Infra;
using Service;
using Xunit;

namespace Service.UnitTests;

public class HolidayBalanceTests
{
    [Fact]
    public void BalanceAddsEarningsAndSubtractsHoliday()
    {
        // En arbejdsdag er 7,4 timer. 74 timer svarer derfor til 10 feriedage.
        var periods = new List<HolidayBalancePeriod>();
        var date = new DateOnly(2026, 12, 1);
        var posted = CreateCredit(HolidayAccount.WeeksOneToFive, 74m);
        var expected = CreateCredit(HolidayAccount.WeeksOneToFive, 14.8m);
        // Et tomt måneds-id betyder, at timerne er forventede og endnu ikke bogført.
        expected.AccrualMonthId = Guid.Empty;

        HolidayLedgerService.ApplyCredit(periods, posted, 7.4m);
        HolidayLedgerService.ApplyCredit(periods, expected, 7.4m);
        HolidayLedgerService.ApplyAdjustment(periods, CreateOpeningBalance(posted));
        HolidayLedgerService.ApplyUsage(periods, CreateUsage(posted, 7.4m, new DateOnly(2026, 11, 2)), date);
        HolidayLedgerService.ApplyUsage(periods, CreateUsage(posted, 14.8m, new DateOnly(2026, 12, 24)), date);
        // true betyder, at resultatet også indeholder forventet optjening.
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

        // Samme 10 dage beregnes med en hel og en halv arbejdsdag.
        // 10 * 7,4 = 74 timer. 10 * 3,7 = 37 timer.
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

    [Fact]
    public void FutureHolidayIsReservedButIsNotDebtYet()
    {
        // Medarbejderen har én dag, men har fået godkendt to dage i fremtiden.
        var periods = new List<HolidayBalancePeriod>();
        var credit = CreateCredit(HolidayAccount.WeeksOneToFive, 7.4m);
        var today = new DateOnly(2026, 12, 1);
        var holidayDate = new DateOnly(2026, 12, 24);
        HolidayLedgerService.ApplyCredit(periods, credit, 7.4m);
        HolidayLedgerService.ApplyUsage(periods, CreateUsage(credit, 14.8m, holidayDate), today);

        // 7,4 - 14,8 = -7,4 disponible timer. Ferien er endnu ikke brugt, så gælden er 0.
        var beforeHoliday = HolidayLedgerService.CalculateBalance(periods, today, 7.4m, false);
        Assert.Equal(-7.4m, beforeHoliday.WeeksOneToFiveHours);
        Assert.Equal(0m, beforeHoliday.WeeksOneToFiveDebtHours);

        periods.Clear(); // Beregn igen på selve feriedagen.
        HolidayLedgerService.ApplyCredit(periods, credit, 7.4m);
        HolidayLedgerService.ApplyUsage(periods, CreateUsage(credit, 14.8m, holidayDate), holidayDate);
        // På feriedagen er begge dage brugt. Den manglende dag er nu faktisk gæld.
        var duringHoliday = HolidayLedgerService.CalculateBalance(periods, holidayDate, 7.4m, false);
        Assert.Equal(-7.4m, duringHoliday.WeeksOneToFiveHours);
        Assert.Equal(7.4m, duringHoliday.WeeksOneToFiveDebtHours);
    }

    [Fact]
    public void TransferKeepsTheEarningYearAndIsUsedFirst()
    {
        var periods = new List<HolidayBalancePeriod>();
        var credit = CreateCredit(HolidayAccount.WeeksOneToFive, 74m);
        HolidayLedgerService.ApplyCredit(periods, credit, 7.4m); // 10 dage.
        var transfer = new HolidayTransfer();
        transfer.Account = credit.Account;
        transfer.EarningStart = credit.EarningStart;
        transfer.EarningEnd = credit.EarningEnd;
        transfer.SourceUsageStart = credit.UsageStart;
        transfer.SourceUsageEnd = credit.UsageEnd;
        transfer.TargetUsageStart = new DateOnly(2028, 1, 1);
        transfer.TargetUsageEnd = new DateOnly(2028, 12, 31);
        transfer.Days = 5;
        transfer.Hours = 37m;

        // Træk fem dage fra den gamle periode, og læg dem i den nye.
        // De flyttes kun: medarbejderen har stadig 10 dage i alt.
        HolidayLedgerService.ApplyTransferOut(periods, transfer);
        HolidayLedgerService.ApplyTransferIn(periods, transfer);

        Assert.Equal(5m, periods[0].Days); // Fem dage bliver i den gamle periode.
        Assert.Equal(5m, periods[1].Days); // Fem dage flyttes til den nye periode.
        // Optjeningsåret bevares, selvom dagene må bruges i en ny periode.
        Assert.Equal(credit.EarningStart, periods[1].EarningStart);
        Assert.Equal(credit.EarningEnd, periods[1].EarningEnd);
        Assert.Equal(transfer.TargetUsageStart, periods[1].UsageStart);
        Assert.Equal(transfer.TargetUsageEnd, periods[1].UsageEnd);
        Assert.Equal(37m, periods[0].TransferOutHours);
        Assert.Equal(37m, periods[1].TransferInHours);
        Assert.True(periods[1].IsTransferred);
        // Same kontrollerer, at den overførte periode står først i rækkefølgen.
        Assert.Same(periods[1], HolidayDebtService.UsageOrder(periods)[0]);
        Assert.Equal(74m, credit.Hours); // Den oprindelige post bliver ikke ændret.
    }

    // Hjælperne nedenfor laver kun testdata. De gemmer ikke noget i databasen.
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
