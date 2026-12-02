import { useState } from "react";
import type { SicknessReport } from "../../types/sicknessReport";
import { formatDate, formatHours, displayName } from "../../utils/format";
import { obstacleName, totalHours } from "../../utils/sickness";
import { userError } from "../../api/errors";
import { PostedBalance } from "../balance/postedBalance";

type Props = {
    report: SicknessReport;
    onDecide: (id: string, approve: boolean, comment: string) => Promise<void>;
};

export function SicknessReview({ report, onDecide }: Props) {
    const [comment, setComment] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function decide(approve: boolean) {
        if (saving) return;
        setError("");
        if (!comment.trim()) {
            setError("Write a reason for the decision.");
            return;
        }
        setSaving(true);
        try {
            await onDecide(report.id, approve, comment);
        } catch (error) {
            setError(userError(error));
        } finally {
            setSaving(false);
        }
    }

    return <div className="bg-white border border-line rounded p-6 border-b-4 border-b-orange">
        <p className="text-slate">{obstacleName(report.kind)}</p>
        <h2 className="text-3xl">{displayName(report.employeeName)}</h2>
        <p className="mt-3">{formatDate(report.start)} – {formatDate(report.end)}</p>
        <p>Reported {formatDate(report.createdAt)}</p>
        <p className="mt-3"><strong>Documentation reference:</strong> {report.documentationReference || "Not provided"}</p>
        <div className="mt-4">
            <h3 className="font-semibold">Affected holiday hours</h3>
            {report.sickDays.map((day, index) => <p key={index}>{formatDate(day.date)} - {formatHours(day.hours)}</p>)}
            <p><strong>Total:</strong> {formatHours(totalHours(report.sickDays))}</p>
        </div>
        <p className="text-slate mt-3">The server calculates the returned hours from the saved rules and earlier approved reports. Waiting days and documentation are checked on approval. A report without linked holiday records the obstacle without returning hours.</p>
        {report.kind === "sicknessDuring" && report.sickDays.length > 0 && <p className="text-slate mt-2">Saved waiting-day settings: {[...new Set(report.sickDays.map(day => day.waitingDays))].join(", ")} days. Accounting decides whether to accept sickness during week 6.</p>}
        <div className="mt-4"><PostedBalance userId={report.employeeId} /></div>
        <label className="block mt-4">Reason for decision (required)
            <textarea disabled={saving} maxLength={500} value={comment} onChange={event => setComment(event.target.value)} className="block mt-1 w-full border border-line rounded p-2" />
        </label>
        {error && <p role="alert" className="text-red-600 mt-3">{error}</p>}
        <div className="flex gap-3 mt-4">
            <button disabled={saving || !comment.trim()} onClick={() => void decide(true)} className="bg-navy text-white rounded px-5 py-2 disabled:opacity-40">{saving ? "Saving..." : "Approve"}</button>
            <button disabled={saving || !comment.trim()} onClick={() => void decide(false)} className="border border-orange text-orange rounded px-5 py-2 disabled:opacity-40">Decline</button>
        </div>
    </div>;
}
