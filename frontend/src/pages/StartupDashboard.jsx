import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Handshake, Layers, Wallet } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { EventCard } from "@/components/EventCard";
import { StatusBadge } from "@/components/Badge";
import { formatCurrency, formatDate, timeAgo } from "@/lib/format";
import { getMyProfile } from "@/api/profile";
import { getEvents } from "@/api/events";
import { getMyCohorts } from "@/api/cohorts";
import { getMyInvestments } from "@/api/investments";
import { getMyConnections } from "@/api/connections";
import { getMyNotifications } from "@/api/notifications";
export const StartupDashboard = () => {
    const [startup, setStartup] = useState(null);
    const [cohort, setCohort] = useState(null);
    const [events, setEvents] = useState([]);
    const [investments, setInvestments] = useState([]);
    const [pendingRequests, setPendingRequests] = useState(0);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        Promise.all([
            getMyProfile(),
            getEvents("UPCOMING"),
            getMyCohorts(),
            getMyInvestments(),
            getMyConnections(),
            getMyNotifications(),
        ])
            .then(([profileRes, eventsRes, cohortsRes, investmentsRes, connectionsRes, notificationsRes]) => {
            setStartup(profileRes.data);
            setEvents(eventsRes.data.slice(0, 3));
            setCohort(cohortsRes.data[0] || null);
            setInvestments(investmentsRes.data);
            setPendingRequests(connectionsRes.data.filter((c) => c.status === "PENDING").length);
            setNotifications(notificationsRes.data.slice(0, 5));
        })
            .finally(() => setLoading(false));
    }, []);
    if (loading)
        return <PageLoader />;
    const totalInvestment = investments
        .filter((i) => ["ACTIVE", "COMPLETED"].includes(i.investment_stage))
        .reduce((sum, i) => sum + (i.amount || 0), 0);
    const uniqueInvestors = new Set(investments.map((i) => (typeof i.investor === "string" ? i.investor : i.investor._id))).size;
    const latestStage = investments[0]?.investment_stage;
    return (<div>
      <PageHeader title={`Good day, ${startup?.startup_name || "there"}`} subtitle="Here's what's happening with your TRACE Angel X journey."/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Current Cohort" value={cohort ? cohort.cohort_name : "Not assigned"} icon={<Layers className="size-5"/>}/>
        <StatCard label="Upcoming Events" value={events.length} icon={<CalendarDays className="size-5"/>}/>
        <StatCard label="Investment Status" value={latestStage ? <StatusBadge status={latestStage}/> : "No records yet"} icon={<Wallet className="size-5"/>}/>
        <StatCard label="Pending Requests" value={pendingRequests} icon={<Handshake className="size-5"/>}/>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Upcoming Events</h2>
            <Link to="/startup/events" className="text-sm font-medium text-primary-700 hover:text-primary-800">
              View all
            </Link>
          </div>
          {events.length === 0 ? (<EmptyState title="No upcoming events" description="TRACE Angel X sessions will appear here once scheduled."/>) : (<div className="grid gap-4 sm:grid-cols-2">
              {events.map((event) => (<EventCard key={event._id} event={event}/>))}
            </div>)}

          <div className="mt-8">
            <h2 className="mb-3 text-base font-semibold text-slate-900">My Investment Summary</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard label="Total Investment Received" value={formatCurrency(totalInvestment)}/>
              <StatCard label="Number of Investors" value={uniqueInvestors}/>
              <StatCard label="Current Status" value={latestStage ? <StatusBadge status={latestStage}/> : "—"}/>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Notifications</h2>
            <Link to="/startup/notifications" className="text-sm font-medium text-primary-700 hover:text-primary-800">
              View all
            </Link>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white">
            {notifications.length === 0 ? (<p className="p-6 text-center text-sm text-slate-400">No notifications yet.</p>) : (notifications.map((n) => (<div key={n._id} className="border-b border-slate-50 p-4 last:border-0">
                  <p className="text-sm font-medium text-slate-800">{n.title}</p>
                  {n.message && <p className="mt-0.5 text-xs text-slate-500">{n.message}</p>}
                  <p className="mt-1 text-[11px] text-slate-400">{timeAgo(n.createdAt)}</p>
                </div>)))}
          </div>
        </div>
      </div>

      {startup?.createdAt && (<p className="mt-6 text-center text-xs text-slate-400">Member since {formatDate(startup.createdAt)}</p>)}
    </div>);
};
