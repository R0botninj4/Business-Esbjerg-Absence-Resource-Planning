import { api } from "./client";
import { ContentType } from "./Api";

export type Transfer = {
    id: string; userId: string; account: number; earningStart: string; earningEnd: string;
    sourceUsageStart: string; sourceUsageEnd: string; targetUsageStart: string; targetUsageEnd: string;
    deadline: string; hours: number; days: number; status: string; agreementReference: string;
    comment: string; createdAt: string;
};

export type TransferOptions = {
    allowTransfer: boolean; maximumTransferDays: number;
    sources: { accrualDayId: string; account: number; earningStart: string; earningEnd: string; usageEnd: string; remainingHours: number }[];
};

export function getTransfers() {
    return api.request<Transfer[]>({ path: "/api/holiday-transfers", method: "GET", format: "json" });
}

export function getTransferOptions() {
    return api.request<TransferOptions>({ path: "/api/holiday-transfers/options", method: "GET", format: "json" });
}

export function createTransfer(operationId: string, accrualDayId: string, hours: number) {
    return api.request<Transfer>({ path: "/api/holiday-transfers", method: "POST", type: ContentType.Json, format: "json", body: { operationId, accrualDayId, hours } });
}

export function decideTransfer(id: string, approve: boolean, agreementReference: string, comment: string) {
    return api.request<Transfer>({ path: `/api/holiday-transfers/${id}/decision`, method: "POST", type: ContentType.Json, format: "json", body: { approve, agreementReference, comment } });
}
