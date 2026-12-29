import { ArrowRight, CalendarRange, Users } from "lucide-react";
import { Link } from "react-router-dom";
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
    <section className="relative overflow-hidden rounded-[1.75rem] border border-primary-800 bg-gradient-to-br from-primary-700 via-primary-800 to-primary-900 p-5 text-white shadow-lg sm:p-8">
      <div aria-hidden="true" className="absolute -right-12 -top-20 size-72 rounded-full bg-white/10 blur-3xl" />
      <div className="relative">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white"><Users className="size-3.5" /> TRACE Angel X Programme</span>
        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Angel X Cohort</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-primary-100 sm:text-base">Your programme, application review, and cohort details in one place.</p>
          </div>
          <Link to="/startup/investments#introductions" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-primary-200 bg-gradient-to-br from-primary-50 via-primary-100 to-primary-200 px-5 py-3 text-sm font-bold text-primary-900 shadow-sm transition hover:from-white hover:to-primary-100">
            Explore Angel introductions <ArrowRight className="size-4" />
          </Link>
        </div>

        <div className="mt-6 grid items-start gap-4 border-t border-white/20 pt-5 lg:grid-cols-2">
          <section id="evaluation" tabIndex={-1} className="scroll-mt-24 space-y-3">
            <div>
              <h2 className="text-lg font-bold text-white">Application review</h2>
              <p className="mt-1 text-sm text-primary-100">See where your application stands and what comes next.</p>
            </div>
            <StartupEvaluationStatus className="border-primary-200 bg-white text-slate-950" headerClassName="bg-primary-100/70" />
          </section>

          <Card className="overflow-hidden border-primary-200 bg-white text-slate-950 shadow-sm">
            <CardHeader
              className="bg-primary-100/70"
              title={<span className="flex items-center gap-2"><Users className="size-5 text-primary-600" />Your cohort</span>}
              subtitle={loading ? "Loading cohort details…" : cohort?.cohort_name || "Cohort assignment"}
              action={cohort?.status && <StatusBadge status={cohort.status} />}
            />
            <CardBody className="space-y-4">
              {error ? <p role="alert" className="text-sm text-danger-600">{error}</p> : cohort ? <>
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
              </> : !loading && <p className="text-sm text-slate-600">TRACE has not assigned a cohort yet. Your evaluation and startup directory are still available.</p>}
            </CardBody>
          </Card>
        </div>
      </div>
    </section>

    {!!cohort?.startups?.length && <section><h2 className="mb-1 text-xl font-bold tracking-tight">Founder community</h2><p className="mb-4 text-sm text-slate-500">Meet the other startups in your cohort ({cohort.startups.length}).</p><ApplicantGrid startups={cohort.startups} /></section>}
    <section className="mt-8 rounded-3xl border border-primary-100 bg-white p-5 shadow-sm sm:p-7"><StartupDirectory basePath="/startup" /></section>
  </div>;
};
