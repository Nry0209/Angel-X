import { CalendarRange, Layers, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge } from "@/components/Badge";
import { Spinner } from "@/components/Spinner";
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
  return (
    <div>
      <PageHeader title="Angel X Cohort" subtitle="Review your application, check programme dates and meet other founders." />
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          {loading ? <Spinner /> : error ? <p role="alert">{error}</p> : <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold">
                <Layers className="size-5 shrink-0 text-primary-600" />{cohort?.cohort_name || "Cohort assignment"}
              </h2>
              {cohort?.status && <StatusBadge status={cohort.status} />}
            </div>
            {!cohort ? (
              <p className="mt-3 text-sm text-slate-600">TRACE hasn’t assigned you to a cohort yet. You can still check your evaluation and browse the directory below.</p>
            ) : <>
              {cohort.description && <p className="mt-2 text-sm text-slate-600">{cohort.description}</p>}
              <div className="my-4 flex flex-wrap gap-4 rounded-xl bg-primary-50 p-3 text-sm font-medium text-primary-800">
                <span className="flex items-center gap-2"><CalendarRange className="size-4" />{formatDate(cohort.start_date)} – {formatDate(cohort.end_date)}</span>
                <span className="flex items-center gap-2"><Users className="size-4" />{cohort.investor_count ?? cohort.investors?.length ?? 0} Angels</span>
              </div>
              <p className="text-sm text-slate-600">TRACE keeps Angel identities private and coordinates <Link className="font-semibold text-primary-700 hover:underline" to="/startup/investments#introductions">Angel introductions</Link> with consent.</p>
            </>}
          </>}
        </section>
        {cohort?.startups?.length === 1 && (
          <section>
            <h2 className="mb-3 text-lg font-bold">Other Cohort Participants</h2>
            <ApplicantGrid startups={cohort.startups} />
          </section>
        )}
        </div>
        <section id="evaluation" tabIndex={-1} className="min-w-0">
          <StartupEvaluationStatus />
        </section>
      </div>
      {cohort?.startups?.length > 1 && (
        <section className="mt-6">
          <h2 className="mb-4 text-xl font-bold tracking-tight">Other Cohort Participants ({cohort.startups.length})</h2>
          <ApplicantGrid startups={cohort.startups} />
        </section>
      )}
      <section className="mt-6">
        <h2 className="mb-1 text-xl font-bold tracking-tight text-slate-900">Angel X Curated Startups</h2>
        <p className="mb-4 text-sm text-slate-500">Browse selected startups across Angel X cohort years, including the 2026 cohort.</p>
        <StartupDirectory basePath="/startup" />
      </section>
    </div>
  );
};
