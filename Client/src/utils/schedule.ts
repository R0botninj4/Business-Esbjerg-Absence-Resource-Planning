import type { Employee, WorkDay } from "../types/employee";
import { formatDate } from "./format";

export const weekdayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function toMinutes(time: string) {
    const [hours, minutes] = time.split(":");
    return Number(hours) * 60 + Number(minutes);
}

export function hoursOfDay(day: WorkDay) {
    if (!day) return 0;
    return (toMinutes(day.to) - toMinutes(day.from)) / 60;
}

export function hoursPerWeek(days: WorkDay[]) {
    let total = 0;
    for (const day of days) {
        total += hoursOfDay(day);
    }
    return total;
}

// The employment type as the API sends it: 1 = full time, 2 = part time, 3 = hourly
export function employmentTypeName(type: number) {
    if (type === 1) return "Full time";
    if (type === 2) return "Part time";
    return "Hourly";
}

export function employmentText(days: WorkDay[], employmentType?: number) {
    const hours = hoursPerWeek(days);
    // A new schedule has no employment type yet, so we guess from the hours
    let type = "Part time";
    if (hours >= 37) type = "Full time";
    if (employmentType !== undefined) type = employmentTypeName(employmentType);
    return type + " - " + hours.toFixed(2) + " h/week";
}

export function scheduleOn(employee: Employee, date: Date): WorkDay[] {
    let days: WorkDay[] = [null, null, null, null, null];
    for (const period of employee.schedules) {
        if (period.validFrom <= date && (!period.validTo || date <= period.validTo)) {
            days = period.days;
        }
    }
    return days;
}

// True when a working day ends before (or at the same time as) it starts
export function hasInvalidDay(days: WorkDay[]) {
    return days.some(day => day !== null && day.from >= day.to);
}

export const defaultFullTime: WorkDay[] = [
    { from: "08:00", to: "15:30" },
    { from: "08:00", to: "15:30" },
    { from: "08:00", to: "15:30" },
    { from: "08:00", to: "15:30" },
    { from: "08:00", to: "15:00" },
];

export const defaultPartTime: WorkDay[] = [
    { from: "09:00", to: "14:00" },
    { from: "09:00", to: "14:00" },
    { from: "09:00", to: "14:00" },
    null,
    null,
];

export function employmentToday(employee: Employee) {
    const today = new Date();
    const first = employee.schedules[0];

    if (first && first.validFrom > today) {
        return "Starts " + formatDate(first.validFrom);
    }
    const current = employee.schedules.find(period => period.validFrom <= today && (!period.validTo || period.validTo >= today));
    if (!current) return "No current schedule";
    return employmentText(current.days, current.employmentType);
}
