import { useEffect, useState } from "react";
import type { HolidayRequest } from "../../types/holidayRequest";
import type { ObstacleKind } from "../../types/sicknessReport";
import type { NewObstacle } from "../../api/holidayObstacles";
import { dateText } from "../../api/schedules";
import { userError } from "../../api/users";
import { formatDate, holidayTypeName } from "../../utils/format";

type Props = {
    start: Date | null;
    end: Date | null;
    holidays: HolidayRequest[];
    onReport: (input: NewObstacle) => Promise<void>;
};

export function SicknessForm({ start, end, holidays, onReport }: Props) {
    const [kind, setKind] = useState<ObstacleKind>("sicknessDuring");
    const [requestId, setRequestId] = useState("");
    const [reference, setReference] = useState("");
    const [operationId, setOperationId] = useState(crypto.randomUUID());
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const sickness = kind === "sicknessBefore" || kind === "sicknessDuring";
    const approved = holidays.filter(item => item.status === "approved");

    useEffect(() => { setOperationId(crypto.randomUUID()); }, [start, end]);

    function changed() {
        setOperationId(crypto.randomUUID());
        setError("");
        setSuccess("");
    }

    async function send() {
        if (!start || !end || saving) return;
        setError("");
        setSuccess("");
        if (sickness && !requestId) {
            setError("Choose the approved holiday that the sickness affects.");
            return;
        }
        setSaving(true);
        try {
            await onReport({ operationId, kind, requestId: requestId || null,
                startDate: dateText(start), endDate: dateText(end), documentationReference: reference });
            setOperationId(crypto.randomUUID());
            setReference("");
            setSuccess("The report is saved and waiting for accounting. No hours have been returned yet.");
        } catch (error) {
            setError(userError(error));
        } finally {
            setSaving(false);
        }
    }

    return <div className="bg-white border border-line rounded p-6 border-b-4 border-b-orange">
        <h2 className="text-2xl mb-4">Report sickness or holiday obstacle</h2>
        <p><strong>From:</strong> {formatDate(start)}</p>
        <p><strong>To:</strong> {formatDate(end)}</p>
        <label className="block mt-4">Reason
            <select disabled={saving} value={kind} onChange={event => { setKind(event.target.value as ObstacleKind); changed(); }} className="block w-full border border-line rounded p-2 mt-1">
                <option value="sicknessDuring">Sickness during holiday</option>
                <option value="sicknessBefore">Sickness before holiday</option>
                <option value="parentalLeave">Parental leave</option>
                <option value="strike">Strike</option>
                <option value="other">Other holiday obstacle</option>
            </select>
        </label>
        <label className="block mt-4">Affected approved holiday {sickness ? "(required)" : "(optional)"}
            <select disabled={saving} value={requestId} onChange={event => { setRequestId(event.target.value); changed(); }} className="block w-full border border-line rounded p-2 mt-1">
                <option value="">Choose holiday</option>
                {approved.map(item => <option key={item.id} value={item.id}>{holidayTypeName(item.holidayType)} · {formatDate(item.start)} – {formatDate(item.end)}</option>)}
            </select>
        </label>
        <p className="text-sm text-slate mt-3">For sickness before holiday, select the actual sickness start date, even if it is before the holiday.</p>
        <label className="block mt-4">Documentation reference
            <input disabled={saving} value={reference} maxLength={500} onChange={event => { setReference(event.target.value); changed(); }} className="block w-full border border-line rounded p-2 mt-1" />
        </label>
        <p className="text-sm text-slate mt-2">Enter the reference agreed with accounting. Documents are handled separately and are not uploaded here. The server checks documentation and waiting days using the saved rules.</p>
        {error && <p role="alert" className="text-red-600 mt-3">{error}</p>}
        {success && <p role="status" className="mt-3">{success}</p>}
        <button onClick={() => void send()} disabled={!start || !end || saving} className="mt-6 w-full bg-orange-light text-white font-semibold px-6 py-3 rounded disabled:opacity-40">{saving ? "Saving..." : "Send to accounting"}</button>
    </div>;
}
