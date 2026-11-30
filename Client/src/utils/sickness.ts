import type { ObstacleKind, SickDay } from "../types/sicknessReport";

export function totalHours(days: SickDay[]) {
    let total = 0;
    for (const day of days) total += day.hours;
    return total;
}

export function obstacleName(kind: ObstacleKind) {
    if (kind === "sicknessBefore") return "Sickness before holiday";
    if (kind === "sicknessDuring") return "Sickness during holiday";
    if (kind === "parentalLeave") return "Parental leave";
    if (kind === "strike") return "Strike";
    return "Other holiday obstacle";
}
