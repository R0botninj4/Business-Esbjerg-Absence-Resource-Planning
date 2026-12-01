using Infra;
using LinqToDB;
using LinqToDB.Data;

namespace Service;

public class HolidayEmployerChangeService
{
    private readonly MyDatabaseConnection db;
    private readonly HolidayRequestService requests;
    private readonly HolidayDebtService debt;
    private readonly HolidayConversionService conversions;

    public HolidayEmployerChangeService(MyDatabaseConnection database, HolidayRequestService requestService,
        HolidayDebtService debtService, HolidayConversionService conversionService)
    {
        db = database;
        requests = requestService;
        debt = debtService;
        conversions = conversionService;
    }

    public HolidayRequest? Change(Guid requestId, Guid changedBy, HolidayEmployerChangeInput input)
    {
        CheckInput(input);
        string reason = input.Reason.Trim();
        using var transaction = db.BeginTransaction();
        HolidayLedgerService.LockRules(db);
        var original = db.HolidayRequests.SingleOrDefault(item => item.Id == requestId);
        if (original == null) return null;

        // Samme låserækkefølge som almindelig godkendelse og bogføring.
        db.Query<Guid>("SELECT id FROM users WHERE id=@id FOR UPDATE",
            new DataParameter("id", original.UserId)).ToArray();
        db.Query<Guid>("SELECT id FROM holiday_requests WHERE id=@id FOR UPDATE",
            new DataParameter("id", requestId)).ToArray();
        original = db.HolidayRequests.Single(item => item.Id == requestId);

        var existing = db.HolidayRequests.SingleOrDefault(item => item.EmployerChangeOperationId == input.OperationId);
        if (existing != null)
        {
            CheckRepeatedChange(existing, requestId, changedBy, input, reason);
            transaction.Commit();
            return existing;
        }
        CheckHoliday(original);
        var now = DateTime.UtcNow;
        now = now.AddTicks(-(now.Ticks % 10));

        var dayIds = db.HolidayRequestDays.Where(day => day.RequestId == requestId && day.Basis == "approval")
            .Select(day => day.Id).ToArray();
        int released = db.HolidayUsage.Where(item => dayIds.Contains(item.RequestDayId) && item.CancelledAt == null)
            .Set(item => item.CancelledAt, (DateTime?)now).Update();
        if (released == 0)
        {
            throw new HolidayRequestConflictException("Ferien har ingen aktiv reservation at frigive.");
        }

        if (input.Action == "move")
        {
            var replacement = CreateReplacement(original, changedBy, input, reason, now);
            original.ReplacementRequestId = replacement.Id;
        }
        // Den gamle booking og dens oprindelige timer/dage beholdes som historik.
        original.Status = "cancelled";
        original.EmployerChangeOperationId = input.OperationId;
        original.EmployerChangeAction = input.Action;
        original.EmployerChangeReason = reason;
        original.EmployerChangedAt = now;
        original.EmployerChangedBy = changedBy;
        original.ExceptionalCircumstancesConfirmed = true;
        db.Update(original);
        conversions.Record(original.UserId);
        transaction.Commit();
        return original;
    }

