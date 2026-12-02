import { useEffect, useState } from "react";
import { getTimeBasis, type TimeBasisPeriod } from "../../api/timeBasis";
import { dateText } from "../../api/schedules";
import { userError } from "../../api/users";
import { formatDate } from "../../utils/format";

type Props = {
    userId: string;
    forAccounting?: boolean; // accounting sees a slightly different text and the week 1–5 note
};

// A period "expires soon" when there are less than 3 months left
const soonDays = 90;

function toDate(text: string) {
    return new Date(text + "T00:00");
}

function accountName(account: number) {
    return account === 1 ? "Week 1–5" : "Week 6";
}

function daysUntil(text: string) {
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round((toDate(text).getTime() - toDate(dateText(new Date())).getTime()) / oneDay);
}

// The warning texts for one period. Returns an empty list when nothing needs attention.
function warningsFor(period: TimeBasisPeriod, forAccounting: boolean) {
    const warnings: string[] = [];
    const hours = Number(period.balance.hours).toFixed(2) + " h";
    const account = accountName(period.balance.account);
    const reasons = period.attentionReasons;

    if (reasons.includes("expired")) {
        warnings.push(hours + " of " + account + " holiday expired on " + formatDate(toDate(period.expiryDate)) +
            ". It is handled by the payroll system" + (forAccounting ? "." : " – you don't need to do anything."));
    } else if (reasons.includes("mustBeTakenBeforeExpiry") && daysUntil(period.expiryDate) <= soonDays) {
        let text = hours + " of " + account + " holiday expires on " + formatDate(toDate(period.expiryDate)) + ". Take it before then.";
        if (period.balance.account === 1) {
            text += " Only the 5th week can be transferred, with a written agreement.";
        }
        warnings.push(text);
    }
    if (reasons.includes("obstacleAtExpiry")) {
        warnings.push("There was a holiday obstacle (e.g. sickness) when " + account + " expired. Accounting handles the remaining " + hours + ".");
    }
    if (reasons.includes("employmentEnded")) {
        const endDate = period.employmentEndDates[0] ?? "";
        warnings.push("Employment ended " + formatDate(toDate(endDate)) + ". The remaining " + hours + " of " + account + " is settled with the final salary.");
    }

    return warnings;
}

function statusText(period: TimeBasisPeriod) {
    if (period.isExpired) return "Expired";
    if (daysUntil(period.balance.usageStart) > 0) return "Not started";
    if (daysUntil(period.expiryDate) <= soonDays) return "Expires soon";
    return "Active";
}

const statusColors: Record<string, string> = {
    "Expired": "bg-slate",
    "Not started": "bg-gold",
    "Expires soon": "bg-orange",
    "Active": "bg-navy",
};

export function HolidayPeriods({ userId, forAccounting = false }: Props) {
    const [periods, setPeriods] = useState<TimeBasisPeriod[] | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        setPeriods(null);
        setError("");
        getTimeBasis(userId, dateText(new Date()))
            .then(setPeriods)
            .catch(error => setError(userError(error)));
    }, [userId]);

    if (error) return <p role="alert" className="text-red-600">{error}</p>;
    if (!periods) return <p role="status">Loading holiday periods...</p>;

    // Only the newest expired period (with hours left) is shown, so old years don't fill the page
    let lastExpired: TimeBasisPeriod | undefined = undefined;
    for (const period of periods) {
        if (period.isExpired && Number(period.balance.hours) > 0) {
            if (!lastExpired || period.expiryDate > lastExpired.expiryDate) {
                lastExpired = period;
            }
        }
    }
    const shown = periods.filter(p => !p.isExpired || p === lastExpired);

    const warnings: string[] = [];
    for (const period of shown) {
        warnings.push(...warningsFor(period, forAccounting));
    }


    return (
        <div>
            {/* The warning banner – only shown when something needs attention */}
            {warnings.length > 0 && (
                <div className="mb-4 bg-orange/10 border-l-4 border-orange rounded p-4">
                    <p className="font-semibold text-orange mb-1">⚠ Needs attention</p>
                    {warnings.map(text => <p key={text}>{text}</p>)}
                    <p className="text-sm text-slate mt-2">Payout is handled by the payroll system – there is nothing to apply for here.</p>
                </div>
            )}

            <h2 className="text-xl mb-2">Holiday periods</h2>
            {shown.length === 0 ? (
                <p className="text-slate">No holiday periods yet.</p>
            ) : (
                <table className="w-full text-left">
                    <thead>
                    <tr className="border-b border-line text-sm text-slate">
                        <th className="py-2">Account</th>
                        <th>Earned</th>
                        <th>Can be used</th>
                        <th>Expires</th>
                        <th className="text-right">Remaining</th>
                        <th className="text-right">Status</th>
                    </tr>
                    </thead>
                    <tbody>
                    {shown.map(period => {
                        const status = statusText(period);
                        const transferred = Number(period.balance.transferInHours) - Number(period.balance.transferOutHours);
                        return (
                            <tr key={period.balance.account + period.balance.usageStart} className="border-b border-line">
                                <td className="py-2 font-semibold">{accountName(period.balance.account)}</td>
                                <td>{formatDate(toDate(period.balance.earningStart))} – {formatDate(toDate(period.balance.earningEnd))}</td>
                                <td>{formatDate(toDate(period.balance.usageStart))} – {formatDate(toDate(period.balance.usageEnd))}</td>
                                <td className={status === "Expires soon" ? "font-semibold text-orange" : ""}>{formatDate(toDate(period.expiryDate))}</td>
                                <td className="text-right">
                                    {Number(period.balance.hours).toFixed(2)} h
                                    {transferred !== 0 && <span className="block text-xs text-slate">incl. {transferred.toFixed(2)} h transferred</span>}
                                </td>
                                <td className="text-right">
                                    <span className={"text-xs font-semibold text-white px-2 py-1 rounded-full " + statusColors[status]}>{status}</span>
                                </td>
                            </tr>
                        );
                    })}
                    </tbody>
                </table>
            )}

            {forAccounting && shown.some(p => p.weekSplitUnavailableReason) && (
                <p className="text-sm text-slate mt-3">Week 1–5 is kept as one balance, so the remaining hours can't be split between week 1–4 and the 5th week.</p>
            )}
        </div>
    );
}