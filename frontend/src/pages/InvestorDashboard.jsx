import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Building2, CalendarDays, Handshake, Wallet } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { StartupCard } from "@/components/StartupCard";
import { getMyProfile } from "@/api/profile";
import { getEvents } from "@/api/events";
import { getStartupDirectory } from "@/api/startups";
import { getMyInvestments } from "@/api/investments";
import { getMyConnections } from "@/api/connections";
export const InvestorDashboard = () => {
    const [investor, setInvestor] = useState(null);
    const [startups, setStartups] = useState([]);
    const [availableStartupCount, setAvailableStartupCount] = useState(0);
    const [events, setEvents] = useState([]);
    const [investments, setInvestments] = useState([]);
    const [pendingRequests, setPendingRequests] = useState(0);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        Promise.all([
            getMyProfile(),
            getStartupDirectory({ category: "ANGEL_X_CURATED" }),
            getEvents("UPCOMING"),
            getMyInvestments(),
            getMyConnections(),
        ])
            .then(([profileRes, startupsRes, eventsRes, investmentsRes, connectionsRes]) => {
            setInvestor(profileRes.data);
            setStartups(startupsRes.data.slice(0, 6));
            setAvailableStartupCount(startupsRes.pagination?.total ?? startupsRes.data.length);
            setEvents(eventsRes.data);
            setInvestments(investmentsRes.data);
            setPendingRequests(connectionsRes.data.filter((c) =>
                ["PENDING", "UNDER_REVIEW", "STARTUP_CONSENT_PENDING"].includes(c.status)
            ).length);
        })
            .finally(() => setLoading(false));
    }, []);
    if (loading)
        return <PageLoader />;
    const activeInvestments = investments.filter((i) => i.investment_stage === "ACTIVE").length;
    return (<div>
      <PageHeader title={`Welcome, ${investor?.full_name || "Investor"}`} subtitle="Here's what's new across TRACE Angel X."/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Available Startups" value={availableStartupCount} icon={<Building2 className="size-5"/>}/>
        <StatCard label="Upcoming Events" value={events.length} icon={<CalendarDays className="size-5"/>}/>
        <StatCard label="Active Investments" value={activeInvestments} icon={<Wallet className="size-5"/>}/>
        <StatCard label="Pending Requests" value={pendingRequests} icon={<Handshake className="size-5"/>}/>
      </div>

      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Featured Startups</h2>
          <Link to="/investor/startups" className="text-sm font-medium text-primary-700 hover:text-primary-800">
            View all
          </Link>
        </div>
        {startups.length === 0 ? (<EmptyState icon={<Building2 className="size-6"/>} title="No startups available yet"/>) : (<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {startups.map((s) => (<StartupCard key={s._id} startup={s} viewPath={`/investor/startups/${s._id}?category=ANGEL_X_CURATED`}/>))}
          </div>)}
      </div>
    </div>);
};
