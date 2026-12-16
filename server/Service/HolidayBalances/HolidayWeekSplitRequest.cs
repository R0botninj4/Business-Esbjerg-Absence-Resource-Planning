namespace Service;

public class HolidayWeekSplitRequest
{
    public decimal FirstFourWeeksHours { get; set; }
    public decimal FifthWeekHours { get; set; }
    public decimal? PriorFirstFourWeeksEarnedDays { get; set; }
    public string Reference { get; set; } = "";
}
