import { ArrowRight, CalendarRange, CheckCircle2, Sparkles, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/Badge";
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
    <section className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-primary-950 via-primary-800 to-slate-900 p-6 text-white shadow-lg sm:p-9">
      <div aria-hidden="true" className="absolute -right-12 -top-20 size-72 rounded-full bg-primary-400/15 blur-3xl" />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-primary-100"><Sparkles className="size-3.5" /> TRACE Angel X Programme</span>
          {loading ? <p className="mt-5 text-sm text-white/70">Loading your cohort details…</p> : error ? <p role="alert" className="mt-5 text-sm text-red-100">{error}</p> : <>
            <div className="mt-4 flex flex-wrap items-center gap-3"><h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{cohort?.cohort_name || "Your founder journey starts here"}</h2>{cohort?.status && <StatusBadge status={cohort.status} />}</div>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/75 sm:text-base">{cohort?.description || "Track your application, connect with fellow founders, and explore Angel X curated startups and programme updates."}</p>
          </>}
        </div>
        <Link to="/startup/investments#introductions" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-primary-800 shadow-sm transition hover:bg-primary-50">Explore Angel introductions <ArrowRight className="size-4" /></Link>
      </div>
      <div className="relative mt-7 grid gap-3 border-t border-white/15 pt-5 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4"><span className="grid size-11 place-items-center rounded-xl bg-white/10"><CalendarRange className="size-5 text-primary-200" /></span><div><p className="text-xs font-medium text-white/60">Programme dates</p><p className="mt-1 text-sm font-semibold">{cohort ? `${formatDate(cohort.start_date)} – ${formatDate(cohort.end_date)}` : "Updates will appear here"}</p></div></div>
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-4"><span className="grid size-11 place-items-center rounded-xl bg-white/10"><Users className="size-5 text-primary-200" /></span><div><p className="text-xs font-medium text-white/60">Angel network</p><p className="mt-1 text-sm font-semibold">{cohort ? `${cohort.investor_count ?? cohort.investors?.length ?? 0} participating Angels` : "Introductions coordinated with consent"}</p></div></div>
      </div>
    </section>
    {!cohort && !loading && !error && <div className="flex items-start gap-3 rounded-2xl border border-primary-100 bg-white p-5 text-sm text-slate-600"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary-600" /><p>TRACE has not assigned a cohort yet. Your evaluation status and curated startup directory are still available below.</p></div>}
    <section id="evaluation" tabIndex={-1} className="scroll-mt-24"><div className="mb-3"><h2 className="text-xl font-bold tracking-tight text-slate-950">Application &amp; evaluation</h2><p className="mt-1 text-sm text-slate-500">See where your application stands and what comes next.</p></div><StartupEvaluationStatus /></section>
    {!!cohort?.startups?.length && <section><h2 className="mb-1 text-xl font-bold tracking-tight">Founder community</h2><p className="mb-4 text-sm text-slate-500">Meet the other startups in your cohort ({cohort.startups.length}).</p><ApplicantGrid startups={cohort.startups} /></section>}
    <section className="mt-8 rounded-3xl border border-primary-100 bg-white p-5 shadow-sm sm:p-7"><div className="mb-5"><h2 className="text-xl font-bold tracking-tight text-slate-900">Explore the Angel X network</h2><p className="mt-1 text-sm text-slate-500">Discover selected startups across Angel X cohort years and learn what founders are building.</p></div><StartupDirectory basePath="/startup" /></section>
  </div>;
};
