namespace Service;

public class HolidayEmployerChangeInput
{
    public Guid OperationId { get; set; }
    public string Action { get; set; } = "";
    public bool ExceptionalCircumstancesConfirmed { get; set; }
    public string Reason { get; set; } = "";
    public DateOnly? NewStartDate { get; set; }
    public DateOnly? NewEndDate { get; set; }
}
