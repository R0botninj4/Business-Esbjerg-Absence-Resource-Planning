using Infra;
using Service;
using Xunit;

namespace Service.UnitTests;

public class HolidayAccrualTests
{
    [Fact]
    public void FullYearEarnsCorrectHours()
    {
        var rule = HolidayTestData.CreateRule();
        var employee = new Employment();
        employee.StartDate = new DateOnly(2000, 1, 1);

        var holiday = Calculate(new DateOnly(2026, 9, 1), new DateOnly(2027, 8, 31), employee, rule, 37m);
        var sixthWeek = Calculate(new DateOnly(2026, 1, 1), new DateOnly(2026, 12, 31), employee, rule, 37m);
        Assert.Equal(185m, holiday.WeeksOneToFiveHours); // 25 dage gange 7,4 timer.
        Assert.Equal(37m, sixthWeek.SixthWeekHours);

        // Systemet starter i januar. Det må ikke opfinde optjening fra året før.
        var firstYear = Calculate(new DateOnly(2025, 9, 1), new DateOnly(2026, 8, 31), employee, rule, 37m);
        Assert.Equal(123.14m, firstYear.WeeksOneToFiveHours);
        Assert.Equal(new DateOnly(2026, 1, 1), HolidayAccrualService.GetAccrualStart(new[] { employee }, rule));
    }

    [Fact]
    public void FewerWorkingHoursEarnLessHoliday()
    {
        var rule = HolidayTestData.CreateRule();
        var employee = new Employment();
        employee.StartDate = new DateOnly(2026, 11, 1);
        var start = employee.StartDate;
        var end = new DateOnly(2026, 11, 30);

        var fullMonth = Calculate(start, end, employee, rule, 37m);
        Assert.Equal(15.39m, fullMonth.WeeksOneToFiveHours);
        Assert.Equal(3.08m, fullMonth.SixthWeekHours);

        // Ansat midt i måneden og arbejder på halv tid.
        employee.StartDate = new DateOnly(2026, 11, 16);
        var partTime = Calculate(start, end, employee, rule, 18.5m);
        Assert.Equal(3.85m, partTime.WeeksOneToFiveHours);
        Assert.Equal(0.77m, partTime.SixthWeekHours);

        // Fratræden midt i måneden giver samme antal ansættelsesdage.
        employee.StartDate = start;
        employee.EndDate = new DateOnly(2026, 11, 15);
        var leaving = Calculate(start, end, employee, rule, 18.5m);
        Assert.Equal(3.85m, leaving.WeeksOneToFiveHours);
        Assert.Equal(0.77m, leaving.SixthWeekHours);
    }

    [Fact]
    public void RuleChangesKeepTheOldCalculations()
    {
        var employee = new Employment();
        employee.StartDate = new DateOnly(2000, 1, 1);
        var oldRule = HolidayTestData.CreateRule();
        var newRule = HolidayTestData.CreateRule();
        newRule.EffectiveFrom = new DateOnly(2026, 2, 1);
        newRule.HolidayDaysPerMonth = 2.16m;
        var history = new[] { newRule, oldRule };

        Assert.Equal(oldRule.Id, HolidayDebtService.RuleOn(history, new DateOnly(2026, 1, 31)).Id);
        Assert.Equal(newRule.Id, HolidayDebtService.RuleOn(history, new DateOnly(2026, 2, 1)).Id);

        var january = Calculate(new DateOnly(2026, 1, 1), new DateOnly(2026, 1, 31), employee, oldRule, 37m);
        var february = Calculate(new DateOnly(2026, 2, 1), new DateOnly(2026, 2, 28), employee, newRule, 37m);
        Assert.Equal(15.39m, january.WeeksOneToFiveHours);
        Assert.Equal(15.98m, february.WeeksOneToFiveHours);
        Assert.Equal(oldRule.Id, january.Days[0].HolidayRuleId);
        Assert.Equal(newRule.Id, february.Days[0].HolidayRuleId);
    }

    private static HolidayAccrualResult Calculate(DateOnly start, DateOnly end,
        Employment employee, HolidayRule rule, decimal weeklyHours)
    {
        var result = new HolidayAccrualResult();
        var employments = new[] { employee };
        var plan = new WorkSchedule();
        plan.Id = Guid.NewGuid();
        var systemStart = HolidayAccrualService.GetAccrualStart(employments, rule);

        // Kør programmets beregning én gang for hver dato. Ingen database.
        for (var date = start; date <= end; date = date.AddDays(1))
        {
            if (date >= systemStart)
                HolidayAccrualService.CalculateDate(employments, date, rule, plan, weeklyHours, result);
        }
        return result;
    }
}
