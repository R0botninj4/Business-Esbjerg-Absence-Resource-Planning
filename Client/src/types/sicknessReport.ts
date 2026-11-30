export type SicknessStatus = "pending" | "approved" | "declined";
export type ObstacleKind = "sicknessBefore" | "sicknessDuring" | "parentalLeave" | "strike" | "other";

export type SickDay = {
    date: Date;
    hours: number;
    isWaitingDay: boolean;
    refundedHours: number;
    waitingDays: number;
};

export type SicknessReport = {
    id: string;
    requestId: string | null;
    employeeId: string;
    employeeName: string;
    kind: ObstacleKind;
    start: Date;
    end: Date;
    sickDays: SickDay[];
    documentationReference: string;
    createdAt: Date;
    status: SicknessStatus;
    refundedHours: number;
    comment: string;
};
