import { useState, type FormEvent } from "react";
import { changeHolidayByEmployer, type EmployerChangeInput } from "../../api/holidayRequests";
import { dateText } from "../../utils/dates";
import { userError } from "../../api/errors";
import { EmployerChangeHistory } from "../../components/requests/employerChangeHistory";
import type { HolidayRequest } from "../../types/holidayRequest";
import type { SicknessReport } from "../../types/sicknessReport";
import { displayName, formatDate, formatHours } from "../../utils/format";

type Props = { requests: HolidayRequest[]; reports: SicknessReport[]; onChanged: (saved: HolidayRequest) => Promise<void> };

export function EmployerChanges({ requests, reports, onChanged }: Props) {
    const [selectedId, setSelectedId] = useState("");
    const [success, setSuccess] = useState("");
    const [busy, setBusy] = useState(false);
    const today = dateText(new Date());
    const eligible = requests.filter(r => r.holidayType === "week6" && r.status === "approved" && dateText(r.start) > today);
    const selected = eligible.find(r => r.id === selectedId);
    return <div>
        <h1 className="text-3xl mb-3">Employer changes</h1>
        <p>Only future approved sixth-week holiday can be moved or cancelled, in extraordinary circumstances comparable to force majeure. Started holiday cannot be interrupted.</p>
        <p className="mt-2">Any financial compensation is handled by payroll.</p>
        {success && <p role="status" className="mt-3">{success}</p>}
        <label className="block mt-4">Holiday to change
            <select disabled={busy} className="block border border-line rounded p-2 w-full" value={selectedId} onChange={event => { setSelectedId(event.target.value); setSuccess(""); }}>
                <option value="">Choose approved sixth-week holiday</option>
                {eligible.map(r => <option key={r.id} value={r.id}>{displayName(r.employeeName)}: {formatDate(r.start)} – {formatDate(r.end)} ({formatHours(r.hours)})</option>)}
            </select>
        </label>
        {eligible.length === 0 && <p className="mt-3">No future approved sixth-week holiday.</p>}
        {selected && <ChangeForm key={selected.id} request={selected}
            onBusy={setBusy}
            blocked={selected.cancellationStatus === "pending" || reports.some(r => r.requestId === selected.id && r.status !== "declined")}
            onChanged={async saved => { await onChanged(saved); setSelectedId(""); setSuccess("Employer change saved. Requests, calendar and balances are updated."); }} />}
        <h2 className="text-2xl mt-8">Saved employer changes</h2>
        {!requests.some(r => r.employerChangeAction) && <p>No employer changes recorded.</p>}
        {[...requests].filter(r => r.employerChangeAction).sort((a, b) => (b.employerChangedAt?.getTime() ?? 0) - (a.employerChangedAt?.getTime() ?? 0)).map(r =>
            <article key={r.id} className="bg-white border border-line rounded p-4 mt-3">
                <h3 className="font-semibold">{displayName(r.employeeName)}</h3>
                <EmployerChangeHistory request={r} requests={requests} />
            </article>)}
    </div>;
}

function ChangeForm({ request, blocked, onChanged, onBusy }: { request: HolidayRequest; blocked: boolean; onChanged: Props["onChanged"]; onBusy: (busy: boolean) => void }) {
    const [action, setAction] = useState<"move" | "cancel">("move");
    const [reason, setReason] = useState("");
    const [confirmed, setConfirmed] = useState(false);
    const [start, setStart] = useState("");
    const [end, setEnd] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState<{ fingerprint: string; operationId: string } | null>(null);
    const [saved, setSaved] = useState<HolidayRequest | null>(null);
    async function submit(event: FormEvent) {
        event.preventDefault();
        if (saving || blocked) return;
        setSaving(true); onBusy(true); setError("");
        try {
            if (saved) { await onChanged(saved); return; }
            const fields = { action, reason: reason.trim(), exceptionalCircumstancesConfirmed: confirmed,
                ...(action === "move" ? { newStartDate: start, newEndDate: end } : {}) };
            const fingerprint = JSON.stringify(fields);
            const operationId = attempt?.fingerprint === fingerprint ? attempt.operationId : crypto.randomUUID();
            setAttempt({ fingerprint, operationId });
            const input: EmployerChangeInput = { ...fields, operationId };
            const result = await changeHolidayByEmployer(request.id, input);
            setSaved(result);
            await onChanged(result);
        } catch (error) { setError(userError(error)); }
        finally { setSaving(false); onBusy(false); }
    }
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    return <form onSubmit={submit} className="bg-white border border-line rounded p-5 mt-4">
        <p>Original holiday: {formatDate(request.start)} – {formatDate(request.end)} - {formatHours(request.hours)}</p>
        {blocked && <p role="alert" className="mt-3">Resolve the employee cancellation or holiday obstacle before changing this holiday.</p>}
        <fieldset disabled={saving || blocked || !!saved} className="space-y-3 mt-4">
            <label className="block">Action <select value={action} onChange={e => setAction(e.target.value as "move" | "cancel")} className="border border-line rounded p-2"><option value="move">Move holiday</option><option value="cancel">Cancel holiday</option></select></label>
            {action === "move" && <div className="flex flex-wrap gap-4">
                <label>New start <input type="date" required min={dateText(tomorrow)} value={start} onChange={e => setStart(e.target.value)} className="block border border-line p-2" /></label>
                <label>New end <input type="date" required min={start || dateText(tomorrow)} value={end} onChange={e => setEnd(e.target.value)} className="block border border-line p-2" /></label>
                <p>Hours are recalculated using the work schedules for the new dates.</p>
            </div>}
            <label className="block">Reason (required)<textarea required maxLength={500} value={reason} onChange={e => setReason(e.target.value)} className="block w-full border border-line rounded p-2" /></label>
            <label className="block"><input type="checkbox" required checked={confirmed} onChange={e => setConfirmed(e.target.checked)} /> I confirm extraordinary circumstances comparable to force majeure.</label>
            <p>{action === "cancel" ? "Saving cancels the holiday and releases its reserved hours." : "Saving replaces the holiday with a new approved booking."} The original booking and reason remain in the history.</p>
        </fieldset>
        {error && <p role="alert" className="text-red-600 mt-3">{saved ? "The change was saved, but the overview could not reload. " : ""}{error}</p>}
        <button disabled={saving || blocked || (!saved && (!confirmed || !reason.trim()))} className="mt-4 bg-navy text-white rounded px-5 py-2 disabled:opacity-40">{saving ? "Saving..." : saved ? "Reload saved change" : action === "move" ? "Save holiday move" : "Cancel approved holiday"}</button>
    </form>;
}
