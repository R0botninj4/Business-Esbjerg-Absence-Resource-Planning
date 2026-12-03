using Infra;
using Service;
using Xunit;

namespace Service.UnitTests;

public class HolidayHoursTests
{
    [Fact]
    public void WorkingHoursFollowTheTimesAndAreRounded()
    {
        var day = new WorkScheduleDay();
        day.Day = DayOfWeek.Monday;
        day.StartTime = new TimeOnly(8, 0);
        day.EndTime = new TimeOnly(15, 30);
        Assert.Equal(7.5m, HolidayHoursCalculator.CalculateDay(day));

        // Fredag: syv timer.
        day.Day = DayOfWeek.Friday;
        day.EndTime = new TimeOnly(15, 0);
        Assert.Equal(7m, HolidayHoursCalculator.CalculateDay(day));

        // Deltid og afrunding.
        day.EndTime = new TimeOnly(12, 0);
        Assert.Equal(4m, HolidayHoursCalculator.CalculateDay(day));
        day.EndTime = new TimeOnly(9, 20);
        Assert.Equal(1.33m, HolidayHoursCalculator.CalculateDay(day));
    }

    [Fact]
    public void NonWorkingDaysUseNoHolidayHours()
    {
        var day = new WorkScheduleDay();
        day.StartTime = new TimeOnly(8, 0);
        day.EndTime = new TimeOnly(15, 30);
        day.Day = DayOfWeek.Saturday;
        Assert.Equal(0m, HolidayHoursCalculator.CalculateDay(day));
        day.Day = DayOfWeek.Sunday;
        Assert.Equal(0m, HolidayHoursCalculator.CalculateDay(day));

        day.Day = DayOfWeek.Monday;
        day.IsDayOff = true;
        Assert.Equal(0m, HolidayHoursCalculator.CalculateDay(day));

        // Helligdag: nul timer. Informationsdag: normal arbejdstid.
        day.IsDayOff = false;
        var holiday = new CalendarDay();
        holiday.Name = "Helligdag";
        holiday.UsesHolidayHours = false;
        var date = new DateOnly(2026, 12, 21);
        var planId = Guid.NewGuid();
        Assert.Equal(0m, HolidayHoursService.CalculateDay(date, planId, day, holiday).Hours);
        holiday.UsesHolidayHours = true;
        Assert.Equal(7.5m, HolidayHoursService.CalculateDay(date, planId, day, holiday).Hours);
    }

    [Fact]
    public void InvalidWorkingTimesGiveAnError()
    {
        var day = new WorkScheduleDay();
        day.Day = DayOfWeek.Monday;
        day.EndTime = new TimeOnly(15, 30);
        Assert.Throws<ArgumentException>(() => HolidayHoursCalculator.CalculateDay(day));

        // Manglende sluttid.
        day.StartTime = new TimeOnly(8, 0);
        day.EndTime = null;
        Assert.Throws<ArgumentException>(() => HolidayHoursCalculator.CalculateDay(day));

        // Samme tidspunkt eller sluttid før starttid.
        day.EndTime = new TimeOnly(8, 0);
        Assert.Throws<ArgumentException>(() => HolidayHoursCalculator.CalculateDay(day));
        day.EndTime = new TimeOnly(7, 0);
        Assert.Throws<ArgumentException>(() => HolidayHoursCalculator.CalculateDay(day));
    }
}

// Testdata genbruges. Klassen indeholder ingen tests eller beregninger.
internal static class HolidayTestData
{
    internal static HolidayRulePeriodSettings CreateSettings()
    {
        var settings = new HolidayRulePeriodSettings();

        // Uge 1–5.
        settings.HolidayEarningStartMonth = 9;
        settings.HolidayEarningStartDay = 1;
        settings.HolidayUsageStartMonth = 9;
        settings.HolidayUsageStartDay = 1;
        settings.HolidayUsageStartYearOffset = 0;
        settings.HolidayUsageEndMonth = 12;
        settings.HolidayUsageEndDay = 31;
        settings.HolidayUsageEndYearOffset = 1;
        settings.HolidayTransferDeadlineMonth = 12;
        settings.HolidayTransferDeadlineDay = 31;

        // Uge 6.
        settings.SixthWeekEarningStartMonth = 1;
        settings.SixthWeekEarningStartDay = 1;
        settings.SixthWeekUsageStartMonth = 5;
        settings.SixthWeekUsageStartDay = 1;
        settings.SixthWeekUsageStartYearOffset = 1;
        settings.SixthWeekUsageEndMonth = 4;
        settings.SixthWeekUsageEndDay = 30;
        settings.SixthWeekUsageEndYearOffset = 2;
        settings.SixthWeekTransferDeadlineMonth = 9;
        settings.SixthWeekTransferDeadlineDay = 30;

        // Hovedferie og gældsfrist.
        settings.MainHolidayDays = 15;
        settings.MainHolidayStartMonth = 5;
        settings.MainHolidayStartDay = 1;
        settings.MainHolidayEndMonth = 9;
        settings.MainHolidayEndDay = 30;
        settings.MainHolidayNoticeMonths = 3;
        settings.OtherHolidayNoticeMonths = 1;
        settings.DebtDeadlineMonth = 8;
        settings.DebtDeadlineDay = 31;

        return settings;
    }
    internal static HolidayRule CreateRule()
    {
        var rule = new HolidayRule();
        rule.Id = Guid.NewGuid();
        rule.EffectiveFrom = new DateOnly(2026, 1, 1);
        rule.Periods = CreateSettings();
        rule.HolidayDaysPerMonth = 2.08m;
        rule.HolidayDaysPerYear = 25m;
        rule.SixthWeekEnabled = true;
        rule.SixthWeekHoursPerMonth = 3.083m;
        rule.SixthWeekHoursPerCalendarDay = 0.103m;
        rule.FullTimeHoursPerWeek = 37m;
        rule.MaximumDebtDays = 5m;
        rule.AllowTransfer = true;
        rule.MaximumTransferDays = 5;
        rule.NonTransferableHolidayDays = 20;
        return rule;
    }
}
