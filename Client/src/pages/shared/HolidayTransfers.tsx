import { useEffect, useState } from "react";
import { useAuth } from "../../context/auth";
import { PostedBalance } from "../../components/balance/postedBalance";
import { getTransfers, getTransferOptions, createTransfer, decideTransfer, type Transfer, type TransferOptions } from "../../api/holidayTransfers";
import { api } from "../../api/client";
import { userError, type SavedUser } from "../../api/users";
import { displayName, formatDate } from "../../utils/format";

function date(value: string) { return formatDate(new Date(value + "T00:00")); }
function account(value: number) { return value === 1 ? "Week 1–5" : "Week 6"; }

export function HolidayTransfers() {
    const { user } = useAuth();
    const accounting = user?.role === "Accounting";
    const [transfers, setTransfers] = useState<Transfer[]>([]);
    const [options, setOptions] = useState<TransferOptions | null>(null);
    const [names, setNames] = useState<SavedUser[]>([]);
    const [sourceId, setSourceId] = useState("");
    const [hours, setHours] = useState("");
    const [operationId, setOperationId] = useState(crypto.randomUUID());
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [version, setVersion] = useState(0);

    async function load() {
        setLoading(true);
        setError("");
        try {
            const saved = await getTransfers();
            setTransfers(saved);
            if (accounting) {
                setNames(await api.request<SavedUser[]>({ path: "/api/employees", method: "GET", format: "json" }));
            }
            setOptions(await getTransferOptions());
        } catch (error) {
            setError(userError(error));
        } finally {
            setLoading(false);
        }
    }
    useEffect(() => { void load(); }, [user?.id]);

    async function send() {
        if (saving) return;
        setError("");
        setSuccess("");
        if (!sourceId || !Number.isFinite(Number(hours)) || Number(hours) <= 0) {
            setError("Choose an earning period and a positive number of hours.");
            return;
        }
        setSaving(true);
        try {
            await createTransfer(operationId, sourceId, Number(hours));
            setOperationId(crypto.randomUUID());
            setHours("");
            setSuccess("The transfer request is saved. Accounting must approve a written agreement before hours are moved.");
            await load();
        } catch (error) {
            setError(userError(error));
        } finally {
            setSaving(false);
        }
    }

    async function decide(id: string, approve: boolean, agreement: string, comment: string) {
        await decideTransfer(id, approve, agreement, comment);
        setSuccess(approve ? "Transfer approved. The balance is updated; transferred hours become available in the target period." : "Transfer declined. No hours were moved.");
        setVersion(current => current + 1);
        await load();
    }

    return <div className="space-y-6">
        <h1 className="text-3xl">Holiday transfers</h1>
        <p className="text-slate">Transfer unused holiday to the next period with accounting's approval and a written agreement. Only holiday beyond the protected weeks can be transferred from week 1–5.</p>
        {success && <p role="status">{success}</p>}
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <button disabled={loading || saving} className="underline disabled:opacity-40" onClick={() => void load()}>Reload transfers and policy</button>
        {loading && <p role="status">Loading transfers...</p>}
        {options && !options.allowTransfer && <p role="status" className="text-orange font-semibold">Holiday transfers are disabled by the current company policy. Existing requests remain visible and can be declined.</p>}
        {!accounting && options && <div className="bg-white border border-line rounded p-6 space-y-3">
            <h2 className="text-2xl">New transfer request</h2>
            <p>Current shared limit: {options.maximumTransferDays} days across both accounts. The server checks the remaining entitlement, protected weeks and deadline.</p>
            <label className="block">Earning period
                <select value={sourceId} disabled={saving || loading || !options.allowTransfer} onChange={event => { setSourceId(event.target.value); setOperationId(crypto.randomUUID()); }} className="block mt-1 border border-line rounded p-2 w-full">
                    <option value="">Choose period</option>
                    {options.sources.map(source => <option key={source.accrualDayId} value={source.accrualDayId}>{account(source.account)} · {date(source.earningStart)} – {date(source.earningEnd)} · {Number(source.remainingHours).toFixed(2)} h remaining · expires {date(source.usageEnd)}</option>)}
                </select>
            </label>
            {options.sources.length === 0 && <p>No unused posted earning periods are available. Future expected earnings cannot be transferred.</p>}
            <label className="block">Hours to transfer
                <input type="number" min="0.01" step="0.01" value={hours} disabled={saving || loading || !options.allowTransfer} onChange={event => { setHours(event.target.value); setOperationId(crypto.randomUUID()); }} className="block mt-1 border border-line rounded p-2" />
            </label>
            <button disabled={saving || loading || !options.allowTransfer || !sourceId || !hours} onClick={() => void send()} className="bg-navy text-white rounded px-5 py-2 disabled:opacity-40">{saving ? "Saving..." : "Request transfer"}</button>
        </div>}
        <h2 className="text-2xl">{accounting ? "Transfer requests and decisions" : "My saved transfers"}</h2>
        {!loading && !error && transfers.length === 0 && <p>No transfer requests.</p>}
        {transfers.map(transfer => <div key={transfer.id} className="bg-white border border-line rounded p-6 space-y-2">
            <h3 className="text-xl">{accounting ? displayName(names.find(item => item.id === transfer.userId)?.email ?? transfer.userId) + " · " : ""}{account(transfer.account)} · {transfer.status}</h3>
            <p>Requested {formatDate(new Date(transfer.createdAt))}</p>
            <p><strong>Hours:</strong> {Number(transfer.hours).toFixed(2)} h · {Number(transfer.days).toFixed(2)} days</p>
            <p><strong>Earned:</strong> {date(transfer.earningStart)} – {date(transfer.earningEnd)}</p>
            <p><strong>From usage period:</strong> {date(transfer.sourceUsageStart)} – {date(transfer.sourceUsageEnd)}</p>
            <p><strong>To usage period:</strong> {date(transfer.targetUsageStart)} – {date(transfer.targetUsageEnd)}</p>
            <p><strong>Agreement deadline:</strong> {date(transfer.deadline)}</p>
            <p><strong>Written agreement:</strong> {transfer.agreementReference || "Not recorded yet"}</p>
            {transfer.comment && <p><strong>Comment:</strong> {transfer.comment}</p>}
            {accounting && transfer.status === "pending" && <TransferDecision transfer={transfer} allowTransfer={options?.allowTransfer === true && !loading && !error} onDecide={decide} />}
            {accounting && <PostedBalance key={version} userId={transfer.userId} />}
        </div>)}
        {!accounting && user && <div className="bg-white border border-line rounded p-6"><PostedBalance key={version} userId={user.id} /></div>}
    </div>;
}

