import { api } from "./client";
import { ContentType } from "./Api";
import type { WorkDay } from "../types/employee";

export type Role = "Employee" | "Accounting" | "Admin";

export type SavedUser = {
    id: string;
    email: string;
    role: Role;
    isActive: boolean;
};

export type SavedEmployment = {
    id: string;
    userId: string;
    type: number;
    startDate: string;
    endDate: string | null;
};

export type NewEmployee = {
    email: string;
    password: string;
    type: number;
    startDate: string;
    endDate: string | null;
    days: WorkDay[];
};

export function getUsers() {
    return api.request<SavedUser[]>({ path: "/api/users", method: "GET", format: "json" });
}

// The login accounts of all employees (id and email)
export function getEmployeeAccounts() {
    return api.request<SavedUser[]>({ path: "/api/employees", method: "GET", format: "json" });
}

export function getEmployments(userId: string) {
    return api.request<SavedEmployment[]>({
        path: `/api/users/${userId}/employments`, method: "GET", format: "json",
    });
}

// Monday to Friday in the format the API uses, e.g. { day: 1, isDayOff: false, startTime: "08:00:00", endTime: "15:30:00" }
export function toApiDays(days: WorkDay[]) {
    // Frontendens liste starter med mandag på plads 0. API'et bruger mandag = 1.
    return days.map((day, index) => ({
        day: index + 1,
        isDayOff: day === null,
        startTime: day ? day.from + ":00" : null,
        endTime: day ? day.to + ":00" : null,
    }));
}

export function createEmployee(employee: NewEmployee) {
    return api.request<SavedUser>({
        path: "/api/employees", method: "POST", type: ContentType.Json, format: "json",
        body: { ...employee, days: toApiDays(employee.days) },
    });
}

export function changeUserEmail(user: SavedUser, email: string) {
    return api.request<void>({
        path: `/api/users/${user.id}`, method: "PUT", type: ContentType.Json, format: "json",
        body: { email, role: user.role },
    });
}

export function deactivateUser(id: string) {
    return api.request<void>({ path: `/api/users/${id}`, method: "DELETE", format: "json" });
}

export function reactivateUser(id: string) {
    return api.request<void>({ path: `/api/users/${id}/reactivate`, method: "POST", format: "json" });
}
