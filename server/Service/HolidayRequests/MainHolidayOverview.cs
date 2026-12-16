namespace Service;

public class MainHolidayOverview
{
    public int Year { get; set; }
    public int MissingHistoryCount { get; set; }
    public List<MainHolidayBooking> Approved { get; set; } = new();
    public List<MainHolidayBooking> Pending { get; set; } = new();
}

public class MainHolidayBooking
{
    public Guid RequestId { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public DateOnly WindowStart { get; set; }
    public DateOnly WindowEnd { get; set; }
    public int RequiredDays { get; set; }
    public bool CancellationPending { get; set; }
}
