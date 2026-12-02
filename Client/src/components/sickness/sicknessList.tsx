import type { SicknessReport } from "../../types/sicknessReport";
import { formatDate, formatHours, displayName } from "../../utils/format";
import { obstacleName, totalHours } from "../../utils/sickness";

const statusText = {
    pending: "Pending",
    approved: "Approved",
    declined: "Declined",
};

const badgeColors = {
    pending: "bg-gold",
    approved: "bg-navy",
    declined: "bg-orange",
};

// A short list of sickness reports, newest first
export function SicknessList({ reports }: { reports: SicknessReport[] }) {
    const sorted = [...reports].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    if (sorted.length === 0) {
        return <p className="text-slate">No sickness or holiday obstacles reported.</p>;
    }

    return (
        <div>
            {sorted.map(report => {
                const waitingDates: string[] = [];
                for (const day of report.sickDays) {
                    const date = formatDate(day.date);
                    if (day.isWaitingDay && !waitingDates.includes(date)) waitingDates.push(date);
                }
                return (
                <div key={report.id} className="py-2 border-b border-line last:border-0">
                    <div className="flex justify-between items-center">
                        <span>{formatDate(report.start)} – {formatDate(report.end)}</span>
                        <span className={"text-xs font-semibold text-white px-2 py-1 rounded-full " + badgeColors[report.status]}>
                            {statusText[report.status]}
                        </span>
                    </div>
                    <p className="text-sm text-slate">
                        {displayName(report.employeeName)} · {obstacleName(report.kind)} · {formatHours(totalHours(report.sickDays))} affected
                        {report.status === "approved" && " · " + formatHours(report.refundedHours) + " given back"}
                    </p>
                    <p className="text-sm">Documentation: {report.documentationReference || "Not provided"}</p>
                    {report.status === "approved" && waitingDates.length > 0 && <p className="text-sm">Waiting dates: {waitingDates.join(", ")}</p>}
                    {report.comment && <p className="text-sm"><strong>Comment:</strong> {report.comment}</p>}
                </div>
                );
            })}
        </div>
    );
}
