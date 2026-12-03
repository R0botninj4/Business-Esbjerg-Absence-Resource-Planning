using Infra;
using Service;
using Xunit;

namespace Service.UnitTests;

public class HolidayPolicyTests
{
    [Fact]
    public void DebtHasALimitAndMustBeRepaid()
    {
        var rule = HolidayTestData.CreateRule();
        var history = new[] { rule };
        var period = new HolidayBalancePeriod();
        period.UsageEnd = new DateOnly(2026, 12, 31);
        period.Days = -5m;
        var periods = new List<HolidayBalancePeriod> { period };
        var july = new DateOnly(2026, 7, 1);
        var august31 = new DateOnly(2026, 8, 31);

        HolidayDebtService.CheckDebt(periods, july, history); // Fem dage er tilladt.
        period.Days = -5.01m;
        Assert.Throws<HolidayRequestConflictException>(() => HolidayDebtService.CheckDebt(periods, july, history));

        period.Days = -0.01m;
        // Selv en lille gæld skal afvises ved gældsfristen eller periodens udløb.
        Assert.Throws<HolidayRequestConflictException>(() => HolidayDebtService.CheckDebt(periods, august31, history));
        Assert.Throws<HolidayRequestConflictException>(() => HolidayDebtService.CheckDebt(periods, period.UsageEnd, history));
        period.Days = 0;
        HolidayDebtService.CheckDebt(periods, august31, history); // Nul er nok ved fristen.
    }

    [Fact]
    public void TransferNeedsPermissionAndWrittenAgreement()
    {
        var rule = HolidayTestData.CreateRule();
        var transfer = CreateTransfer();
        var approved = new HolidayTransfer[0];

        HolidayTransferService.CheckTransferLimits(transfer, rule, transfer.Deadline, approved);
        // 20 af de 25 dage er beskyttet mod overførsel. Derfor kan kun 5 flyttes.
        HolidayTransferService.CheckProtectedDays(transfer, rule, 25m, 0m);
        Assert.Throws<HolidayRequestConflictException>(() => HolidayTransferService.CheckProtectedDays(transfer, rule, 20m, 0m));
        Assert.Throws<HolidayRequestConflictException>(() => HolidayTransferService.CheckTransferLimits(transfer, rule, transfer.Deadline.AddDays(1), approved));

        transfer.Days = 6;
        Assert.Throws<HolidayRequestConflictException>(() => HolidayTransferService.CheckTransferLimits(transfer, rule, transfer.Deadline, approved));
        transfer.Days = 5;
        rule.AllowTransfer = false;
        Assert.Throws<HolidayRequestConflictException>(() => HolidayTransferService.CheckTransferLimits(transfer, rule, transfer.Deadline, approved));

        // En godkendelse skal have en reference til den skriftlige aftale.
        var decision = new HolidayTransferDecisionInput();
        decision.Approve = true;
        Assert.Throws<ArgumentException>(() => HolidayTransferService.CheckDecisionInput(decision));
        decision.AgreementReference = "Underskrevet aftale 123";
        HolidayTransferService.CheckDecisionInput(decision);
    }

    [Fact]
    public void SicknessHasFiveWaitingDaysAndNeedsDocumentation()
    {
        var report = new HolidayObstacle();
        report.Kind = "sicknessDuring";
        report.DocumentationReference = "Lægeerklæring 123";
        var day = new HolidayObstacleDay();
        day.HolidayYearStart = new DateOnly(2025, 9, 1);
        day.WaitingDays = 5;
        var account = HolidayAccount.WeeksOneToFive;
        var previous = new HolidayObstacleDay[0];
        var waitingDates = new List<DateOnly>();
        var monday = new DateOnly(2026, 6, 1);

        // Karensdage er dage, der ikke gives tilbage ved sygdom under ferien.
        // Listen husker, hvilke datoer der allerede er talt med i denne beregning.
        // De første fem arbejdsdage er karensdage.
        for (int index = 0; index < 5; index++)
        {
            day.Date = monday.AddDays(index);
            Assert.True(HolidayObstacleService.IsWaitingDay(report, day, account, previous, waitingDates));
            waitingDates.Add(day.Date);
        }

        day.Date = monday.AddDays(7); // Den sjette arbejdsdag, efter weekenden.
        Assert.False(HolidayObstacleService.IsWaitingDay(report, day, account, previous, waitingDates));
        day.WaitingDays = 6; // En ændret regel skal også bruges.
        Assert.True(HolidayObstacleService.IsWaitingDay(report, day, account, previous, waitingDates));
        day.WaitingDays = 5;
        report.DocumentationReference = "";
        Assert.Throws<ArgumentException>(() => HolidayObstacleService.IsWaitingDay(report, day, account, previous, waitingDates));
        Assert.False(HolidayObstacleService.IsWaitingDay(report, day, HolidayAccount.SixthWeek, previous, waitingDates));
        report.Kind = "sicknessBefore";
        Assert.False(HolidayObstacleService.IsWaitingDay(report, day, account, previous, waitingDates));
    }

