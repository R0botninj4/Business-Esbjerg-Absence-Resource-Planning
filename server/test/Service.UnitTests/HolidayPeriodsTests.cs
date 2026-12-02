using Service;
using Infra;

namespace Service.UnitTests;

public class HolidayPeriodsTests
{
    private static HolidayRulePeriodSettings Settings()
    {
        var settings = new HolidayRulePeriodSettings();
        settings.HolidayEarningStartMonth = 9;
        settings.HolidayEarningStartDay = 1;
        settings.HolidayUsageStartMonth = 9;
        settings.HolidayUsageStartDay = 1;
        settings.HolidayUsageStartYearOffset = 0;
        settings.HolidayUsageEndMonth = 12;
        settings.HolidayUsageEndDay = 31;
        settings.HolidayUsageEndYearOffset = 1;
        settings.SixthWeekEarningStartMonth = 1;
        settings.SixthWeekEarningStartDay = 1;
        settings.SixthWeekUsageStartMonth = 5;
        settings.SixthWeekUsageStartDay = 1;
        settings.SixthWeekUsageStartYearOffset = 1;
        settings.SixthWeekUsageEndMonth = 4;
        settings.SixthWeekUsageEndDay = 30;
        settings.SixthWeekUsageEndYearOffset = 2;
        settings.MainHolidayDays = 15;
        settings.MainHolidayStartMonth = 5;
        settings.MainHolidayStartDay = 1;
        settings.MainHolidayEndMonth = 9;
        settings.MainHolidayEndDay = 30;
        settings.MainHolidayNoticeMonths = 3;
        settings.OtherHolidayNoticeMonths = 1;
        settings.DebtDeadlineMonth = 8;
        settings.DebtDeadlineDay = 31;
        settings.HolidayTransferDeadlineMonth = 12;
        settings.HolidayTransferDeadlineDay = 31;
        settings.SixthWeekTransferDeadlineMonth = 9;
        settings.SixthWeekTransferDeadlineDay = 30;
        return settings;
    }

    [Fact]
    public void WeeksOneToFive_AreEarnedSeptemberToAugustAndUsedUntilDecemberNextYear()
    {
        var periods = HolidayRulePeriodsCalculator.Calculate(Settings(), 2026).WeeksOneToFive;

        Assert.Equal(new DateOnly(2026, 9, 1), periods.EarningStart);
        Assert.Equal(new DateOnly(2027, 8, 31), periods.EarningEnd);
        Assert.Equal(new DateOnly(2026, 9, 1), periods.UsageStart);
        Assert.Equal(new DateOnly(2027, 12, 31), periods.UsageEnd);
    }

    [Fact]
    public void SixthWeek_EarnedIn2026CanBeUsedFromMay2027ToApril2028()
    {
        var periods = HolidayRulePeriodsCalculator.Calculate(Settings(), 2026).SixthWeek;

        Assert.Equal(new DateOnly(2026, 1, 1), periods.EarningStart);
        Assert.Equal(new DateOnly(2026, 12, 31), periods.EarningEnd);
        Assert.Equal(new DateOnly(2027, 5, 1), periods.UsageStart);
        Assert.Equal(new DateOnly(2028, 4, 30), periods.UsageEnd);
    }

    [Fact]
    public void DebtDeadline_IsThirtyFirstOfAugustAtTheEndOfTheEarningYear()
    {
        var result = HolidayRulePeriodsCalculator.Calculate(Settings(), 2026);

        Assert.Equal(new DateOnly(2027, 8, 31), result.DebtDeadline);
    }

    [Fact]
    public void MainHolidayWindow_IsFirstOfMayToThirtiethOfSeptember()
    {
        var result = HolidayRulePeriodsCalculator.Calculate(Settings(), 2026);

        Assert.Equal(new DateOnly(2027, 5, 1), result.MainHolidayStart);
        Assert.Equal(new DateOnly(2027, 9, 30), result.MainHolidayEnd);
    }

    [Fact]
    public void MainHolidayLongerThanTheWindow_IsRejected()
    {
        var settings = Settings();
        // Vinduet er 153 dage.
        settings.MainHolidayDays = 154;

        Assert.Throws<ArgumentException>(() => HolidayRulePeriodsCalculator.Calculate(settings, 2026));
    }

    [Fact]
    public void MainHolidayDaysEqualToTheWindow_IsAccepted()
    {
        var settings = Settings();
        settings.MainHolidayDays = 153;

        HolidayRulePeriodsCalculator.Calculate(settings, 2026);
    }

    [Fact]
    public void NegativeNotice_IsRejected()
    {
        var settings = Settings();
        settings.MainHolidayNoticeMonths = -1;

        Assert.Throws<ArgumentException>(() => HolidayRulePeriodsCalculator.Calculate(settings, 2026));
    }

    [Fact]
    public void ImpossibleDate_IsRejected()
    {
        var settings = Settings();
        settings.DebtDeadlineMonth = 2;
        settings.DebtDeadlineDay = 29;

        Assert.Throws<ArgumentException>(() => HolidayRulePeriodsCalculator.Calculate(settings, 2026));
    }

    [Fact]
    public void UsageEndingBeforeTheEarningPeriod_IsRejected()
    {
        var settings = Settings();
        settings.HolidayUsageEndYearOffset = 0;
        settings.HolidayUsageEndMonth = 6;

        Assert.Throws<ArgumentException>(() => HolidayRulePeriodsCalculator.Calculate(settings, 2026));
    }
}