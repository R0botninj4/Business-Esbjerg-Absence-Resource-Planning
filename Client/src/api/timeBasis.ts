import { api } from "./client";

// One holiday period from GET /api/users/{userId}/holiday-balances/time-basis (#95)
export type TimeBasisPeriod = {
    balance: {
        account: number; // 1 = week 1–5, 2 = week 6
        earningStart: string;
        earningEnd: string;
        usageStart: string;
        usageEnd: string;
        hours: number; // remaining hours
        transferInHours: number;
        transferOutHours: number;
    };
    expiryDate: string;
    remainingDays: number;
    isExpired: boolean;
    requiresAttention: boolean;
    attentionReasons: string[];
    employmentEndDates: string[];
    weekSplitUnavailableReason: string | null;
};

export async function getTimeBasis(userId: string, date: string) {
    const result = await api.request<{ periods: TimeBasisPeriod[] }>({
        path: `/api/users/${userId}/holiday-balances/time-basis`,
        method: "GET",
        query: { date: date },
        format: "json",
    });
    return result.periods;
}