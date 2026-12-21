import { useEffect, useState } from "react";
import { Building2, CalendarRange, Users } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { StatusBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { ProtectedImage } from "@/components/ProtectedImage";
import { EventCard } from "@/components/EventCard";
import { formatDate } from "@/lib/format";
import { getMyCohortById, getMyCohorts } from "@/api/cohorts";
import { getEvents } from "@/api/events";
import { StartupApplicantDirectory } from "@/pages/StartupApplicantDirectory";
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
        <StartupApplicantDirectory/>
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
          <CardHeader title="Other Cohort Participants" subtitle={`${cohort.startups.length} other startups in this cohort`}/>
          <CardBody className="space-y-3">
            {cohort.startups.length === 0 && <p className="text-sm text-slate-400">No other startups listed in this cohort yet.</p>}
            {cohort.startups.map((startup, index) => (
              <div key={`${startup.cohort_year}-${startup.startup_name}-${index}`} className="rounded-lg border border-slate-100 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    {startup.logo_url ? (
                      startup.logo_url.startsWith("/startup-logos/") ? (
                        <img src={startup.logo_url} alt={`${startup.startup_name} logo`} className="size-full bg-white object-contain p-1"/>
                      ) : (
                        <ProtectedImage src={startup.logo_url} alt={`${startup.startup_name} logo`} className="size-full bg-white object-contain p-1"/>
                      )
                    ) : <Building2 className="size-8 text-primary-300"/>}
                  </div>
                  <div className="min-w-0">
                    <h3 className="break-words text-sm font-semibold text-slate-800">{startup.startup_name}</h3>
                    <p className="mt-1 text-xs text-slate-500">Cohort {startup.cohort_year || cohort.year}</p>
                    <p className="mt-1 text-xs font-medium text-primary-700">{startup.domain || "Domain not specified"}</p>
                  </div>
                </div>
                <div className="mt-3 border-t border-slate-100 pt-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">About the Product</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">{startup.about_product || "Product information not provided."}</p>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Investor Participation" subtitle={`${cohort.investor_count || cohort.investors.length} investors in this cohort`}/>
          <CardBody className="space-y-3">
            <p className="text-sm text-slate-500">
              Investor identities are private. TRACE coordinates introductions through the approved consent process.
            </p>
          </CardBody>
        </Card>
      </div>

      <StartupApplicantDirectory/>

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
