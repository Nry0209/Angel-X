import { useEffect, useState } from "react";
import { CalendarRange, Users } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { StatusBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { EventCard } from "@/components/EventCard";
import { formatDate } from "@/lib/format";
import { getMyCohortById, getMyCohorts } from "@/api/cohorts";
import { getEvents } from "@/api/events";
export const StartupCohort = () => {
    const [cohort, setCohort] = useState(null);
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        getMyCohorts().then(async (res) => {
            const first = res.data[0];
            if (!first) {
                setLoading(false);
                return;
            }
            const [detail, eventsRes] = await Promise.all([getMyCohortById(first._id), getEvents()]);
            setCohort(detail.data);
            setEvents(eventsRes.data.filter((e) => {
                const cohortId = typeof e.cohort === "string" ? e.cohort : e.cohort?._id;
                return cohortId === first._id;
            }));
            setLoading(false);
        });
    }, []);
    if (loading)
        return <PageLoader />;
    if (!cohort) {
        return (<div>
        <PageHeader title="Angel X Cohort"/>
        <EmptyState icon={<Users className="size-6"/>} title="You're not assigned to a cohort yet" description="TRACE will add you to an Angel X cohort once your application is processed further."/>
      </div>);
    }
    const upcoming = events.filter((e) => e.status === "UPCOMING" || e.status === "ONGOING");
    const completed = events.filter((e) => e.status === "COMPLETED");
    return (<div>
      <PageHeader title={`TRACE Angel X – ${cohort.cohort_name}`} subtitle={cohort.description} action={<StatusBadge status={cohort.status}/>}/>

      <Card className="mb-6">
        <CardHeader title="Program Timeline"/>
        <CardBody className="flex flex-wrap gap-8">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <CalendarRange className="size-4 text-slate-400"/>
            <span>
              {formatDate(cohort.start_date, "d MMM yyyy")} – {formatDate(cohort.end_date, "d MMM yyyy")}
            </span>
          </div>
        </CardBody>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Participating Startups" subtitle={`${cohort.startups.length} startups in this cohort`}/>
          <CardBody className="space-y-3">
            {cohort.startups.length === 0 && <p className="text-sm text-slate-400">No startups listed yet.</p>}
            {cohort.startups.map((s) => (<div key={s._id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
                <span className="text-sm font-medium text-slate-800">{s.startup_name}</span>
                <span className="text-xs text-slate-400">{s.industry}</span>
              </div>))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Investor Network" subtitle={`${cohort.investors.length} investors in this cohort`}/>
          <CardBody className="space-y-3">
            {cohort.investors.length === 0 && <p className="text-sm text-slate-400">No investors listed yet.</p>}
            {cohort.investors.map((inv) => (<div key={inv._id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
                <span className="text-sm font-medium text-slate-800">{inv.full_name}</span>
                <span className="text-xs text-slate-400">{inv.organization}</span>
              </div>))}
          </CardBody>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-base font-semibold text-slate-900">Upcoming Sessions</h2>
        {upcoming.length === 0 ? (<p className="text-sm text-slate-400">No upcoming sessions scheduled for this cohort.</p>) : (<div className="grid gap-4 sm:grid-cols-2">
            {upcoming.map((e) => (<EventCard key={e._id} event={e}/>))}
          </div>)}
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-base font-semibold text-slate-900">Completed Sessions</h2>
        {completed.length === 0 ? (<p className="text-sm text-slate-400">No completed sessions yet.</p>) : (<div className="grid gap-4 sm:grid-cols-2">
            {completed.map((e) => (<EventCard key={e._id} event={e}/>))}
          </div>)}
      </div>
    </div>);
};
