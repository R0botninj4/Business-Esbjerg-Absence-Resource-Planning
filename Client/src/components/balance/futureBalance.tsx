import { useState } from "react";
import { api } from "../../api/client";
import { userError } from "../../api/users";
import { dateText } from "../../utils/dates";
import { accountName, formatDateText, formatHours } from "../../utils/format";

type Period = {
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

type Balance = {
    date: string;
    weeksOneToFiveHours: number;
    sixthWeekHours: number;
    weeksOneToFiveDebtHours: number;
    sixthWeekDebtHours: number;
    periods: Period[];
};

export function FutureBalance({ userId }: { userId: string }) {
    const today = dateText(new Date());
    const [date, setDate] = useState(today);
    const [balance, setBalance] = useState<Balance | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function calculate() {
        setLoading(true);
        setBalance(null);
        setError("");
        try {
            const saved = await api.request<Balance>({
                path: `/api/users/${userId}/holiday-balances/forecast`,
                method: "GET",
                query: { date },
                format: "json",
            });
            setBalance(saved);
        } catch (error) {
            setError(userError(error));
        } finally {
            setLoading(false);
        }
    }

    function periodStatus(period: Period, date: string) {
        if (date < period.usageStart) {
            return "Not available yet";
        }
        if (date > period.usageEnd) {
            return "Usage period ended";
        }
        return "Available in this period";
    }

    return <div>
        <h2 className="text-xl mb-3">Holiday balance on a future date</h2>
        <form onSubmit={event => { event.preventDefault(); void calculate(); }} className="flex items-end gap-3">
            <label>
                Date
                <input type="date" required min={today} value={date} disabled={loading}
                    onChange={event => { setDate(event.target.value); setBalance(null); setError(""); }}
                    className="block mt-1 border border-line rounded p-2" />
            </label>
            <button disabled={loading} className="bg-navy text-white rounded px-4 py-2 disabled:opacity-40">
                {loading ? "Calculating..." : "Calculate balance"}
            </button>
        </form>
        <p className="text-sm text-slate mt-3">Includes expected earnings under saved rules and schedules. All approved holiday is deducted, including reservations after the selected date. Pending requests are not deducted. This calculation saves no postings and does not approve holiday or grant holiday debt.</p>
        <p className="text-sm text-slate mt-2">A change in working hours converts the remaining hours while keeping the same day value. Actual debt excludes future reservations; approval checks the saved debt limit and repayment deadline.</p>
        {error && <p role="alert" className="text-red-600 mt-3">{error}</p>}
        {balance && <div className="mt-4" role="status">
            <p>Week 1–5 on {formatDateText(balance.date)}: <strong>{formatHours(balance.weeksOneToFiveHours)}</strong></p>
            <p>Week 6 on {formatDateText(balance.date)}: <strong>{formatHours(balance.sixthWeekHours)}</strong></p>
            <p>Holiday debt on this date: Week 1–5: <strong>{formatHours(balance.weeksOneToFiveDebtHours)}</strong> · Week 6: <strong>{formatHours(balance.sixthWeekDebtHours)}</strong></p>
            <div className="mt-4 space-y-3">
                {balance.periods.map((period, index) => <div key={index} className="border border-line rounded p-3">
                    <p className="font-semibold">{accountName(period.account)}: {periodStatus(period, balance.date)}</p>
                    <p>Usage: {formatDateText(period.usageStart)} – {formatDateText(period.usageEnd)}</p>
                    <p>Posted: {formatHours(period.postedHours)} · Expected: {formatHours(period.expectedHours)} · Adjustments: {formatHours(period.adjustmentHours)}</p>
                    <p>Used: {formatHours(period.usedHours)} · Reserved: {formatHours(period.reservedHours)} · Remaining: {formatHours(period.hours)}</p>
                    <p>Transferred in: {formatHours(period.transferInHours)} · Transferred out: {formatHours(period.transferOutHours)}</p>
                    <p>Working-time valuation: {formatHours(period.conversionHours)}</p>
                </div>)}
            </div>
        </div>}
    </div>;
}
