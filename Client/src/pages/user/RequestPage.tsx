import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Calendar } from "../../components/calendar/calendar";
import { RequestCard } from "../../components/requests/requestCard";
import type { HolidayRequest, HolidayType } from "../../types/holidayRequest";
import { formatDate, formatDateText, formatHours, holidayTypeName } from "../../utils/format";
import { dateText, parseDate } from "../../utils/dates";
import { previewHolidayRequest, type HolidayPreview, type NewHolidayRequest } from "../../api/holidayRequests";
import { userError } from "../../api/errors";
import type { CalendarEvent } from "../../types/calendarEvent";
import type { SicknessReport } from "../../types/sicknessReport";
import { SicknessForm } from "../../components/sickness/sicknessForm";
import { SicknessList } from "../../components/sickness/sicknessList";
import type { NewObstacle } from "../../api/holidayObstacles";

type Props = {
    requests: HolidayRequest[];
    onAdd: (request: NewHolidayRequest) => Promise<void>;
    onCancel: (id: string) => Promise<void>;
    events: CalendarEvent[];
    sicknessReports: SicknessReport[];
    onReportSickness: (input: NewObstacle) => Promise<void>;
};

// A date input needs "2026-12-02", or "" when no date is chosen
function toInputValue(date: Date | null) {
    return date ? dateText(date) : "";
}

function fromInputValue(value: string) {
    return value ? parseDate(value) : null;
}

// e.g. "3 months - earliest start 03.03.2027", or "None" when no notice is needed
function noticeText(preview: HolidayPreview) {
    if (preview.noticeMonths === 0) return "None";
    let months = preview.noticeMonths + " months";
    if (preview.noticeMonths === 1) months = "1 month";
    return months + " - earliest start " + formatDateText(preview.earliestStartDate);
}

