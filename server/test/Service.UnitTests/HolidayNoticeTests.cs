using Infra;

namespace Service.UnitTests;

public class HolidayNoticeTests
{
    private static HolidayRulePeriodSettings Settings()
    {
        var settings = new HolidayRulePeriodSettings();
        settings.MainHolidayDays = 15;
        settings.MainHolidayStartMonth = 5;
        settings.MainHolidayStartDay = 1;
        settings.MainHolidayEndMonth = 9;
        settings.MainHolidayEndDay = 30;
        settings.MainHolidayNoticeMonths = 3;
        settings.OtherHolidayNoticeMonths = 1;
        return settings;
    }
    
    private static List<HolidayRequestDay> Days(DateOnly start, DateOnly end, params DateOnly[] publicHolidays)
    {
        var days = new List<HolidayRequestDay>();
        for (var date = start; date <= end; date = date.AddDays(1))
        {
            var day = new HolidayRequestDay();
            day.Date = date;
            if (publicHolidays.Contains(date))
            {
                day.CalendarDayId = Guid.NewGuid();
            }
            else if (date.DayOfWeek == DayOfWeek.Friday)
            {
                day.Hours = 7;
            }
            else if (date.DayOfWeek != DayOfWeek.Saturday && date.DayOfWeek != DayOfWeek.Sunday)
            {
                day.Hours = 7.5m;
            }
            days.Add(day);
        }
        return days;
    }

    private static HolidayNoticeResult Evaluate(DateOnly start, DateOnly end, HolidayRulePeriodSettings? settings = null)
    {
        return HolidayNoticeValidator.Evaluate(HolidayAccount.WeeksOneToFive, Days(start, end),
            settings ?? Settings(), new DateOnly(2026, 1, 1));
    }

    [Fact]
    public void ThreeWeeksInWindow_IsMainHoliday()
    {
        var result = Evaluate(new DateOnly(2026, 7, 6), new DateOnly(2026, 7, 24));

        Assert.True(result.IsMainHoliday);
        Assert.Equal(3, result.NoticeMonths);
    }

    [Fact]
    public void FourteenWorkingDays_IsNotMainHoliday()
    {
        var result = Evaluate(new DateOnly(2026, 7, 6), new DateOnly(2026, 7, 23));

        Assert.False(result.IsMainHoliday);
        Assert.Equal(1, result.NoticeMonths);
    }

    [Fact]
    public void PublicHoliday_DoesNotCountAsWorkingDay()
    {
        var days = Days(new DateOnly(2026, 7, 6), new DateOnly(2026, 7, 24), new DateOnly(2026, 7, 8));

        var result = HolidayNoticeValidator.Evaluate(HolidayAccount.WeeksOneToFive, days, Settings(), new DateOnly(2026, 1, 1));

        Assert.False(result.IsMainHoliday);
    }

    [Fact]
    public void WindowStart_FirstOfMayIsInsideTheWindow()
    {
        var result = Evaluate(new DateOnly(2026, 5, 1), new DateOnly(2026, 5, 21));

        Assert.True(result.IsMainHoliday);
    }

    [Fact]
    public void WindowStart_StartingTheDayBeforeLeavesOneDayTooFew()
    {
        var result = Evaluate(new DateOnly(2026, 4, 30), new DateOnly(2026, 5, 20));

        Assert.False(result.IsMainHoliday);
    }

    [Fact]
    public void WindowEnd_ThirtiethOfSeptemberIsInsideTheWindow()
    {
        var result = Evaluate(new DateOnly(2026, 9, 10), new DateOnly(2026, 9, 30));

        Assert.True(result.IsMainHoliday);
    }

    [Fact]
    public void WindowEnd_DaysAfterThirtiethOfSeptemberDoNotCount()
    {
        var result = Evaluate(new DateOnly(2026, 9, 11), new DateOnly(2026, 10, 1));

        Assert.False(result.IsMainHoliday);
    }

    [Fact]
    public void ThreeWeeksOutsideWindow_IsNotMainHoliday()
    {
        var result = Evaluate(new DateOnly(2026, 10, 5), new DateOnly(2026, 10, 23));

        Assert.False(result.IsMainHoliday);
    }

    [Fact]
    public void WindowAcrossNewYear_IsFoundFromTheYearBefore()
    {
        var settings = Settings();
        settings.MainHolidayStartMonth = 11;
        settings.MainHolidayEndMonth = 2;
        settings.MainHolidayEndDay = 28;

        var result = Evaluate(new DateOnly(2027, 1, 4), new DateOnly(2027, 1, 22), settings);

        Assert.True(result.IsMainHoliday);
    }

