import { useEffect, useState } from "react";
import { getConversions, getPostedBalance, type Balance, type Conversion } from "../../api/balances";
import { userError } from "../../api/errors";
import { accountName, formatDateText, formatHours } from "../../utils/format";

export function PostedBalance({ userId }: { userId: string }) {
    const [balance, setBalance] = useState<Balance | null>(null);
    const [error, setError] = useState("");
    const [conversions, setConversions] = useState<Conversion[]>([]);

    useEffect(() => {
        let cancelled = false;
        setBalance(null);
        setError("");
        setConversions([]);

        async function load() {
            try {
                const saved = await getPostedBalance(userId);
                if (!cancelled) {
                    setBalance(saved);
                }
                const history = await getConversions(userId);
                if (!cancelled) {
                    setConversions(history);
                }
            } catch (error) {
                if (!cancelled) {
                    setError(userError(error));
                }
            }
        }
        void load();
        return () => { cancelled = true; };
    }, [userId]);

    return <div>
        <h2 className="text-xl mb-2">Posted holiday balance</h2>
        {error && <p role="alert" className="text-red">{error}</p>}
        {/* The two lines are shown while loading too ("–"), so the page doesn't move when the numbers arrive */}
        {!error && <div role="status">
            <p>Week 1–5: <strong>{balance ? formatHours(balance.weeksOneToFiveHours) : "–"}</strong></p>
            <p>Week 6: <strong>{balance ? formatHours(balance.sixthWeekHours) : "–"}</strong></p>
        </div>}
        <p className="text-sm text-slate mt-2">Posted earnings and adjustments, minus approved holiday, converted to the current working hours. This can be negative when future holiday is reserved against expected earnings. Use the forecast below to see expected earnings and actual holiday debt on a date. Pending requests are not reserved.</p>
        {conversions.length > 0 && <details className="mt-3">
            <summary className="cursor-pointer font-semibold">Working-time conversion history</summary>
            <p className="text-sm text-slate">Later postings can add a correction. Earlier entries are kept.</p>
            {conversions.map(item => <p key={item.id} className="py-2 border-b border-line">
                {formatDateText(item.date)} - {accountName(item.account)} - {formatHours(item.beforeHours)} → {formatHours(item.afterHours)} - Recorded change: {formatHours(item.hours)}
            </p>)}
        </details>}
    </div>;
}
