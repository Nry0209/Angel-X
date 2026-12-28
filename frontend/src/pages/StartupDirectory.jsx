import { useEffect, useState } from "react";
import {
    Building2,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    Layers,
    Search,
    SlidersHorizontal,
    Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { SearchInput } from "@/components/SearchInput";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { StartupCard } from "@/components/StartupCard";
import { getStartupDirectory } from "@/api/startups";
import { Select } from "@/components/Select";
import { industryDomains } from "@/data/registrationOptions";
import { getCuratedStartupLogo } from "@/data/curatedStartupLogos";
import { ProtectedImage } from "@/components/ProtectedImage";

const investmentRanges = [
    { label: "Under LKR 3 million", value: "UNDER_3M" },
    { label: "LKR 3–5 million", value: "3_5M" },
    { label: "LKR 5–10 million", value: "5_10M" },
    { label: "LKR 10–30 million", value: "10_30M" },
    { label: "Above LKR 30 million", value: "ABOVE_30M" },
];

const StatTile = ({ icon: Icon, label, value }) => (
    <div className="relative flex items-center gap-4 overflow-hidden rounded-2xl border border-primary-100/90 bg-white px-5 py-5 shadow-xs transition hover:border-primary-200 hover:shadow-sm">
        <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-50 text-primary-700 ring-1 ring-primary-100">
            <Icon className="size-5" />
        </span>
        <div className="relative z-10 min-w-0">
            <p className="text-xs font-medium text-slate-600 sm:text-sm">{label}</p>
            <p className="mt-0.5 text-2xl font-extrabold tracking-tight text-primary-800 sm:text-3xl">
                {value}
            </p>
        </div>
        <svg
            aria-hidden="true"
            viewBox="0 0 180 72"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 right-0 h-16 w-40 text-primary-100/70"
        >
            <path
                fill="currentColor"
                d="M0,72 C45,62 95,28 140,22 C160,19 172,21 180,24 L180,72 Z"
            />
        </svg>
    </div>
);

const StartupPeerCard = ({ startup, viewPath }) => {
    const logo = startup.logo_url || getCuratedStartupLogo(startup.startup_name);
    const isStaticLogo = Boolean(logo) && (startup.logo_url?.startsWith("/startup-logos/") || !startup.logo_url);
    return (
      <article className="flex h-full flex-col rounded-2xl border border-primary-100/90 bg-white p-5 shadow-xs transition hover:border-primary-300 hover:shadow-md">
        <div className="flex items-center gap-4">
          <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-primary-100 bg-primary-50/40">
            {logo ? (isStaticLogo
              ? <img src={logo} alt={`${startup.startup_name} logo`} className="h-full w-full object-contain p-2"/>
              : <ProtectedImage src={logo} alt={`${startup.startup_name} logo`} className="h-full w-full object-contain p-2"/>)
              : <Building2 className="size-9 text-primary-300"/>}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">{startup.industry || "Domain not specified"}</p>
            <h3 className="mt-1 break-words text-base font-bold text-slate-900">{startup.startup_name}</h3>
            <p className="mt-1 text-sm text-slate-500">Cohort {startup.cohort_year || "—"}</p>
          </div>
        </div>
        <div className="mt-4 flex-1 border-t border-slate-100 pt-4">
          <p className="line-clamp-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{startup.about_product || "Product description not provided."}</p>
        </div>
        <Link to={viewPath} className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-50 px-4 py-2 text-xs font-semibold text-primary-800 ring-1 ring-primary-100 transition hover:bg-primary-100">
          Connect <ChevronRight className="size-3.5" />
        </Link>
      </article>
    );
};

export const StartupDirectory = ({ basePath = "/investor" }) => {
    const isStartupViewer = basePath === "/startup";
    const [startups, setStartups] = useState([]);
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
    const [loadedQuery, setLoadedQuery] = useState("");
    const [search, setSearch] = useState("");
    const [industry, setIndustry] = useState("");
    const [investmentRange, setInvestmentRange] = useState("");

    const queryKey = JSON.stringify([search, industry, investmentRange, pagination.page]);
    const loading = loadedQuery !== queryKey;
    const activeFilters = [search, industry, isStartupViewer ? "" : investmentRange].filter(Boolean).length;

    useEffect(() => {
        let cancelled = false;
        getStartupDirectory({
            category: "ANGEL_X_CURATED",
            search: search || undefined,
            industry: industry || undefined,
            investment_range: isStartupViewer ? undefined : investmentRange || undefined,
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
                if (!cancelled) setLoadedQuery(queryKey);
            });
        return () => { cancelled = true; };
    }, [search, industry, investmentRange, pagination.page, queryKey, isStartupViewer]);

    return (
      <div className="space-y-6 pb-8">
        {/* Header matching Connection Requests */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="border-l-4 border-primary-600 pl-4">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              {isStartupViewer ? "Angel X Curated Startups" : "Angel X Cohort"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {isStartupViewer
                ? "View other startups by cohort year, domain and product description."
                : "Explore Angel X finalists. Selection for the Angel pitch does not guarantee funding."}
            </p>
          </div>

          {!isStartupViewer && (
            <a
              href="https://www.tracesrilanka.lk/community/startups"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-primary-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800"
            >
              <span>All TRACE Network Startups</span>
              <ExternalLink className="size-4" />
            </a>
          )}
        </div>

        {/* Stat Tiles matching Connection Requests */}
        {!isStartupViewer && (
          <div className="grid gap-4 sm:grid-cols-3">
            <StatTile icon={Building2} label="Curated Startups" value={pagination.total || 0} />
            <StatTile icon={Layers} label="Showing This Page" value={startups.length} />
            <StatTile icon={SlidersHorizontal} label="Active Filters" value={activeFilters} />
          </div>
        )}

        {/* Filter Bar */}
        <div className="rounded-2xl border border-primary-100/90 bg-white p-5 shadow-xs">
          <div className={`grid items-end gap-4 sm:grid-cols-2 ${isStartupViewer ? "" : "lg:grid-cols-[minmax(0,1.3fr)_minmax(190px,0.8fr)_minmax(190px,0.8fr)]"}`}>
            <div className="w-full">
              <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Search className="size-3.5 text-primary-600" />
                Search
              </label>
              <SearchInput
                value={search}
                onChange={(value) => { setSearch(value); setPagination((current) => ({ ...current, page: 1 })); }}
                placeholder="Search name or product"
                className="w-full max-w-none"
              />
            </div>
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
            {!isStartupViewer && (
              <div className="w-full">
                <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <Wallet className="size-3.5 text-primary-600" />
                  Investment sought (LKR)
                </label>
                <Select
                  value={investmentRange}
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
            )}
            {!isStartupViewer && investmentRange && (
              <p className="col-span-full text-xs text-slate-500">
                Only startups that disclosed an investment amount are included.
              </p>
            )}
            {activeFilters > 0 && (
              <div className="col-span-full flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setIndustry("");
                    setInvestmentRange("");
                    setPagination((current) => ({ ...current, page: 1 }));
                  }}
                  className="text-xs font-semibold text-primary-700 hover:underline"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Startup Cards Grid */}
        {loading ? <PageLoader/> : startups.length === 0 ? (
          <EmptyState icon={<Building2 className="size-6"/>} title="No authorised startups found" description="Try another search or filter, or check back as TRACE authorises more profiles."/>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {startups.map((startup) => (
                isStartupViewer
                  ? <StartupPeerCard key={startup._id} startup={startup} viewPath={`${basePath}/curated-startups/${startup._id}?category=ANGEL_X_CURATED`}/>
                  : <StartupCard key={startup._id} startup={startup} viewPath={`${basePath}/startups/${startup._id}?category=ANGEL_X_CURATED`}/>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary-100/90 bg-white px-5 py-3.5 shadow-xs">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary-800">
                <Building2 className="size-4 text-primary-600" />
                {pagination.total || 0} startups
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => setPagination((current) => ({ ...current, page: current.page - 1 }))}
                  className="inline-flex items-center gap-1 rounded-full border border-primary-200 bg-primary-50/70 px-4 py-1.5 text-xs font-semibold text-primary-800 transition hover:bg-primary-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="size-3.5"/> Previous
                </button>
                <span className="px-2 text-xs font-semibold text-slate-600">
                  Page {pagination.page} of {pagination.pages || 1}
                </span>
                <button
                  type="button"
                  disabled={pagination.page >= (pagination.pages || 1)}
                  onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))}
                  className="inline-flex items-center gap-1 rounded-full bg-primary-700 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next <ChevronRight className="size-3.5"/>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    );
};