    [Fact]
    public void MainHolidayDaysZero_NeverGivesMainHoliday()
    {
        var settings = Settings();
        settings.MainHolidayDays = 0;

        var result = Evaluate(new DateOnly(2026, 7, 6), new DateOnly(2026, 7, 24), settings);

        Assert.False(result.IsMainHoliday);
    }

    [Fact]
    public void SixthWeek_IsExemptFromNoticeAndMainHoliday()
    {
        var days = Days(new DateOnly(2026, 7, 6), new DateOnly(2026, 7, 24));
        var today = new DateOnly(2026, 7, 5);

        var result = HolidayNoticeValidator.Validate(HolidayAccount.SixthWeek, days, Settings(), today);

        Assert.False(result.IsMainHoliday);
        Assert.Equal(0, result.NoticeMonths);
        Assert.Empty(result.Warnings);
    }

    [Fact]
    public void OtherHoliday_NeedsOneMonthNotice()
    {
        var settings = Settings();
        var today = new DateOnly(2026, 11, 25);

        HolidayNoticeValidator.Validate(HolidayAccount.WeeksOneToFive,
            Days(new DateOnly(2026, 12, 25), new DateOnly(2026, 12, 25)), settings, today);

        var exception = Assert.Throws<ArgumentException>(() => HolidayNoticeValidator.Validate(HolidayAccount.WeeksOneToFive,
            Days(new DateOnly(2026, 12, 24), new DateOnly(2026, 12, 24)), settings, today));
        Assert.Contains("25-12-2026", exception.Message);
    }

    [Fact]
    public void MainHoliday_NeedsThreeMonthsNotice()
    {
        var settings = Settings();
        var days = Days(new DateOnly(2026, 7, 6), new DateOnly(2026, 7, 24));

        HolidayNoticeValidator.Validate(HolidayAccount.WeeksOneToFive, days, settings, new DateOnly(2026, 4, 6));

        var exception = Assert.Throws<ArgumentException>(() =>
            HolidayNoticeValidator.Validate(HolidayAccount.WeeksOneToFive, days, settings, new DateOnly(2026, 4, 7)));
        Assert.Contains("Hovedferie", exception.Message);
        Assert.Contains("3 måneder", exception.Message);
    }

    [Fact]
    public void Notice_UsesTheLastDayOfShortMonths()
    {
        var settings = Settings();
        var today = new DateOnly(2026, 3, 31);
        
        HolidayNoticeValidator.Validate(HolidayAccount.WeeksOneToFive,
            Days(new DateOnly(2026, 4, 30), new DateOnly(2026, 4, 30)), settings, today);

        Assert.Throws<ArgumentException>(() => HolidayNoticeValidator.Validate(HolidayAccount.WeeksOneToFive,
            Days(new DateOnly(2026, 4, 29), new DateOnly(2026, 4, 29)), settings, today));
    }

    [Fact]
    public void NoticeZero_AllowsStartingToday()
    {
        var settings = Settings();
        settings.OtherHolidayNoticeMonths = 0;
        var today = new DateOnly(2026, 11, 25);

        HolidayNoticeValidator.Validate(HolidayAccount.WeeksOneToFive,
            Days(today, today), settings, today);
    }

    [Fact]
    public void ApprovalCheck_UsesTheDayTheRequestWasSent()
    {
        var settings = Settings();
        var days = Days(new DateOnly(2026, 7, 6), new DateOnly(2026, 7, 24));
        
        HolidayNoticeValidator.Validate(HolidayAccount.WeeksOneToFive, days, settings, new DateOnly(2026, 4, 1));
    }

    [Fact]
    public void ShortOtherHoliday_GetsAWarningAboutFiveDayBlocks()
    {
        var shortBreak = Evaluate(new DateOnly(2026, 11, 2), new DateOnly(2026, 11, 5));
        var fiveDays = Evaluate(new DateOnly(2026, 11, 2), new DateOnly(2026, 11, 6));
        var mainHoliday = Evaluate(new DateOnly(2026, 7, 6), new DateOnly(2026, 7, 24));

        Assert.Single(shortBreak.Warnings);
        Assert.Empty(fiveDays.Warnings);
        Assert.Empty(mainHoliday.Warnings);
    }
}