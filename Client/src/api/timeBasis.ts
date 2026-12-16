import { api } from "./client";

export type TimeBasisPeriod = {
    balance: {
        account: number;
        earningStart: string;
        earningEnd: string;
        usageStart: string;
        usageEnd: string;
        hours: number;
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