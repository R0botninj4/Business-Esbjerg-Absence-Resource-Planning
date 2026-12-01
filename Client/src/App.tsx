import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router";
import { Layout, type NavItem } from "./components/layout";
import { AuthProvider, HomeRedirect, RequireRole, useAuth } from "./components/auth";
import { LoginPage } from "./pages/login/LoginPage";
import { UserMain } from "./pages/user/UserMain";
import { RequestPage } from "./pages/user/RequestPage";
import { UserRequests } from "./pages/user/UserRequests";
import { AdminMain } from "./pages/admin/AdminMain";
import { AdminCalendar } from "./pages/admin/AdminCalendar";
import { Users } from "./pages/admin/Users";
import { AccountingMain } from "./pages/accounting/AccountingMain";
import { EmployeeList } from "./pages/accounting/EmployeeList";
import { EmployeeInfo } from "./pages/accounting/EmployeeInfo";
import { createHolidayRequest, getHolidayRequests, withdrawHolidayRequest, decideHolidayRequest, requestHolidayCancellation, decideHolidayCancellation, type NewHolidayRequest } from "./api/holidayRequests";
import { userError } from "./api/users";
import type { HolidayRequest } from "./types/holidayRequest";
import { WorkSchedulePage } from "./pages/accounting/WorkSchedulePage";

import { CalendarProvider, useCalendar } from "./components/calendarData";
import { EmployeeProvider } from "./components/employeeData";
import { MySchedule } from "./pages/user/MySchedule";
import type { SicknessReport } from "./types/sicknessReport";
import { getObstacles, createObstacle, decideObstacle, type NewObstacle } from "./api/holidayObstacles";
import { HolidayTransfers } from "./components/holidayTransfers";
import { EmployerChanges } from "./pages/accounting/EmployerChanges";

import "./index.css";

const userLinks: NavItem[] = [
    { to: "/user", label: "Overview" },
    { to: "/user/request", label: "Request holiday" },
    { to: "/user/requests", label: "My requests" },
    { to: "/user/schedule", label: "Work schedule" },
    { to: "/user/transfers", label: "Transfers" },
];

const accountingLinks: NavItem[] = [
    { to: "/accounting", label: "Overview" },
    { to: "/accounting/schedule", label: "Work schedule" },
    { to: "/accounting/employees", label: "Employees" },
    { to: "/accounting/transfers", label: "Transfers" },
    { to: "/accounting/employer-changes", label: "Employer changes" },
];

const adminLinks: NavItem[] = [
    { to: "/admin", label: "Rules" },
    { to: "/admin/calendar", label: "Calendar" },
    { to: "/admin/users", label: "Users" },
    { to: "/admin/employees", label: "Work schedules" },
];

export function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <CalendarProvider>
                    <SessionRoutes />
                </CalendarProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}

function SessionRoutes() {
    const { user } = useAuth();
    // A new login gets fresh state, so requests from the last account cannot stay on screen.
    return (
        <AppRoutes
            key={user?.id || "logged-out"}
        />
    );
}