function TransferDecision({ transfer, allowTransfer, onDecide }: { transfer: Transfer; allowTransfer: boolean; onDecide: (id: string, approve: boolean, agreement: string, comment: string) => Promise<void> }) {
    const [agreement, setAgreement] = useState("");
    const [comment, setComment] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    async function decide(approve: boolean) {
        if (saving) return;
        setSaving(true);
        setError("");
        try { await onDecide(transfer.id, approve, agreement, comment); }
        catch (error) { setError(userError(error)); }
        finally { setSaving(false); }
    }
    return <div className="border-t border-line pt-3 space-y-3">
        <label className="block">Written agreement reference (required to approve)
            <input value={agreement} maxLength={500} disabled={saving} onChange={event => setAgreement(event.target.value)} className="block w-full border border-line rounded p-2 mt-1" />
        </label>
        <label className="block">Comment (required to decline)
            <textarea value={comment} maxLength={500} disabled={saving} onChange={event => setComment(event.target.value)} className="block w-full border border-line rounded p-2 mt-1" />
        </label>
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <div className="flex gap-3">
            <button disabled={saving || !allowTransfer || !agreement.trim()} onClick={() => void decide(true)} className="bg-navy text-white rounded px-5 py-2 disabled:opacity-40">{saving ? "Saving..." : "Approve transfer"}</button>
            <button disabled={saving || !comment.trim()} onClick={() => void decide(false)} className="border border-orange text-orange rounded px-5 py-2 disabled:opacity-40">Decline transfer</button>
        </div>
    </div>;
}
