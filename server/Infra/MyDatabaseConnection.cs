using LinqToDB;
using LinqToDB.Data;
using LinqToDB.Mapping;

namespace Infra;

public class MyDatabaseConnection : DataConnection
{
    public MyDatabaseConnection(DataOptions<MyDatabaseConnection> options)
        : base(options.Options)
    {
        var mapping = new MappingSchema();
        mapping.SetConverter<TimeSpan, TimeOnly>(value => TimeOnly.FromTimeSpan(value));
        AddMappingSchema(mapping);
    }

    public ITable<User> Users => this.GetTable<User>();
    public ITable<HolidayRequest> HolidayRequests => this.GetTable<HolidayRequest>();
    public ITable<HolidayRequestDay> HolidayRequestDays => this.GetTable<HolidayRequestDay>();
    public ITable<HolidayUsage> HolidayUsage => this.GetTable<HolidayUsage>();
    public ITable<HolidayTransfer> HolidayTransfers => this.GetTable<HolidayTransfer>();
    public ITable<HolidayObstacle> HolidayObstacles => this.GetTable<HolidayObstacle>();
    public ITable<HolidayObstacleDay> HolidayObstacleDays => this.GetTable<HolidayObstacleDay>();
    public ITable<HolidayBalanceConversion> HolidayBalanceConversions => this.GetTable<HolidayBalanceConversion>();
    public ITable<Employment> Employments => this.GetTable<Employment>();
    public ITable<WorkSchedule> WorkSchedules => this.GetTable<WorkSchedule>();
    public ITable<WorkScheduleDay> WorkScheduleDays => this.GetTable<WorkScheduleDay>();
    public ITable<CalendarDay> CalendarDays => this.GetTable<CalendarDay>();
    public ITable<HolidayRule> HolidayRules => this.GetTable<HolidayRule>();
    public ITable<HolidayAccrualMonth> HolidayAccrualMonths => this.GetTable<HolidayAccrualMonth>();
    public ITable<HolidayAccrualDay> HolidayAccrualDays => this.GetTable<HolidayAccrualDay>();
    public ITable<HolidayBalanceAdjustment> HolidayBalanceAdjustments => this.GetTable<HolidayBalanceAdjustment>();
    public ITable<HolidayRulePeriodSettings> HolidayRulePeriods => this.GetTable<HolidayRulePeriodSettings>();

    // Bruges inde i en transaktion, så to ændringer ikke bogføres samtidig for samme bruger.
    public void LockUser(Guid userId)
    {
        this.Query<Guid>("SELECT id FROM users WHERE id=@id FOR UPDATE",
            new DataParameter("id", userId)).ToArray();
    }
}
