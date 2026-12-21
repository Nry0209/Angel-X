import { Building2 } from "lucide-react";
import { MemberHome, SectionHeading } from "@/components/MemberHome";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { StartupCard } from "@/components/StartupCard";
import { getStartupDirectory } from "@/api/startups";
import { getMyConnections } from "@/api/connections";
import { useFetch } from "@/hooks/useFetch";

export const InvestorDashboard = () => {
  const directory = useFetch(() => getStartupDirectory({ category: "ANGEL_X_CURATED" }));
  const connections = useFetch(getMyConnections);
  const pending = connections.data?.data.filter(c =>
    ["PENDING", "UNDER_REVIEW", "STARTUP_CONSENT_PENDING"].includes(c.status)
  ).length;
  const startups = directory.data?.data || [];
  return (
    <MemberHome pending={pending ?? "—"} startupCount={directory.data?.pagination?.total ?? directory.data?.data.length}>
      <section id="startups" tabIndex={-1} className="w-full border-b border-slate-200/70 bg-white py-10 sm:py-14 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:flex-col lg:justify-center">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading title="Featured Startups" to="/investor/startups" action="View all" />
          {directory.loading ? <Spinner /> : directory.error ? <p role="alert">{directory.error}</p> :
            startups.length === 0 ? <EmptyState icon={<Building2 className="size-6" />} title="No startups available yet" /> :
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {startups.slice(0, 6).map(s => <StartupCard key={s._id} startup={s} viewPath={"/investor/startups/" + s._id + "?category=ANGEL_X_CURATED"} />)}
            </div>}
        </div>
      </section>
    </MemberHome>
  );
};
