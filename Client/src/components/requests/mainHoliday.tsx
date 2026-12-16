import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getMainHoliday, type MainHolidayBooking, type MainHolidayOverview } from "../../api/holidayRequests";
import { userError } from "../../api/errors";
import { formatDateText } from "../../utils/format";
import type { HolidayRequest } from "../../types/holidayRequest";

type Props = {
    requests: HolidayRequest[];
};

export function MainHoliday({ requests }: Props) {
    const currentYear = new Date().getFullYear();
    const [year, setYear] = useState(currentYear);
    const [data, setData] = useState<MainHolidayOverview | null>(null);
    const [error, setError] = useState("");
    const [reload, setReload] = useState(0);
    const loading = !data || data.year !== year;

    useEffect(() => {
        let cancelled = false;

        async function load() {
            setData(null);
            setError("");
            try {
                const saved = await getMainHoliday(year);
                if (!cancelled) setData(saved);
            } catch (error) {
                if (!cancelled) setError(userError(error));
            }
        }

        void load();
        return () => { cancelled = true; };
    }, [year, requests, reload]);

    return (
        <div>
            <label className="block mb-3">
                Main holiday year
                <select
                    className="block border border-line rounded p-2 mt-1"
                    value={year}
                    onChange={event => setYear(Number(event.target.value))}
                >
                    {[currentYear - 1, currentYear, currentYear + 1, currentYear + 2].map(value => (
                        <option key={value} value={value}>{value}</option>
                    ))}
                </select>
            </label>
            <p className="text-sm text-slate mb-3">
                Continuous holiday in the selected year. Adjacent requests with the same saved rules are combined.
            </p>

            {error && (
                <div role="alert">
                    <p className="text-red">{error}</p>
                    <button type="button" className="underline mt-2" onClick={() => setReload(value => value + 1)}>
                        Try again
                    </button>
                </div>
            )}
            {!error && loading && <p role="status">Loading main holiday...</p>}

            {!error && !loading && data && (
                <div>
                    {data.missingHistoryCount > 0 && (
                        <p role="alert" className="text-orange mb-2">
                            Some bookings have incomplete history. Accounting must check them before the overview is complete.
                        </p>
                    )}
                    <p className="font-semibold">
                        {data.approved.length > 0 ? "Approved main holiday periods" : "No approved continuous main holiday found"}
                    </p>
                    {data.approved.map(booking => (
                        <Booking key={booking.requestId + booking.startDate} booking={booking} />
                    ))}

                    {data.pending.length > 0 && (
                        <div className="mt-3">
                            <p className="font-semibold">Awaiting approval</p>
                            {data.pending.map(booking => (
                                <Booking key={booking.requestId + booking.startDate} booking={booking} />
                            ))}
                        </div>
                    )}
                    <p className="text-sm text-slate mt-3">
                        Only approved bookings count here. Returned holiday is excluded.
                        A cancellation request still counts until Accounting approves it.
                    </p>
                    <Link to="/user/requests" className="block mt-3 font-semibold hover:text-orange">
                        View my requests →
                    </Link>
                </div>
            )}
        </div>
    );
}

function Booking({ booking }: { booking: MainHolidayBooking }) {
    return (
        <div className="border-b border-line py-2">
            <p>{formatDateText(booking.startDate)} – {formatDateText(booking.endDate)}</p>
            <p className="text-sm text-slate">
                At least {booking.requiredDays} weekdays in {formatDateText(booking.windowStart)} – {formatDateText(booking.windowEnd)}
            </p>
            {booking.cancellationPending && (
                <p className="text-sm text-orange">Cancellation awaiting approval</p>
            )}
        </div>
    );
}
