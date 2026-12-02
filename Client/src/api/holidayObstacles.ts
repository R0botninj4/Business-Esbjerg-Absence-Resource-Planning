import { api } from "./client";
import { ContentType } from "./Api";
import type { SavedUser } from "./users";
import type { ObstacleKind, SicknessReport, SicknessStatus } from "../types/sicknessReport";
import { parseDate } from "../utils/dates";

export type NewObstacle = {
    operationId: string;
    requestId: string | null;
    kind: ObstacleKind;
    startDate: string;
    endDate: string;
    documentationReference: string;
};

type SavedObstacle = NewObstacle & {
    id: string; userId: string; status: SicknessStatus; createdAt: string; comment: string;
};
type ObstacleDetails = {
    report: SavedObstacle;
    days: { date: string; hours: number; isWaitingDay: boolean; refundedHours: number; waitingDays: number }[];
};

export async function getObstacles(user: { id: string; email: string; role: string }): Promise<SicknessReport[]> {
    let names = [{ id: user.id, email: user.email }];
    if (user.role === "Accounting") {
        names = await api.request<SavedUser[]>({ path: "/api/employees", method: "GET", format: "json" });
    }
    const reports = await api.request<SavedObstacle[]>({ path: "/api/holiday-obstacles", method: "GET", format: "json" });
    const result: SicknessReport[] = [];
    for (const saved of reports) {
        const details = await api.request<ObstacleDetails>({ path: `/api/holiday-obstacles/${saved.id}`, method: "GET", format: "json" });
        const report = details.report;
        const days = details.days.map(day => ({ ...day, date: parseDate(day.date), hours: Number(day.hours), refundedHours: Number(day.refundedHours) }));
        let refundedHours = 0;
        for (const day of days) refundedHours += day.refundedHours;
        result.push({
            id: report.id, requestId: report.requestId, employeeId: report.userId,
            employeeName: names.find(item => item.id === report.userId)?.email ?? report.userId,
            kind: report.kind, start: parseDate(report.startDate), end: parseDate(report.endDate),
            sickDays: days, documentationReference: report.documentationReference,
            createdAt: new Date(report.createdAt), status: report.status, refundedHours, comment: report.comment,
        });
    }
    return result;
}

export function createObstacle(input: NewObstacle) {
    return api.request<SavedObstacle>({ path: "/api/holiday-obstacles", method: "POST", type: ContentType.Json, format: "json", body: input });
}

export function decideObstacle(id: string, approve: boolean, comment: string) {
    return api.request<SavedObstacle>({ path: `/api/holiday-obstacles/${id}/decision`, method: "POST", type: ContentType.Json, format: "json", body: { approve, comment } });
}
