using Service;
using Infra;

namespace Service.UnitTests;

public class HolidayPeriodsTests
{
    [Fact]
    public void BothAccountsHaveCorrectPeriods()
    {
        var periods = HolidayRulePeriodsCalculator.Calculate(HolidayTestData.CreateSettings(), 2026).WeeksOneToFive;

        Assert.Equal(new DateOnly(2026, 9, 1), periods.EarningStart);
        Assert.Equal(new DateOnly(2027, 8, 31), periods.EarningEnd);
        Assert.Equal(new DateOnly(2026, 9, 1), periods.UsageStart);
        Assert.Equal(new DateOnly(2027, 12, 31), periods.UsageEnd);
        Assert.Equal(new DateOnly(2027, 12, 31), periods.TransferDeadline);

        var sixthWeek = HolidayRulePeriodsCalculator.Calculate(HolidayTestData.CreateSettings(), 2026).SixthWeek;
        Assert.Equal(new DateOnly(2026, 1, 1), sixthWeek.EarningStart);
        Assert.Equal(new DateOnly(2026, 12, 31), sixthWeek.EarningEnd);
        Assert.Equal(new DateOnly(2027, 5, 1), sixthWeek.UsageStart);
        Assert.Equal(new DateOnly(2028, 4, 30), sixthWeek.UsageEnd);
        Assert.Equal(new DateOnly(2028, 9, 30), sixthWeek.TransferDeadline);
    }

    [Fact]
    public void MainHolidayAndDebtHaveCorrectDates()
    {
        var result = HolidayRulePeriodsCalculator.Calculate(HolidayTestData.CreateSettings(), 2026);

        Assert.Equal(new DateOnly(2027, 8, 31), result.DebtDeadline);
        Assert.Equal(new DateOnly(2027, 5, 1), result.MainHolidayStart);
        Assert.Equal(new DateOnly(2027, 9, 30), result.MainHolidayEnd);
    }

    [Fact]
    public void MainHolidayMustFitInTheWindow()
    {
        var settings = HolidayTestData.CreateSettings();
        settings.MainHolidayDays = 153;
        HolidayRulePeriodsCalculator.Calculate(settings, 2026);

        // 154 dage kan ikke passe i et vindue med 153 dage.
        settings.MainHolidayDays = 154;

        Assert.Throws<ArgumentException>(() => HolidayRulePeriodsCalculator.Calculate(settings, 2026));
    }

    [Fact]
    public void InvalidSettingsAreRejected()
    {
        var settings = HolidayTestData.CreateSettings();
        settings.DebtDeadlineMonth = 2;
        settings.DebtDeadlineDay = 29;
        Assert.Throws<ArgumentException>(() => HolidayRulePeriodsCalculator.Calculate(settings, 2026));

        settings = HolidayTestData.CreateSettings();
        settings.MainHolidayNoticeMonths = -1;
        Assert.Throws<ArgumentException>(() => HolidayRulePeriodsCalculator.Calculate(settings, 2026));

        settings = HolidayTestData.CreateSettings();
        settings.HolidayUsageEndYearOffset = 0;
        settings.HolidayUsageEndMonth = 6;
        Assert.Throws<ArgumentException>(() => HolidayRulePeriodsCalculator.Calculate(settings, 2026));

        settings = HolidayTestData.CreateSettings();
        settings.HolidayEarningStartMonth = 13;
        Assert.Throws<ArgumentException>(() => HolidayRulePeriodsCalculator.Calculate(settings, 2026));
    }

}