import { api } from "./client";
import { ContentType } from "./Api";
import type { HolidayRequest, RequestStatus } from "../types/holidayRequest";
import { parseDate } from "../utils/dates";

export type NewHolidayRequest = { account: number; startDate: string; endDate: string };
export type MainHolidayBooking = {
    requestId: string;
    startDate: string;
    endDate: string;
    windowStart: string;
    windowEnd: string;
    requiredDays: number;
    cancellationPending: boolean;
};
export type MainHolidayOverview = {
    year: number;
    missingHistoryCount: number;
    approved: MainHolidayBooking[];
    pending: MainHolidayBooking[];
};

export function getMainHoliday(year: number) {
    return api.request<MainHolidayOverview>({
        path: "/api/holiday-requests/main-holiday", method: "GET", query: { year }, format: "json",
    });
}
type SavedRequest = {
    id: string; userId: string; email: string; account: number;
    startDate: string; endDate: string; hours: number; status: RequestStatus; createdAt: string; comment?: string;
    cancellationStatus?: string; cancellationRequestedAt?: string; cancellationComment?: string;
    employerChangeAction?: string; employerChangeReason?: string; employerChangedAt?: string;
    employerChangedBy?: string; replacementRequestId?: string;
};

function toRequest(saved: SavedRequest): HolidayRequest {
    return {
        id: saved.id, employeeId: saved.userId, employeeName: saved.email,
        holidayType: saved.account === 1 ? "weeks1to5" : "week6",
        start: parseDate(saved.startDate), end: parseDate(saved.endDate),
        createdAt: new Date(saved.createdAt), status: saved.status, hours: Number(saved.hours), comment: saved.comment,
        cancellationStatus: saved.cancellationStatus,
        cancellationRequestedAt: saved.cancellationRequestedAt ? new Date(saved.cancellationRequestedAt) : undefined,
        cancellationComment: saved.cancellationComment,
        employerChangeAction: saved.employerChangeAction,
        employerChangeReason: saved.employerChangeReason,
        employerChangedAt: saved.employerChangedAt ? new Date(saved.employerChangedAt) : undefined,
        employerChangedBy: saved.employerChangedBy,
        replacementRequestId: saved.replacementRequestId,
    };
}

export async function getHolidayRequests(accounting: boolean) {
    let path = "/api/holiday-requests";
    if (accounting) {
        path += "/review";
    }
    const saved = await api.request<SavedRequest[]>({ path, method: "GET", format: "json" });
    return saved.map(toRequest);
}

export type EmployerChangeInput = {
    operationId: string;
    action: "move" | "cancel";
    reason: string;
    exceptionalCircumstancesConfirmed: boolean;
    newStartDate?: string;
    newEndDate?: string;
};

export async function changeHolidayByEmployer(id: string, input: EmployerChangeInput) {
    const saved = await api.request<SavedRequest>({
        path: `/api/holiday-requests/${id}/employer-change`, method: "POST",
        type: ContentType.Json, format: "json", body: input,
    });
    return toRequest(saved);
}

export async function createHolidayRequest(input: NewHolidayRequest) {
    const saved = await api.request<SavedRequest>({
        path: "/api/holiday-requests", method: "POST", type: ContentType.Json, format: "json", body: input,
    });
    return toRequest(saved);
}

// What the server calculates for a new request before it is sent
export type HolidayPreview = {
    hours: number;
    isMainHoliday: boolean;
    noticeMonths: number; // 0 when no notice is needed (week 6)
    earliestStartDate: string; // e.g. "2027-03-03"
    warnings: string[]; // e.g. that other holiday should be at least 5 days
};

export function previewHolidayRequest(input: NewHolidayRequest) {
    return api.request<HolidayPreview>({
        path: "/api/holiday-requests/preview", method: "POST", type: ContentType.Json, format: "json", body: input,
    });
}

export function withdrawHolidayRequest(id: string) {
    return api.request<void>({ path: `/api/holiday-requests/${id}`, method: "DELETE", format: "json" });
}

export async function decideHolidayRequest(id: string, approve: boolean, comment: string) {
    const saved = await api.request<SavedRequest>({
        path: `/api/holiday-requests/${id}/decision`,
        method: "POST",
        type: ContentType.Json,
        format: "json",
        body: { approve, comment },
    });
    return toRequest(saved);
}

export async function requestHolidayCancellation(id: string) {
    const saved = await api.request<SavedRequest>({
        path: `/api/holiday-requests/${id}/cancellation`, method: "POST", format: "json",
    });
    return toRequest(saved);
}

export async function decideHolidayCancellation(id: string, approve: boolean, comment: string) {
    const saved = await api.request<SavedRequest>({
        path: `/api/holiday-requests/${id}/cancellation/decision`,
        method: "POST", type: ContentType.Json, format: "json", body: { approve, comment },
    });
    return toRequest(saved);
}
