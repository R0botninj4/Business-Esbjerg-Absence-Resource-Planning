import { api } from "./client";
import { ContentType, type HolidayBalanceAdjustment } from "./Api";

// Hours left on the two accounts (week 1–5 and week 6)
export type Balance = {
    weeksOneToFiveHours: number;
    sixthWeekHours: number;
};

// A change in working hours that changed the value of the saved hours
export type Conversion = {
    id: string;
    date: string;
    account: number;
    beforeHours: number;
    afterHours: number;
    hours: number;
};

// One usage period in the forecast
export type ForecastPeriod = {
    account: number;
    usageStart: string;
    usageEnd: string;
    postedHours: number;
    expectedHours: number;
    adjustmentHours: number;
    transferInHours: number;
    transferOutHours: number;
    usedHours: number;
    reservedHours: number;
    hours: number;
    conversionHours: number;
    debtHours: number;
};

// The balance on a future date
export type Forecast = {
    date: string;
    weeksOneToFiveHours: number;
    sixthWeekHours: number;
    weeksOneToFiveDebtHours: number;
    sixthWeekDebtHours: number;
    periods: ForecastPeriod[];
};

export type NewOpeningBalance = {
    operationId: string;
    account: number;
    hours: number;
    earningStart: string;
    earningEnd: string;
    usageStart: string;
    usageEnd: string;
    reason: string;
};

// The server brings the posted balance up to date before returning it, so this is a POST
export function getPostedBalance(userId: string) {
    return api.request<Balance>({
        path: `/api/users/${userId}/holiday-balances/reconcile`, method: "POST", format: "json",
    });
}

export function getConversions(userId: string) {
    return api.request<Conversion[]>({
        path: `/api/users/${userId}/holiday-balances/conversions`, method: "GET", format: "json",
    });
}

// date: "2026-12-02"
export function getForecast(userId: string, date: string) {
    return api.request<Forecast>({
        path: `/api/users/${userId}/holiday-balances/forecast`, method: "GET", query: { date }, format: "json",
    });
}

// Opening balances are the adjustments that are not linked to an earned day
export async function getOpeningBalances(userId: string) {
    const items = await api.request<HolidayBalanceAdjustment[]>({
        path: `/api/users/${userId}/holiday-balances/adjustments`, method: "GET", format: "json",
    });
    return items.filter(item => !item.accrualDayId);
}

export function createOpeningBalance(userId: string, input: NewOpeningBalance) {
    return api.request<HolidayBalanceAdjustment>({
        path: `/api/users/${userId}/holiday-balances/opening-balances`,
        method: "POST", type: ContentType.Json, format: "json", body: input,
    });
}
