using Infra;
using LinqToDB;
using System.Data;

namespace Service;

public class HolidayTimeBasisService
{
    private readonly MyDatabaseConnection db;
    private readonly HolidayBalanceService balances;
    private readonly HolidayLedgerService ledger;

    public HolidayTimeBasisService(MyDatabaseConnection database,
        HolidayBalanceService balanceService, HolidayLedgerService ledgerService)
    {
        db = database;
        balances = balanceService;
        ledger = ledgerService;
    }

    public HolidayTimeBasisResult Get(Guid userId, DateOnly date)
    {
        if (date == default)
        {
            throw new ArgumentException("Angiv en dato til oversigten.");
        }

        var result = new HolidayTimeBasisResult();
        result.UserId = userId;
        result.Date = date;

        // Periods indeholder også udløbet ferie, som ikke tælles med i aktuel saldo.
        // Opslaget bruger kun bogførte data og ændrer ingen posteringer.
        // Alle læsninger ser samme dataversion, selv hvis regnskab behandler ferie samtidig.
        using var transaction = db.BeginTransaction(IsolationLevel.RepeatableRead);
        var balance = balances.Get(userId, date);
        var credits = ledger.PostedCredits(userId, date);
        var employments = db.Employments.Where(item => item.UserId == userId).ToArray();
        var obstacles = db.HolidayObstacles.Where(item => item.UserId == userId &&
            item.Status != "declined").ToArray();
        var transfers = db.HolidayTransfers.Where(item => item.UserId == userId).ToArray();

        foreach (var period in balance.Periods)
        {
            var item = new HolidayTimeBasisPeriod();
            item.Balance = period;
            item.ExpiryDate = period.UsageEnd;
            item.RemainingDays = Math.Round(period.Days - period.ReservedDays, 2);
            item.IsExpired = date > period.UsageEnd;

            if (period.Account == HolidayAccount.SixthWeek)
            {
                item.HasSeparateWeekBalances = true;
                item.SixthWeekDays = item.RemainingDays;
            }
            else
            {
                item.WeekSplitUnavailableReason =
                    "Historikken fører uge 1–5 samlet og indeholder ikke en særskilt restsaldo for uge 1–4 og uge 5.";
            }

            foreach (var credit in credits)
            {
                if (period.Matches(credit) && !item.RuleIds.Contains(credit.HolidayRuleId))
                {
                    item.RuleIds.Add(credit.HolidayRuleId);
                }
            }

            foreach (var transfer in transfers)
            {
                if (transfer.Account != period.Account || transfer.EarningStart != period.EarningStart ||
                    transfer.EarningEnd != period.EarningEnd)
                {
                    continue;
                }
                bool isSource = transfer.SourceUsageStart == period.UsageStart &&
                    transfer.SourceUsageEnd == period.UsageEnd;
                bool isTarget = transfer.TargetUsageStart == period.UsageStart &&
                    transfer.TargetUsageEnd == period.UsageEnd;
                if (isSource || isTarget)
                {
                    item.Transfers.Add(transfer);
                }
            }

            // Behold også nul- og gældsposter i grundlaget, men markér kun ubrugt ferie.
            if (period.Hours > 0)
            {
                if (item.IsExpired)
                {
                    item.AttentionReasons.Add("expired");
                }
                else if (date >= period.UsageStart)
                {
                    item.AttentionReasons.Add("mustBeTakenBeforeExpiry");
                }

                foreach (var employment in employments)
                {
                    if (employment.EndDate.HasValue && employment.EndDate <= date &&
                        employment.EndDate >= period.EarningStart && employment.StartDate <= period.EarningEnd)
                    {
                        item.EmploymentEndDates.Add(employment.EndDate.Value);
                    }
                }
                if (item.EmploymentEndDates.Count > 0)
                {
                    item.AttentionReasons.Add("employmentEnded");
                }

                foreach (var obstacle in obstacles)
                {
                    if (obstacle.StartDate <= period.UsageEnd && obstacle.EndDate >= period.UsageEnd &&
                        obstacle.StartDate <= date)
                    {
                        item.ObstacleIds.Add(obstacle.Id);
                    }
                }
                if (item.ObstacleIds.Count > 0)
                {
                    item.AttentionReasons.Add("obstacleAtExpiry");
                }
            }

            item.RequiresAttention = item.AttentionReasons.Count > 0;
            result.Periods.Add(item);
        }

        transaction.Commit();
        return result;
    }
}