    [Fact]
    public void BothAccountsShareTheDebtLimit()
    {
        var rule = HolidayTestData.CreateRule();
        rule.MaximumDebtDays = 3;
        // Minus betyder gæld. Kontiene må tilsammen højst skylde 3 dage i denne test.
        var holiday = new HolidayBalancePeriod();
        holiday.Account = HolidayAccount.WeeksOneToFive;
        holiday.UsageEnd = new DateOnly(2026, 12, 31);
        holiday.Days = -2;
        var sixthWeek = new HolidayBalancePeriod();
        sixthWeek.Account = HolidayAccount.SixthWeek;
        sixthWeek.UsageEnd = holiday.UsageEnd;
        sixthWeek.Days = -1;
        var periods = new List<HolidayBalancePeriod> { holiday, sixthWeek };
        var date = new DateOnly(2026, 7, 1);
        var rules = new[] { rule };

        HolidayDebtService.CheckDebt(periods, date, rules); // 2 + 1 = 3 dage er tilladt.
        sixthWeek.Days = -2;
        Assert.Throws<HolidayRequestConflictException>(() => HolidayDebtService.CheckDebt(periods, date, rules));
    }

    [Fact]
    public void TransferCannotUseReservedDaysOrExceedTheSharedLimit()
    {
        var rule = HolidayTestData.CreateRule();
        var transfer = CreateTransfer();
        transfer.Days = 3;
        // Der er allerede overført 2 dage fra uge 6. Nu ønskes 3 fra uge 1-5.
        var previous = CreateTransfer();
        previous.Account = HolidayAccount.SixthWeek;
        previous.Days = 2;
        var approved = new[] { previous };

        HolidayTransferService.CheckTransferLimits(transfer, rule, transfer.Deadline, approved);
        previous.Days = 3; // 3 + 3 overstiger det fælles loft på 5.
        Assert.Throws<HolidayRequestConflictException>(() => HolidayTransferService.CheckTransferLimits(transfer, rule, transfer.Deadline, approved));

        var balance = new HolidayBalancePeriod();
        balance.Days = 5;
        balance.ReservedDays = 2;
        HolidayTransferService.CheckSourceBalance(transfer, balance); // 5 - 2 = 3 ledige dage.
        balance.ReservedDays = 3;
        Assert.Throws<HolidayRequestConflictException>(() => HolidayTransferService.CheckSourceBalance(transfer, balance));
        Assert.Throws<HolidayRequestConflictException>(() => HolidayTransferService.CheckSourceBalance(transfer, null));
        // 25 optjente - 20 beskyttede - 3 allerede overførte = kun 2 dage tilbage.
        Assert.Throws<HolidayRequestConflictException>(() => HolidayTransferService.CheckProtectedDays(transfer, rule, 25, 3));
    }

    private static HolidayTransfer CreateTransfer()
    {
        var transfer = new HolidayTransfer();
        transfer.Account = HolidayAccount.WeeksOneToFive;
        transfer.SourceUsageStart = new DateOnly(2025, 9, 1);
        transfer.SourceUsageEnd = new DateOnly(2026, 12, 31);
        transfer.TargetUsageStart = new DateOnly(2027, 1, 1);
        transfer.TargetUsageEnd = new DateOnly(2027, 12, 31);
        transfer.Deadline = new DateOnly(2026, 12, 31);
        transfer.Days = 5;
        return transfer;
    }
}
