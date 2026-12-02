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
        HolidayTransferService.CheckProtectedDays(transfer, rule, 25m, 0m);
        Assert.Throws<HolidayRequestConflictException>(() => HolidayTransferService.CheckProtectedDays(transfer, rule, 20m, 0m));
        Assert.Throws<HolidayRequestConflictException>(() => HolidayTransferService.CheckTransferLimits(transfer, rule, transfer.Deadline.AddDays(1), approved));

        transfer.Days = 6;
        Assert.Throws<HolidayRequestConflictException>(() => HolidayTransferService.CheckTransferLimits(transfer, rule, transfer.Deadline, approved));
        transfer.Days = 5;
        rule.AllowTransfer = false;
        Assert.Throws<HolidayRequestConflictException>(() => HolidayTransferService.CheckTransferLimits(transfer, rule, transfer.Deadline, approved));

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

        // De første fem arbejdsdage er karensdage.
        for (int index = 0; index < 5; index++)
        {
            day.Date = monday.AddDays(index);
            Assert.True(HolidayObstacleService.IsWaitingDay(report, day, account, previous, waitingDates));
            waitingDates.Add(day.Date);
        }

        day.Date = monday.AddDays(7); // Den sjette arbejdsdag.
        Assert.False(HolidayObstacleService.IsWaitingDay(report, day, account, previous, waitingDates));
        report.DocumentationReference = "";
        Assert.Throws<ArgumentException>(() => HolidayObstacleService.IsWaitingDay(report, day, account, previous, waitingDates));
        Assert.False(HolidayObstacleService.IsWaitingDay(report, day, HolidayAccount.SixthWeek, previous, waitingDates));
        report.Kind = "sicknessBefore";
        Assert.False(HolidayObstacleService.IsWaitingDay(report, day, account, previous, waitingDates));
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