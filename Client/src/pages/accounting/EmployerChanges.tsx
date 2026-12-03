import { useState, type SubmitEvent } from "react";
import { changeHolidayByEmployer, type EmployerChangeInput } from "../../api/holidayRequests";
import { dateText } from "../../utils/dates";
import { userError } from "../../api/errors";
import { EmployerChangeHistory } from "../../components/requests/employerChangeHistory";
import type { HolidayRequest } from "../../types/holidayRequest";
import type { SicknessReport } from "../../types/sicknessReport";
import { displayName, formatDate, formatHours } from "../../utils/format";

type Props = {
    requests: HolidayRequest[];
    reports: SicknessReport[];
    loading: boolean; // true while requests and obstacles are loading
    failed: boolean; // true if requests or obstacles could not be loaded
    onChanged: (saved: HolidayRequest) => Promise<void>;
};

export function EmployerChanges({ requests, reports, loading, failed, onChanged }: Props) {
    const [selectedId, setSelectedId] = useState("");
    const [success, setSuccess] = useState("");
    const [busy, setBusy] = useState(false);

    if (loading) {
        return <p role="status">Loading holiday and obstacle history...</p>;
    }
    if (failed) {
        return <p role="alert">Holiday changes are unavailable until requests and obstacles have loaded. Reload the page to try again.</p>;
    }

    // Only approved week 6 holiday that hasn't started yet can be changed
    const today = dateText(new Date());
    const eligible = requests.filter(r => r.holidayType === "week6" && r.status === "approved" && dateText(r.start) > today);
    const selected = eligible.find(r => r.id === selectedId);

    // The change is blocked while the employee has asked to cancel, or has reported an obstacle
    const blocked = selected !== undefined && (
        selected.cancellationStatus === "pending" ||
        reports.some(r => r.requestId === selected.id && r.status !== "declined")
    );

    // Newest change first
    const changes = requests
        .filter(r => r.employerChangeAction)
        .sort((a, b) => (b.employerChangedAt?.getTime() ?? 0) - (a.employerChangedAt?.getTime() ?? 0));

    async function handleChanged(saved: HolidayRequest) {
        await onChanged(saved);
        setSelectedId("");
        setSuccess("Employer change saved. Requests, calendar and balances are updated.");
    }

    return (
        <div>
            <h1 className="text-3xl mb-3">Employer changes</h1>
            <p>Only future approved sixth-week holiday can be moved or cancelled, in extraordinary circumstances comparable to force majeure. Started holiday cannot be interrupted.</p>
            <p className="mt-2">Any financial compensation is handled by payroll.</p>
            {success && <p role="status" className="mt-3">{success}</p>}

            <label className="block mt-4">
                Holiday to change
                <select
                    disabled={busy}
                    value={selectedId}
                    onChange={event => { setSelectedId(event.target.value); setSuccess(""); }}
                    className="block border border-line rounded p-2 w-full"
                >
                    <option value="">Choose approved sixth-week holiday</option>
                    {eligible.map(r => (
                        <option key={r.id} value={r.id}>
                            {displayName(r.employeeName)}: {formatDate(r.start)} – {formatDate(r.end)} ({formatHours(r.hours)})
                        </option>
                    ))}
                </select>
            </label>
            {eligible.length === 0 && <p className="mt-3">No future approved sixth-week holiday.</p>}

            {selected && (
                <ChangeForm
                    key={selected.id}
                    request={selected}
                    blocked={blocked}
                    onBusy={setBusy}
                    onChanged={handleChanged}
                />
            )}

            <h2 className="text-2xl mt-8">Saved employer changes</h2>
            {changes.length === 0 && <p>No employer changes recorded.</p>}
            {changes.map(r => (
                <article key={r.id} className="bg-white border border-line rounded p-4 mt-3">
                    <h3 className="font-semibold">{displayName(r.employeeName)}</h3>
                    <EmployerChangeHistory request={r} requests={requests} />
                </article>
            ))}
        </div>
    );
}

type ChangeFormProps = {
    request: HolidayRequest;
    blocked: boolean;
    onBusy: (busy: boolean) => void;
    onChanged: (saved: HolidayRequest) => Promise<void>;
};