export function RequestPage({ requests, onAdd, onCancel, events, sicknessReports, onReportSickness }: Props) {
    const [searchParams] = useSearchParams();
    const [start, setStart] = useState<Date | null>(null);
    const [end, setEnd] = useState<Date | null>(null);
    const [holidayType, setHolidayType] = useState<HolidayType>("weeks1to5");
    // true when "Sickness" is chosen. The link "Report sickness" on the overview opens the page with ?mode=sickness
    const [sickness, setSickness] = useState(searchParams.get("mode") === "sickness");
    // What the server calculated for the chosen dates. null while calculating, or if it failed
    const [preview, setPreview] = useState<HolidayPreview | null>(null);
    const [calculating, setCalculating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let cancelled = false;
        setPreview(null);
        setError("");
        if (!start || !end || sickness) { setCalculating(false); return; }
        setCalculating(true);
        previewHolidayRequest({ account: holidayType === "weeks1to5" ? 1 : 2, startDate: toInputValue(start), endDate: toInputValue(end) })
            .then(result => { if (!cancelled) setPreview(result); })
            .catch(error => { if (!cancelled) setError(userError(error)); })
            .finally(() => { if (!cancelled) setCalculating(false); });
        return () => { cancelled = true; };
    }, [start, end, holidayType, requests, sickness]);

    const pendingRequests = requests.filter(r => r.status === "pending");
    const bookedRequests = requests.filter(r => r.status === "pending" || r.status === "approved");

    function handleSelect(day: Date) {
        if (!start || end) {
            setStart(day);
            setEnd(null);
        } else if (day < start) {
            setStart(day);
        } else {
            setEnd(day);
        }
    }

    // Change between holiday and sickness, and start over with the dates
    function chooseHolidayType(type: HolidayType) {
        setHolidayType(type);
        setSickness(false);
    }

    function chooseSickness() {
        setSickness(true);
        setStart(null);
        setEnd(null);
    }

    async function handleReportSickness(input: NewObstacle) {
        await onReportSickness(input);
        setStart(null);
        setEnd(null);
    }

    function handleStartInput(value: string) {
        const date = fromInputValue(value);
        setStart(date);
        if (date && end && end < date) setEnd(null);
    }

    async function handleConfirm() {
        if (!start || !end || preview === null || calculating || saving) {
            return;
        }
        setSaving(true);
        setError("");
        setSuccess("");
        try {
            await onAdd({ account: holidayType === "weeks1to5" ? 1 : 2, startDate: toInputValue(start), endDate: toInputValue(end) });
            setStart(null);
            setEnd(null);
            setSuccess("Your request has been saved and is waiting for approval.");
        } catch (error) {
            setError(userError(error));
        } finally {
            setSaving(false);
        }
    }
    return (
        <div>
            <h1 className="text-3xl mb-6">Request holiday</h1>
            {success && <p role="status" className="mb-4">{success}</p>}

            <div className="grid grid-cols-3 items-start">
                {/* Left: choose holiday type and dates */}
                <div className="col-span-2">
                    <div className="flex gap-2 mb-6">
                        <button
                            onClick={() => chooseHolidayType("weeks1to5")}
                            className={"px-4 py-2 rounded border border-navy font-semibold " +
                                (!sickness && holidayType === "weeks1to5" ? "bg-navy text-white" : "bg-white")}
                        >
                            Week 1–5
                        </button>
                        <button
                            onClick={() => chooseHolidayType("week6")}
                            className={"px-4 py-2 rounded border border-navy font-semibold " +
                                (!sickness && holidayType === "week6" ? "bg-navy text-white" : "bg-white")}
                        >
                            Week 6
                        </button>
                        <button
                            onClick={chooseSickness}
                            className={"ml-4 px-4 py-2 rounded border border-orange font-semibold " +
                                (sickness ? "bg-orange text-white" : "bg-white text-orange")}
                        >
                            Sickness / obstacle
                        </button>
                    </div>

                    <Calendar
                        start={start}
                        end={end}
                        onSelect={handleSelect}
                        events={events}
                        requested={bookedRequests}
                    />

                    <div className="mt-6 flex gap-6">
                        <label className="flex flex-col font-semibold">
                            Start date
                            <input
                                type="date"
                                value={toInputValue(start)}
                                onChange={e => handleStartInput(e.target.value)}
                                className="mt-1 border border-line rounded p-2 bg-white font-normal"
                            />
                        </label>

                        <label className="flex flex-col font-semibold">
                            End date
                            <input
                                type="date"
                                value={toInputValue(end)}
                                min={toInputValue(start)}
                                onChange={e => setEnd(fromInputValue(e.target.value))}
                                className="mt-1 border border-line rounded p-2 bg-white font-normal"
                            />
                        </label>
                    </div>
                </div>

                {/* Right side when "Sickness" is chosen */}
                {sickness && (
                    <div className="ml-12 pl-12 border-l-2 border-line space-y-4">
                        <SicknessForm
                            start={start}
                            end={end}
                            holidays={bookedRequests}
                            onReport={handleReportSickness}
                        />
                        <div className="bg-white border border-line rounded p-6">
                            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate mb-3">Your saved reports</h2>
                            <SicknessList reports={sicknessReports} />
                        </div>
                    </div>
                )}

                {/* Request Card */}
                {!sickness && (
                    <div className="ml-12 pl-12 border-l-2 border-line space-y-4">
                        {pendingRequests.map(request => (
                            <RequestCard key={request.id} request={request} onCancel={onCancel} />
                        ))}

                        <div className="bg-white border border-line rounded p-6 border-b-4 border-b-orange">
                            <h2 className="text-2xl mb-4">New request</h2>
                            <p><strong>Holiday type:</strong> {holidayTypeName(holidayType)}</p>
                            <p><strong>From:</strong> {formatDate(start)}</p>
                            <p><strong>To:</strong> {formatDate(end)}</p>

                            <p className="mt-3"><strong>Requested hours:</strong> {calculating ? "Calculating..." : preview === null ? "–" : formatHours(preview.hours)}</p>
                            <p><strong>Main holiday:</strong> {preview === null ? "–" : preview.isMainHoliday ? "Yes" : "No"}</p>
                            <p><strong>Notice:</strong> {preview === null ? "–" : noticeText(preview)}</p>
                            {preview !== null && preview.warnings.length > 0 && (
                                <div className="mt-3 bg-orange/10 border-l-4 border-orange rounded p-3 text-sm">
                                    {preview.warnings.map(warning => <p key={warning}>{warning}</p>)}
                                </div>
                            )}
                            <p className="text-sm text-slate mt-2">Submitting a request does not approve the holiday or deduct hours from your balance.</p>
                            {error && <p role="alert" className="text-red-600 mt-3">{error}</p>}
                            <button
                                onClick={() => void handleConfirm()}
                                disabled={!start || !end || preview === null || calculating || saving}
                                className="mt-6 w-full bg-orange-light text-white font-semibold px-6 py-3 rounded hover:bg-orange disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {saving ? "Saving..." : "Confirm request"}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
