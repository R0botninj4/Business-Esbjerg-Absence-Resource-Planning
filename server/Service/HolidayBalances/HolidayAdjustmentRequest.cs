namespace Service;

public class HolidayAdjustmentRequest
{
    public Guid OperationId { get; set; }

    public Guid AccrualDayId { get; set; }

    public DateOnly Date { get; set; }

    public decimal Hours { get; set; }

    public string Reason { get; set; } = "";
}
