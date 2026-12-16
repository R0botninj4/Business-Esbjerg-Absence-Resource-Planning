import { Link } from "react-router";
import { InfoBox } from "../../components/layout/infoBox";
import { RequestCard } from "../../components/requests/requestCard";
import { PostedBalance } from "../../components/balance/postedBalance";
import { FutureBalance } from "../../components/balance/futureBalance";
import { useAuth } from "../../context/auth";
import type { HolidayRequest } from "../../types/holidayRequest";
import type { CalendarEvent } from "../../types/calendarEvent";
import type { SicknessReport } from "../../types/sicknessReport";
import { SicknessList } from "../../components/sickness/sicknessList";
import { HolidayPeriods } from "../../components/balance/holidayPeriods";
import { MainHoliday } from "../../components/requests/mainHoliday";

type Props = {
    requests: HolidayRequest[];
    onCancel: (id: string) => Promise<void>;
    events: CalendarEvent[];
    sicknessReports: SicknessReport[];
};

export function UserMain({ requests, onCancel, events, sicknessReports }: Props) {
    const { user } = useAuth();
    const latest = [...requests]
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 5);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const comingDaysOff = events
        .filter(event => event.type !== "info" && event.date >= today)
        .sort((a, b) => a.date.getTime() - b.date.getTime())
        .slice(0, 5);
    

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl">Overview</h1>
                <Link
                    to="/user/request"
                    className="bg-orange-light text-white font-semibold px-6 py-3 rounded hover:bg-orange"
                >
                    + Request holiday
                </Link>
            </div>

            <div className="mb-6 bg-white border border-line rounded p-6">
                {user && <PostedBalance userId={user.id} />}
            </div>
            
            {/* min-h reserves space while the holiday periods load, so the boxes below don't jump */}
            <div className="mb-6 bg-white border border-line rounded p-6 min-h-80">
                {user && <HolidayPeriods key={user.id} userId={user.id} />}
            </div>
            
            <div className="mb-6 bg-white border border-line rounded p-6">
                {user && <FutureBalance key={user.id} userId={user.id} />}
            </div>
            
            {/* Info boxes */}
            <div className="grid grid-cols-3 gap-6 mb-8">
                <InfoBox title="Main holiday (hovedferie)">
                    <MainHoliday requests={requests} />
                </InfoBox>

                <InfoBox title="Coming days off – never deducted">
                    {comingDaysOff.map(event => (
                        <div key={event.title} className="flex justify-between py-1">
                            <span>{event.date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span>
                            <span className="text-slate">{event.title}</span>
                        </div>
                    ))}
                </InfoBox>

                <InfoBox title="Ill before or during holiday?">
                    <p className="text-slate mb-3">
                        If you are sick on days you have booked holiday, report it. Accounting checks it and can give the hours back.
                    </p>
                    <SicknessList reports={sicknessReports} />
                    <Link to="/user/request?mode=sickness" className="block mt-3 font-semibold hover:text-orange">
                        Report sickness →
                    </Link>
                </InfoBox>
            </div>

            {/* Requests latest */}
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl">My requests</h2>
                <Link to="/user/requests" className="font-semibold hover:text-orange">
                    See all →
                </Link>
            </div>

            {latest.length === 0 ? (
                <p className="text-slate">No requests yet</p>
            ) : (
                <div className="grid grid-cols-5 gap-4">
                    {latest.map(request => (
                        <RequestCard key={request.id} request={request} onCancel={onCancel} />
                    ))}
                </div>
            )}
        </div>
    );
}
