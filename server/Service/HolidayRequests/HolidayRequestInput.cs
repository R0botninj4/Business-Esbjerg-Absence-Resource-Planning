using Infra;

namespace Service;

public class HolidayRequestInput
{
    public HolidayAccount Account { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
}

public class HolidayRequestPreview
{
    public decimal Hours { get; set; }
    public List<HolidayRequestDay> Days { get; set; } = new List<HolidayRequestDay>();
    public bool IsMainHoliday { get; set; }
    public int NoticeMonths { get; set; }
    public DateOnly EarliestStartDate { get; set; }
    public List<string> Warnings { get; set; } = new List<string>();
}

public class HolidayRequestConflictException : Exception
{
    public HolidayRequestConflictException(string message) : base(message)
    {
    }
}