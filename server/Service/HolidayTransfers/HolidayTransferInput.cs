namespace Service;

public class HolidayTransferInput
{
    public Guid OperationId { get; set; }
    // En bogført optjeningspost bestemmer medarbejder, konto og kildeperiode.
    public Guid AccrualDayId { get; set; }
    public decimal Hours { get; set; }
}

public class HolidayTransferDecisionInput
{
    public bool Approve { get; set; }
    public string AgreementReference { get; set; } = "";
    public string Comment { get; set; } = "";
}

public class HolidayTransferOptions
{
    public bool AllowTransfer { get; set; }
    public decimal MaximumTransferDays { get; set; }
    public List<HolidayTransferSource> Sources { get; set; } = new();
}

public class HolidayTransferSource
{
    public Guid AccrualDayId { get; set; }
    public Infra.HolidayAccount Account { get; set; }
    public DateOnly EarningStart { get; set; }
    public DateOnly EarningEnd { get; set; }
    public DateOnly UsageEnd { get; set; }
    public decimal RemainingHours { get; set; }
}
