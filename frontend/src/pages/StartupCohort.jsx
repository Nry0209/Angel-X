import { ArrowRight, CalendarRange, CheckCircle2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/Badge";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { useFetch } from "@/hooks/useFetch";
import { formatDate } from "@/lib/format";
import { getMyCohortById, getMyCohorts } from "@/api/cohorts";
import { ApplicantGrid } from "./StartupApplicantDirectory";
import { StartupDirectory } from "./StartupDirectory";
import { StartupEvaluationStatus } from "./StartupEvaluationStatus";

const loadCohort = async () => {
  const { data } = await getMyCohorts();
  if (!data.length) return null;
  return (await getMyCohortById(data[0]._id)).data;
};

export const StartupCohort = () => {
  const { data: cohort, loading, error } = useFetch(loadCohort);
  return <div className="space-y-7 pb-8">
    <PageHeader title="Angel X Cohort" subtitle="Your programme, founder community, and investor introductions in one place." />

    <div className={cohort ? "grid gap-5 lg:grid-cols-2" : ""}>
      <section id="evaluation" tabIndex={-1} className="scroll-mt-24">
        <div className="mb-3">
          <h2 className="text-xl font-bold tracking-tight text-slate-950">Application review</h2>
          <p className="mt-1 text-sm text-slate-500">See where your application stands and what comes next.</p>
        </div>
        <StartupEvaluationStatus />
      </section>

      {cohort && <Card>
        <CardHeader
          title={<span className="flex items-center gap-2"><Users className="size-5 text-primary-600" />Your cohort</span>}
          subtitle={cohort.cohort_name}
          action={cohort.status && <StatusBadge status={cohort.status} />}
        />
        <CardBody className="space-y-4">
          {cohort.description && <p className="text-sm leading-relaxed text-slate-600">{cohort.description}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <CalendarRange className="size-5 shrink-0 text-primary-600" />
              <div>
                <p className="text-xs text-slate-500">Programme dates</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-800">{formatDate(cohort.start_date)} – {formatDate(cohort.end_date)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <Users className="size-5 shrink-0 text-primary-600" />
              <div>
                <p className="text-xs text-slate-500">Angel network</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-800">{cohort.investor_count ?? cohort.investors?.length ?? 0} participating Angels</p>
              </div>
            </div>
          </div>
          <Link to="/startup/investments#introductions" className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 hover:text-primary-900">
            Explore Angel introductions <ArrowRight className="size-4" />
          </Link>
        </CardBody>
      </Card>}
    </div>

    {error && <p role="alert" className="text-sm text-danger-600">{error}</p>}
    {!cohort && !loading && !error && <div className="flex items-start gap-3 rounded-2xl border border-primary-100 bg-white p-5 text-sm text-slate-600"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary-600" /><p>TRACE has not assigned a cohort yet. Your evaluation status and curated startup directory are still available below.</p></div>}
    {!!cohort?.startups?.length && <section><h2 className="mb-1 text-xl font-bold tracking-tight">Founder community</h2><p className="mb-4 text-sm text-slate-500">Meet the other startups in your cohort ({cohort.startups.length}).</p><ApplicantGrid startups={cohort.startups} /></section>}
    <section className="mt-8 rounded-3xl border border-primary-100 bg-white p-5 shadow-sm sm:p-7"><div className="mb-5"><h2 className="text-xl font-bold tracking-tight text-slate-900">Explore the Angel X network</h2><p className="mt-1 text-sm text-slate-500">Discover selected startups across Angel X cohort years and learn what founders are building.</p></div><StartupDirectory basePath="/startup" /></section>
  </div>;
};
