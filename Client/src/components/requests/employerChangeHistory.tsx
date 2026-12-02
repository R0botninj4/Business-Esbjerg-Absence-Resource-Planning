import type { HolidayRequest } from "../../types/holidayRequest";
import { formatDate } from "../../utils/format";

export function EmployerChangeHistory({ request, requests = [] }: { request: HolidayRequest; requests?: HolidayRequest[] }) {
    if (!request.employerChangeAction) return null;
    const replacement = requests.find(item => item.id === request.replacementRequestId);
    return <div className="mt-3 border-l-4 border-orange pl-3">
        <p className="font-semibold">{request.employerChangeAction === "move" ? "Moved by employer" : "Cancelled by employer"}</p>
        <p>Original holiday: {formatDate(request.start)} – {formatDate(request.end)} · {request.hours.toFixed(2)} h</p>
        <p>Reason: {request.employerChangeReason}</p>
        {request.employerChangedAt && <p>Changed: {request.employerChangedAt.toLocaleString()}</p>}
        {request.employerChangedBy && <p>Recorded by: {request.employerChangedBy}</p>}
        {request.replacementRequestId && <p>Replacement booking: {request.replacementRequestId}</p>}
        {replacement && <p>New holiday: {formatDate(replacement.start)} – {formatDate(replacement.end)} · {replacement.hours.toFixed(2)} h</p>}
    </div>;
}
