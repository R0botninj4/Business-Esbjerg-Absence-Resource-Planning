namespace Service;

public class HolidayEmployerChangeInput
{
    // Behold samme ID ved gentagelse af det samme kald.
    public Guid OperationId { get; set; }
    public string Action { get; set; } = ""; // move eller cancel
    public bool ExceptionalCircumstancesConfirmed { get; set; }
    public string Reason { get; set; } = "";
    public DateOnly? NewStartDate { get; set; }
    public DateOnly? NewEndDate { get; set; }
}
