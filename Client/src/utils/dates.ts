// The date format the API uses, e.g. "2026-12-02"
export function dateText(date: Date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return date.getFullYear() + "-" + month + "-" + day;
}

// Reads a date from the API, e.g. "2026-12-02", as midnight in local time.
// Without "T00:00" JavaScript reads it as UTC, which can move it to the day before.
export function parseDate(text: string) {
    return new Date(text + "T00:00");
}

export function weekdayIndex(date: Date) {
    let index = date.getDay() - 1;
    if (index === -1) index = 6;
    return index;
}

export function startOfWeek(date: Date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() - weekdayIndex(date));
}

export function weekNumber(date: Date) {
    const thursday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - weekdayIndex(date) + 3);
    const firstOfJanuary = new Date(thursday.getFullYear(), 0, 1);
    const daysSince = Math.round((thursday.getTime() - firstOfJanuary.getTime()) / (24 * 60 * 60 * 1000));
    return Math.floor(daysSince / 7) + 1;
}

export function mondayOfWeek(year: number, week: number) {
    const week1Monday = startOfWeek(new Date(year, 0, 4));
    return new Date(week1Monday.getFullYear(), week1Monday.getMonth(), week1Monday.getDate() + (week - 1) * 7);
}

export function weekYear(date: Date) {
    const thursday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - weekdayIndex(date) + 3);
    return thursday.getFullYear();
}