    private HolidayRequest CreateReplacement(HolidayRequest original, Guid changedBy,
        HolidayEmployerChangeInput input, string reason, DateTime now)
    {
        if (!db.Users.Any(user => user.Id == original.UserId && user.IsActive && user.Role == "Employee"))
        {
            throw new HolidayRequestConflictException("Medarbejderkontoen er ikke aktiv.");
        }
        if (input.NewStartDate == original.StartDate && input.NewEndDate == original.EndDate)
        {
            throw new ArgumentException("Vælg en anden ferieperiode ved flytning.");
        }
        if (input.NewStartDate <= DateOnly.FromDateTime(DateTime.Today))
        {
            throw new ArgumentException("Den nye ferieperiode skal starte efter i dag.");
        }
        var dates = new HolidayRequestInput();
        dates.Account = HolidayAccount.SixthWeek;
        dates.StartDate = input.NewStartDate!.Value;
        dates.EndDate = input.NewEndDate!.Value;
        var preview = requests.Calculate(original.UserId, dates, original.Id);

        var replacement = new HolidayRequest();
        replacement.Id = Guid.NewGuid();
        replacement.UserId = original.UserId;
        replacement.Account = HolidayAccount.SixthWeek;
        replacement.StartDate = dates.StartDate;
        replacement.EndDate = dates.EndDate;
        replacement.Hours = preview.Hours;
        replacement.Status = "approved";
        replacement.CreatedAt = now;
        replacement.DecidedAt = now;
        replacement.DecidedBy = changedBy;
        replacement.DecisionComment = reason;
        db.Insert(replacement);
        foreach (var day in preview.Days)
        {
            day.Id = Guid.NewGuid();
            day.RequestId = replacement.Id;
            day.Basis = "approval";
            db.Insert(day);
        }
        // Genbrug kontrollen af konto, perioder, saldo og gæld. En fejl ruller også frigivelsen tilbage.
        var usage = debt.Allocate(original.UserId, HolidayAccount.SixthWeek, preview.Days);
        foreach (var item in usage) db.Insert(item);
        return replacement;
    }

    private void CheckHoliday(HolidayRequest original)
    {
        if (original.Account != HolidayAccount.SixthWeek || original.Status != "approved")
            throw new HolidayRequestConflictException("Arbejdsgiverændring gælder kun godkendt 6. ferieuge.");
        if (original.StartDate <= DateOnly.FromDateTime(DateTime.Today))
            throw new HolidayRequestConflictException("Ferien er allerede startet og må ikke afbrydes.");
        if (original.CancellationStatus == "pending")
            throw new HolidayRequestConflictException("Behandl medarbejderens annulleringsanmodning først.");
        if (db.HolidayObstacles.Any(item => item.RequestId == original.Id && item.Status != "declined"))
            throw new HolidayRequestConflictException("Ferien har en sygdomsanmeldelse eller feriehindring, som skal afklares først.");
    }

    private static void CheckInput(HolidayEmployerChangeInput input)
    {
        if (input.OperationId == Guid.Empty) throw new ArgumentException("Angiv operations-ID.");
        if (input.Action != "move" && input.Action != "cancel") throw new ArgumentException("Vælg move eller cancel.");
        if (!input.ExceptionalCircumstancesConfirmed)
            throw new ArgumentException("Bekræft, at der er tale om en ekstraordinær, force-majeure-lignende situation.");
        if (string.IsNullOrWhiteSpace(input.Reason) || input.Reason.Length > 500)
            throw new ArgumentException("Angiv en begrundelse på højst 500 tegn.");
        if (input.Action == "cancel" && (input.NewStartDate != null || input.NewEndDate != null))
            throw new ArgumentException("Aflysning må ikke indeholde nye feriedatoer.");
        if (input.Action == "move" && (input.NewStartDate == null || input.NewEndDate == null ||
            input.NewStartDate == default(DateOnly) || input.NewEndDate < input.NewStartDate))
            throw new ArgumentException("Flytning kræver en gyldig ny start- og slutdato.");
    }

    private void CheckRepeatedChange(HolidayRequest existing, Guid requestId, Guid changedBy,
        HolidayEmployerChangeInput input, string reason)
    {
        if (existing.Id != requestId || existing.EmployerChangedBy != changedBy ||
            existing.EmployerChangeAction != input.Action || existing.EmployerChangeReason != reason)
            throw new HolidayRequestConflictException("Operations-ID'et er allerede brugt til en anden ændring.");
        if (existing.ReplacementRequestId != null)
        {
            var replacement = db.HolidayRequests.Single(item => item.Id == existing.ReplacementRequestId);
            if (replacement.StartDate != input.NewStartDate || replacement.EndDate != input.NewEndDate)
                throw new HolidayRequestConflictException("Operations-ID'et er allerede brugt til andre feriedatoer.");
        }
    }
}
