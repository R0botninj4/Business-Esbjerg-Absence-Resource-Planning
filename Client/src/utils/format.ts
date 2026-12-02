import type { HolidayType } from "../types/holidayRequest";
import { parseDate } from "./dates";

// Every employee uses their organisation email
export const emailDomain = "@businessesbjerg.com";

// "jeppe@businessesbjerg.com" is shown as "jeppe"
export function displayName(email: string) {
    if (email.toLowerCase().endsWith(emailDomain)) {
        return email.slice(0, -emailDomain.length);
    }
    return email;
}

// Danish date (day.month.year), e.g. "02.12.2026"
export function formatDate(date: Date | null) {
    if (!date) return "-";
    return date.toLocaleDateString("da-DK", { day: "2-digit", month: "2-digit", year: "numeric" });
}

// The same, for a date from the API, e.g. "2026-12-02" is shown as "02.12.2026"
export function formatDateText(text: string | null | undefined) {
    if (!text) return "-";
    return formatDate(parseDate(text));
}

// Danish date and 24-hour time, e.g. "02.12.2026 14:05"
export function formatDateTime(date: Date) {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return formatDate(date) + " " + hours + ":" + minutes;
}

// Hours with two decimals, e.g. "7.50 h".
// Number() is used because the API sometimes sends numbers as text.
export function formatHours(hours: number | string | undefined) {
    if (hours === undefined) return "-";
    return Number(hours).toFixed(2) + " h";
}

// The holiday account as the API sends it: 1 = week 1–5, 2 = week 6
export function accountName(account: number | undefined) {
    return account === 1 ? "Week 1–5" : "Week 6";
}

export function holidayTypeName(holidayType: HolidayType) {
    return holidayType === "week6" ? "Week 6" : "Week 1–5";
}
