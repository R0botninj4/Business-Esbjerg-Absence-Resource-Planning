namespace Service;

public class HolidayWeekSplitRequest
{
    public decimal FirstFourWeeksHours { get; set; }
    public decimal FifthWeekHours { get; set; }
    // Ved startsaldo: allerede optjente uge 1–4-dage, også dem der var brugt.
    public decimal? PriorFirstFourWeeksEarnedDays { get; set; }
    public string Reference { get; set; } = "";
}
