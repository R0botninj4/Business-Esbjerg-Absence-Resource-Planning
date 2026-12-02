using Infra;

namespace Service;

public class HolidayNoticeResult
{
    public bool IsMainHoliday { get; set; }
    
    public int NoticeMonths { get; set; }
    
    public DateOnly EarliestStartDate { get; set; }
    
    public List<string> Warnings { get; set; } = new List<string>();
}

public static class HolidayNoticeValidator
{
    public const int PreferredBlockDays = 5;

    public static HolidayNoticeResult Evaluate(HolidayAccount account, List<HolidayRequestDay> days,
        HolidayRulePeriodSettings settings, DateOnly today)
    {
        var result = new HolidayNoticeResult();
        result.EarliestStartDate = today;
        if (account == HolidayAccount.SixthWeek)
        {
            return result;
        }

        int mainHolidayDaysInWindow = CountWorkingDaysInBestWindow(days, settings);
        result.IsMainHoliday = settings.MainHolidayDays > 0 && mainHolidayDaysInWindow >= settings.MainHolidayDays;
        result.NoticeMonths = settings.OtherHolidayNoticeMonths;
        if (result.IsMainHoliday)
        {
            result.NoticeMonths = settings.MainHolidayNoticeMonths;
        }
        result.EarliestStartDate = today.AddMonths(result.NoticeMonths);

        if (!result.IsMainHoliday && days.Count(IsWorkingDay) < PreferredBlockDays)
        {
            result.Warnings.Add("Anden ferie bør helst holdes i blokke på mindst " + PreferredBlockDays + " dage.");
        }
        return result;
    }
    
    public static HolidayNoticeResult Validate(HolidayAccount account, List<HolidayRequestDay> days,
        HolidayRulePeriodSettings settings, DateOnly today)
    {
        var result = Evaluate(account, days, settings, today);
        var startDate = days.Min(day => day.Date);
        if (startDate < result.EarliestStartDate)
        {
            string kind = result.IsMainHoliday ? "Hovedferie" : "Ferie";
            string months = result.NoticeMonths + " måneder";
            if (result.NoticeMonths == 1)
            {
                months = "1 måned";
            }
            throw new ArgumentException(kind + " skal søges mindst " + months + " før startdatoen. Tidligste startdato er " +
                result.EarliestStartDate.ToString("dd-MM-yyyy") + ".");
        }
        return result;
    }

    private static bool IsWorkingDay(HolidayRequestDay day)
    {
        if (day.Date.DayOfWeek == DayOfWeek.Saturday || day.Date.DayOfWeek == DayOfWeek.Sunday)
        {
            return false;
        }
        return !(day.Hours == 0 && day.CalendarDayId != null);
    }
    
    private static int CountWorkingDaysInBestWindow(List<HolidayRequestDay> days, HolidayRulePeriodSettings settings)
    {
        int best = 0;
        int firstYear = days.Min(day => day.Date.Year) - 1;
        int lastYear = days.Max(day => day.Date.Year);
        for (int year = firstYear; year <= lastYear; year++)
        {
            var windowStart = new DateOnly(year, settings.MainHolidayStartMonth, settings.MainHolidayStartDay);
            var windowEnd = new DateOnly(year, settings.MainHolidayEndMonth, settings.MainHolidayEndDay);
            if (windowEnd < windowStart)
            {
                windowEnd = windowEnd.AddYears(1);
            }
            int count = days.Count(day => IsWorkingDay(day) && day.Date >= windowStart && day.Date <= windowEnd);
            if (count > best)
            {
                best = count;
            }
        }
        return best;
    }
}