function AppRoutes() {
    const { events, error: calendarError, loading: calendarLoading } = useCalendar();
    const { user } = useAuth();
    const [requests, setRequests] = useState<HolidayRequest[]>([]);
    const [requestsLoading, setRequestsLoading] = useState(false);
    const [requestsError, setRequestsError] = useState("");
    const [sicknessReports, setSicknessReports] = useState<SicknessReport[]>([]);
    const [reportsError, setReportsError] = useState("");
    const [reportsLoading, setReportsLoading] = useState(false);
    const [balanceVersion, setBalanceVersion] = useState(0);

    // The logged-in employee's own sickness reports
    const mySicknessReports = sicknessReports.filter(r => r.employeeId === user?.id);

    useEffect(() => {
        let cancelled = false;
        if (!user || (user.role !== "Employee" && user.role !== "Accounting")) return;
        setReportsLoading(true);
        getObstacles(user)
            .then(saved => { if (!cancelled) setSicknessReports(saved); })
            .catch(error => { if (!cancelled) setReportsError(userError(error)); })
            .finally(() => { if (!cancelled) setReportsLoading(false); });
        return () => { cancelled = true; };
    }, [user?.id]);

    async function reloadReports() {
        if (!user) return;
        setReportsError("");
        try {
            const saved = await getObstacles(user);
            setSicknessReports(saved);
            setRequests(await getHolidayRequests(user.role === "Accounting"));
            setBalanceVersion(current => current + 1);
        } catch (error) {
            setReportsError("The change was saved, but the overview could not reload. " + userError(error));
        }
    }

    async function onReportSickness(input: NewObstacle) {
        await createObstacle(input);
        await reloadReports();
    }

    async function onDecideSickness(id: string, approve: boolean, comment: string) {
        await decideObstacle(id, approve, comment);
        await reloadReports();
    }

    useEffect(() => {
        let cancelled = false;
        if (!user || (user.role !== "Employee" && user.role !== "Accounting")) return;
        setRequestsLoading(true);
        getHolidayRequests(user.role === "Accounting")
            .then(saved => { if (!cancelled) setRequests(saved); })
            .catch(error => { if (!cancelled) setRequestsError(userError(error)); })
            .finally(() => { if (!cancelled) setRequestsLoading(false); });
        return () => { cancelled = true; };
    }, [user?.id]);

    async function addRequest(input: NewHolidayRequest) {
        const saved = await createHolidayRequest(input);
        setRequests(current => [saved, ...current]);
    }

    async function cancelRequest(id: string) {
        const request = requests.find(item => item.id === id);
        if (request?.status === "approved") {
            const saved = await requestHolidayCancellation(id);
            setRequests(current => current.map(item => item.id === id ? saved : item));
            return;
        }
        await withdrawHolidayRequest(id);
        setRequests(current => current.map(request => request.id === id ? { ...request, status: "cancelled" } : request));
    }

    async function decideRequest(id: string, approve: boolean, comment: string) {
        const request = requests.find(item => item.id === id);
        let saved: HolidayRequest;
        if (request?.cancellationStatus === "pending") {
            saved = await decideHolidayCancellation(id, approve, comment);
        } else {
            saved = await decideHolidayRequest(id, approve, comment);
        }
        setRequests(current => current.map(request => request.id === id ? saved : request));
    }

    async function reloadEmployerChange(saved: HolidayRequest) {
        // Keep the form mounted on read failure so retry only reloads the saved change.
        const refreshed = await getHolidayRequests(true);
        if (!refreshed.some(request => request.id === saved.id)) throw new Error("The saved change is not available in the overview yet. Try reloading.");
        setRequests(refreshed);
        setBalanceVersion(current => current + 1);
        setRequestsError("");
    }
    return (
        <>
            {requestsLoading && <p role="status" className="p-4">Loading requests...</p>}
            {requestsError && <p role="alert" className="p-4 text-red-600">{requestsError} Reload the page to try again.</p>}
            {reportsLoading && <p role="status" className="p-4">Loading saved reports...</p>}
            {reportsError && <p role="alert" className="p-4 text-red-600">{reportsError} Reload the page to try again.</p>}
            {user && calendarError && <p role="alert" className="p-4 text-red-600">Calendar unavailable: {calendarError}</p>}
            {user && calendarLoading && <p role="status" className="p-4">Loading calendar...</p>}
            <Routes>
                <Route path="/" element={<HomeRedirect />} />
                <Route path="/login" element={<LoginPage />} />

                <Route path="/user" element={<RequireRole role="Employee"><Layout links={userLinks} /></RequireRole>}>
                    <Route index element={<UserMain key={balanceVersion} requests={requests} onCancel={cancelRequest} events={events} sicknessReports={mySicknessReports} />} />
                    <Route path="request" element={<RequestPage requests={requests} onAdd={addRequest} onCancel={cancelRequest} events={events} sicknessReports={mySicknessReports} onReportSickness={onReportSickness} />} />
                    <Route path="requests" element={<UserRequests requests={requests} onCancel={cancelRequest} />} />
                    <Route path="schedule" element={<MySchedule key={user?.id} events={events} requests={requests} />} />
                    <Route path="transfers" element={<HolidayTransfers />} />
                </Route>

                <Route path="/admin" element={<RequireRole role="Admin"><Layout links={adminLinks} /></RequireRole>}>
                    <Route index element={<AdminMain />} />
                    <Route path="calendar" element={<AdminCalendar />} />
                    <Route path="users" element={<Users />} />
                    <Route path="employees" element={<EmployeeProvider><EmployeeList /></EmployeeProvider>} />
                    <Route path="employees/:id" element={<EmployeeProvider><EmployeeInfo events={events} /></EmployeeProvider>} />
                </Route>

                <Route path="/accounting" element={<RequireRole role="Accounting"><Layout links={accountingLinks} /></RequireRole>}>
                    <Route path="employer-changes" element={requestsLoading || reportsLoading ? <p role="status">Loading holiday and obstacle history...</p> : requestsError || reportsError ? <p role="alert">Holiday changes are unavailable until requests and obstacles have loaded. Reload the page to try again.</p> : <EmployerChanges requests={requests} reports={sicknessReports} onChanged={reloadEmployerChange} />} />
                    <Route index element={<EmployeeProvider><AccountingMain requests={requests} events={events} onDecide={decideRequest} sicknessReports={sicknessReports} onDecideSickness={onDecideSickness} /></EmployeeProvider>} />
                    <Route path="employees" element={<EmployeeProvider><EmployeeList /></EmployeeProvider>} />
                    <Route path="schedule" element={<EmployeeProvider><WorkSchedulePage events={events} requests={requests} /></EmployeeProvider>} />
                    <Route path="transfers" element={<HolidayTransfers />} />
                    <Route path="employees/:id" element={<EmployeeProvider><EmployeeInfo events={events} requests={requests} /></EmployeeProvider>} />
                </Route>
            </Routes>
        </>
    );
}

export default App;
