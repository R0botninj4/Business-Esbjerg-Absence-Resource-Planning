import { api } from "./client";

export function getCurrentUser() {
    return api.api.authMeList();
}

export function loginUser(email: string, password: string) {
    return api.api.authLoginCreate({ email, password });
}

export function logoutUser() {
    return api.api.authLogoutCreate();
}
