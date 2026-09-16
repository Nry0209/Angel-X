import { useEffect, useMemo, useState } from "react";
import { Building2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SearchInput } from "@/components/SearchInput";
import { Select } from "@/components/Select";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { StartupCard } from "@/components/StartupCard";
import { stageOptions } from "@/components/StageSelector";
import { getStartupDirectory } from "@/api/startups";
export const StartupDirectory = () => {
    const [startups, setStartups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [industry, setIndustry] = useState("");
    const [stage, setStage] = useState("");
    useEffect(() => {
        getStartupDirectory()
            .then((res) => setStartups(res.data))
            .finally(() => setLoading(false));
    }, []);
    const industries = useMemo(() => Array.from(new Set(startups.map((s) => s.industry).filter(Boolean))), [startups]);
    const filtered = startups.filter((s) => {
        const matchesSearch = s.startup_name.toLowerCase().includes(search.toLowerCase());
        const matchesIndustry = !industry || s.industry === industry;
        const matchesStage = !stage || s.startup_stage === stage;
        return matchesSearch && matchesIndustry && matchesStage;
    });
    return (<div>
      <PageHeader title="TRACE Startup Ecosystem" subtitle="Explore TRACE-approved, investment-ready startups."/>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Search startups..." className="sm:max-w-xs"/>
        <Select value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="All industries" options={industries.map((i) => ({ label: i, value: i }))} className="sm:max-w-xs"/>
        <Select value={stage} onChange={(e) => setStage(e.target.value)} placeholder="All stages" options={stageOptions.map((s) => ({ label: s.label, value: s.value }))} className="sm:max-w-xs"/>
      </div>

      {loading ? (<PageLoader />) : filtered.length === 0 ? (<EmptyState icon={<Building2 className="size-6"/>} title="No startups found" description="Try adjusting your search or filters."/>) : (<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (<StartupCard key={s._id} startup={s} viewPath={`/investor/startups/${s._id}`}/>))}
        </div>)}
    </div>);
};
