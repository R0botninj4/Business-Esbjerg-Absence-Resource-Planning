import { useEffect, useState } from "react";
import { getTimeBasis, type TimeBasisPeriod } from "../../api/timeBasis";
import { dateText, parseDate } from "../../utils/dates";
import { userError } from "../../api/errors";
import { accountName, formatDateText, formatHours } from "../../utils/format";

type Props = {
    userId: string;
    forAccounting?: boolean;
};

const soonDays = 90;

function daysUntil(text: string) {
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round((parseDate(text).getTime() - parseDate(dateText(new Date())).getTime()) / oneDay);
}

function warningsFor(period: TimeBasisPeriod, forAccounting: boolean) {
    const warnings: string[] = [];
    const hours = formatHours(period.balance.hours);
    const account = accountName(period.balance.account);
    const reasons = period.attentionReasons;

    if (reasons.includes("expired")) {
        warnings.push(hours + " of " + account + " holiday expired on " + formatDateText(period.expiryDate) +
            ". It is handled by the payroll system" + (forAccounting ? "." : " – you don't need to do anything."));
    } else if (reasons.includes("mustBeTakenBeforeExpiry") && daysUntil(period.expiryDate) <= soonDays) {
        let text = hours + " of " + account + " holiday expires on " + formatDateText(period.expiryDate) + ". Take it before then.";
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
        warnings.push("Employment ended " + formatDateText(endDate) + ". The remaining " + hours + " of " + account + " is settled with the final salary.");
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

    if (error) return <p role="alert" className="text-red">{error}</p>;
    if (!periods) return <p role="status">Loading holiday periods...</p>;

    const shown = periods.filter(period => !period.isExpired || Number(period.balance.hours) > 0);

    const warnings: string[] = [];
    for (const period of shown) {
        warnings.push(...warningsFor(period, forAccounting));
    }


    return (
        <div>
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
                                <td>{formatDateText(period.balance.earningStart)} – {formatDateText(period.balance.earningEnd)}</td>
                                <td>{formatDateText(period.balance.usageStart)} – {formatDateText(period.balance.usageEnd)}</td>
                                <td className={status === "Expires soon" ? "font-semibold text-orange" : ""}>{formatDateText(period.expiryDate)}</td>
                                <td className="text-right">
                                    {formatHours(period.balance.hours)}
                                    <span className="block text-xs text-slate">{Number(period.remainingDays).toFixed(2)} days</span>
                                    {period.balance.account === 1 && period.hasSeparateWeekBalances && (
                                        <div className="text-xs text-slate">
                                            <p>Week 1–4: {formatHours(period.firstFourWeeksHours ?? 0)} ({Number(period.firstFourWeeksDays ?? 0).toFixed(2)} days)</p>
                                            <p>Week 5: {formatHours(period.fifthWeekHours ?? 0)} ({Number(period.fifthWeekDays ?? 0).toFixed(2)} days)</p>
                                        </div>
                                    )}
                                    {period.weekSplitUnavailableReason && <span className="block text-xs text-orange">Historical week split is incomplete. Accounting must check the opening balance.</span>}
                                    {transferred !== 0 && <span className="block text-xs text-slate">incl. {formatHours(transferred)} transferred</span>}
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
                <p className="text-sm text-slate mt-3">Some historical adjustments have no documented week split. Register the missing allocation before using it for settlement or transfer.</p>
            )}
        </div>
    );
}