function ChangeForm({ request, blocked, onBusy, onChanged }: ChangeFormProps) {
    const [action, setAction] = useState<"move" | "cancel">("move");
    const [reason, setReason] = useState("");
    const [confirmed, setConfirmed] = useState(false);
    const [start, setStart] = useState("");
    const [end, setEnd] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [saved, setSaved] = useState<HolidayRequest | null>(null);
    // A retry without changes sends the same ID, so the server doesn't save the change twice.
    // A new ID is made when a field changes.
    const [operationId, setOperationId] = useState(crypto.randomUUID());

    function changed() {
        setOperationId(crypto.randomUUID());
    }

    async function submit(event: SubmitEvent) {
        event.preventDefault();
        if (saving || blocked) return;
        setSaving(true);
        onBusy(true);
        setError("");
        try {
            // Saved already, but the overview didn't reload: only try the reload again
            if (saved) {
                await onChanged(saved);
                return;
            }
            const input: EmployerChangeInput = {
                operationId,
                action,
                reason: reason.trim(),
                exceptionalCircumstancesConfirmed: confirmed,
            };
            if (action === "move") {
                input.newStartDate = start;
                input.newEndDate = end;
            }
            const result = await changeHolidayByEmployer(request.id, input);
            setSaved(result);
            await onChanged(result);
        } catch (error) {
            setError(userError(error));
        } finally {
            setSaving(false);
            onBusy(false);
        }
    }

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    let buttonText = action === "move" ? "Save holiday move" : "Cancel approved holiday";
    if (saved) buttonText = "Reload saved change";
    if (saving) buttonText = "Saving...";

    return (
        <form onSubmit={submit} onChange={changed} className="bg-white border border-line rounded p-5 mt-4">
            <p>Original holiday: {formatDate(request.start)} – {formatDate(request.end)} - {formatHours(request.hours)}</p>
            {blocked && <p role="alert" className="mt-3">Resolve the employee cancellation or holiday obstacle before changing this holiday.</p>}

            <fieldset disabled={saving || blocked || saved !== null} className="space-y-3 mt-4">
                <label className="block">
                    Action{" "}
                    <select
                        value={action}
                        onChange={e => setAction(e.target.value as "move" | "cancel")}
                        className="border border-line rounded p-2"
                    >
                        <option value="move">Move holiday</option>
                        <option value="cancel">Cancel holiday</option>
                    </select>
                </label>

                {action === "move" && (
                    <div className="flex flex-wrap gap-4">
                        <label>
                            New start
                            <input type="date" required min={dateText(tomorrow)} value={start} onChange={e => setStart(e.target.value)} className="block border border-line p-2" />
                        </label>
                        <label>
                            New end
                            <input type="date" required min={start || dateText(tomorrow)} value={end} onChange={e => setEnd(e.target.value)} className="block border border-line p-2" />
                        </label>
                        <p>Hours are recalculated using the work schedules for the new dates.</p>
                    </div>
                )}

                <label className="block">
                    Reason (required)
                    <textarea required maxLength={500} value={reason} onChange={e => setReason(e.target.value)} className="block w-full border border-line rounded p-2" />
                </label>
                <label className="block">
                    <input type="checkbox" required checked={confirmed} onChange={e => setConfirmed(e.target.checked)} /> I confirm extraordinary circumstances comparable to force majeure.
                </label>
                <p>
                    {action === "cancel" ? "Saving cancels the holiday and releases its reserved hours." : "Saving replaces the holiday with a new approved booking."}
                    {" "}The original booking and reason remain in the history.
                </p>
            </fieldset>

            {error && (
                <p role="alert" className="text-red mt-3">
                    {saved && "The change was saved, but the overview could not reload. "}{error}
                </p>
            )}
            <button
                disabled={saving || blocked || (!saved && (!confirmed || !reason.trim()))}
                className={"mt-4 text-white rounded px-5 py-2 disabled:opacity-40 " + (action === "cancel" ? "bg-red" : "bg-navy")}
            >
                {buttonText}
            </button>
        </form>
    );
}
