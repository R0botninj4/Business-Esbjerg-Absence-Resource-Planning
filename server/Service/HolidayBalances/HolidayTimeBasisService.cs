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
        var adjustments = db.HolidayBalanceAdjustments.Where(item =>
            item.UserId == userId && item.Date <= date).ToArray();
        var usage = db.HolidayUsage.Where(item => item.UserId == userId && item.CancelledAt == null).ToArray();
        var rules = db.HolidayRules.ToDictionary(rule => rule.Id);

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

            if (period.Account == HolidayAccount.WeeksOneToFive)
            {
                SplitWeeks(item, credits, adjustments, usage, rules);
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

    private void SplitWeeks(HolidayTimeBasisPeriod item, HolidayAccrualDay[] credits,
        HolidayBalanceAdjustment[] adjustments, HolidayUsage[] usage, Dictionary<Guid, HolidayRule> rules)
    {
        var period = item.Balance;
        decimal firstFourDays = 0;
        decimal firstFourEarned = 0;
        foreach (var adjustment in adjustments)
        {
            if (adjustment.Account != period.Account || adjustment.EarningStart != period.EarningStart ||
                adjustment.EarningEnd != period.EarningEnd || adjustment.UsageStart != period.UsageStart ||
                adjustment.UsageEnd != period.UsageEnd)
            {
                continue;
            }
            if (adjustment.FirstFourWeeksHours == null || adjustment.FifthWeekHours == null ||
                (adjustment.AccrualDayId == null && adjustment.PriorFirstFourWeeksEarnedDays == null))
            {
                item.MissingWeekSplitAdjustmentIds.Add(adjustment.Id);
                continue;
            }
            firstFourDays += HolidayLedgerService.ToDays(adjustment.FirstFourWeeksHours.Value, adjustment.DayLength);
            if (adjustment.AccrualDayId == null)
            {
                // Startsaldoen indeholder kun RESTEN. Grænsen skal også tælle allerede brugte dage.
                firstFourEarned += adjustment.PriorFirstFourWeeksEarnedDays!.Value;
            }
        }
        if (item.MissingWeekSplitAdjustmentIds.Count > 0)
        {
            item.WeekSplitUnavailableReason = "Det gamle regnskabs fordeling mangler på de angivne posteringer. Systemejeren skal supplere dem.";
            return;
        }

        // Optjeningen fylder først de beskyttede uger. Brug hver optjeningsposts gemte regel.
        foreach (var credit in credits.OrderBy(credit => credit.Date))
        {
            if (!period.Matches(credit))
            {
                continue;
            }
            var rule = rules[credit.HolidayRuleId];
            decimal days = HolidayLedgerService.ToDays(credit.Hours, ledger.DayLength(credit.WorkScheduleId));
            decimal protectedDays = Math.Min(days, Math.Max(0, rule.NonTransferableHolidayDays - firstFourEarned));
            firstFourDays += protectedDays;
            firstFourEarned += protectedDays;
        }

        // Godkendt ferie bruger uge 1–4 først, også når den ligger efter opslagsdatoen.
        // Annulleret ferie indgår ikke. Overført ferie til en ny periode er altid uge 5.
        foreach (var used in usage)
        {
            if (used.Account == period.Account && used.EarningStart == period.EarningStart &&
                used.EarningEnd == period.EarningEnd && used.UsageStart == period.UsageStart &&
                used.UsageEnd == period.UsageEnd)
            {
                firstFourDays -= used.Days;
            }
        }
        decimal remainingDays = period.Days - period.ReservedDays;
        firstFourDays = Math.Min(Math.Max(0, firstFourDays), Math.Max(0, remainingDays));
        if (remainingDays < 0)
        {
            firstFourDays = remainingDays;
        }
        item.HasSeparateWeekBalances = true;
        item.WeekSplitMethod = "protectedWeeksFirst";
        item.FirstFourWeeksDays = Math.Round(firstFourDays, 2);
        item.FifthWeekDays = item.RemainingDays - item.FirstFourWeeksDays;
        item.FirstFourWeeksHours = Math.Round(firstFourDays * period.DayLength, 2);
        item.FifthWeekHours = period.Hours - item.FirstFourWeeksHours;
    }
}
