import { useEffect, useState } from "react";
import { Building2, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import { SearchInput } from "@/components/SearchInput";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { StartupCard } from "@/components/StartupCard";
import { getStartupDirectory } from "@/api/startups";
import { Button } from "@/components/Button";
import { Select } from "@/components/Select";
import { industryDomains } from "@/data/registrationOptions";

const investmentRanges = [
    { label: "Under LKR 3 million", value: "UNDER_3M" },
    { label: "LKR 3–5 million", value: "3_5M" },
    { label: "LKR 5–10 million", value: "5_10M" },
    { label: "LKR 10–30 million", value: "10_30M" },
    { label: "Above LKR 30 million", value: "ABOVE_30M" },
];

export const StartupDirectory = () => {
    const [startups, setStartups] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [industry, setIndustry] = useState("");
    const [investmentRange, setInvestmentRange] = useState("");

    useEffect(() => {
        let cancelled = false;
        setLoading(true);
        getStartupDirectory({
            category: "ANGEL_X_CURATED",
            search: search || undefined,
            industry: industry || undefined,
            investment_range: investmentRange || undefined,
            page: pagination.page,
            limit: 12,
        })
            .then((res) => {
                if (cancelled) return;
                setStartups(res.data || []);
                setPagination((current) => ({ ...current, ...(res.pagination || {}) }));
            })
            .catch((error) => {
                if (!cancelled) toast.error(error.response?.data?.message || "Unable to load the startup directory");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, [search, industry, investmentRange, pagination.page]);

    return (
      <div>
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-800">
            <Building2 className="size-3.5"/> Angel X Cohorts
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Curated Startups
          </h1>
          <p className="mt-2.5 max-w-xl text-base text-slate-600">
            Explore final investor-pitch participants from Angel X cohorts.
          </p>
        </div>

        <div className="mb-6 flex flex-wrap gap-2" aria-label="Startup directory links">
          <span className="inline-flex h-10 items-center rounded-lg bg-primary-700 px-4 text-sm font-medium text-white">
            Angel X Curated
          </span>
          <a
            href="https://github.com/Nry0209/TRACE-Startups"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-primary-800 transition-colors hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700"
          >
            All TRACE Network Startups
            <ExternalLink className="size-4"/>
          </a>
        </div>

        <p className="mb-5 text-sm text-slate-500">
          Final investor-pitch participants across Angel X cohorts. Selection does not mean an investment has been made.
        </p>

        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_minmax(190px,0.8fr)_minmax(190px,0.8fr)]">
          <SearchInput
            value={search}
            onChange={(value) => { setSearch(value); setPagination((current) => ({ ...current, page: 1 })); }}
            placeholder="Search name or product"
            className="w-full max-w-none"
          />
          <Select
            label="Domain"
            value={industry}
            onChange={(event) => {
              setIndustry(event.target.value);
              setPagination((current) => ({ ...current, page: 1 }));
            }}
            options={[
              { label: "All domains", value: "" },
              ...industryDomains.map((domain) => ({ label: domain, value: domain })),
            ]}
          />
          <Select
            label="Investment sought"
            value={investmentRange}
            hint="Amounts use LKR; filtered results require a disclosed investment amount."
            onChange={(event) => {
              setInvestmentRange(event.target.value);
              setPagination((current) => ({ ...current, page: 1 }));
            }}
            options={[
              { label: "Any amount", value: "" },
              ...investmentRanges,
            ]}
          />
        </div>

        {loading ? <PageLoader/> : startups.length === 0 ? (
          <EmptyState icon={<Building2 className="size-6"/>} title="No authorised startups found" description="Try another search or filter, or check back as TRACE authorises more profiles."/>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {startups.map((startup) => (
                <StartupCard
                  key={startup._id}
                  startup={startup}
                  viewPath={`/investor/startups/${startup._id}?category=ANGEL_X_CURATED`}
                />
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between">
              <span className="text-sm text-slate-500">{pagination.total || 0} startups</span>
              <div className="flex items-center gap-2">
                <Button variant="secondary" disabled={pagination.page <= 1} onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))}>
                  <ChevronLeft className="size-4"/> Previous
                </Button>
                <span className="text-sm text-slate-500">Page {pagination.page} of {pagination.pages || 1}</span>
                <Button variant="secondary" disabled={pagination.page >= (pagination.pages || 1)} onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))}>
                  Next <ChevronRight className="size-4"/>
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    );
};
