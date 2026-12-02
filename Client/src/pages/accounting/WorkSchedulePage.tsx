import { WorkSchedule } from "../../components/schedule/workSchedule";
import type { HolidayRequest } from "../../types/holidayRequest";

export function WorkSchedulePage({ requests }: { requests: HolidayRequest[] }) {
    return <div>
        <p className="mb-4 text-slate">Saved work schedules with pending and approved holiday.</p>
        <WorkSchedule requests={requests} />
    </div>;
}