import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SearchInput } from "@/components/SearchInput";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { InvestorCard } from "@/components/InvestorCard";
import { getInvestorDirectory } from "@/api/investors";
import { useAuthStore } from "@/store/authStore";
export const InvestorNetworkPage = () => {
    const currentUserId = useAuthStore((s) => s.user?.id);
    const [investors, setInvestors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    useEffect(() => {
        getInvestorDirectory()
            .then((res) => setInvestors(res.data))
            .finally(() => setLoading(false));
    }, []);
    const filtered = investors
        .filter((inv) => (typeof inv.user === "string" ? inv.user : inv.user._id) !== currentUserId)
        .filter((inv) => inv.full_name.toLowerCase().includes(search.toLowerCase()));
    return (<div>
      <PageHeader title="Angel Network" subtitle="Connect with fellow Angels in the TRACE Angel X community."/>

      <div className="mb-6">
        <SearchInput value={search} onChange={setSearch} placeholder="Search Angels..." className="sm:max-w-xs"/>
      </div>

      {loading ? (<PageLoader />) : filtered.length === 0 ? (<EmptyState icon={<Users className="size-6"/>} title="No Angels found"/>) : (<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((inv) => (<InvestorCard key={inv._id} investor={inv} viewPath={`/investor/network/${inv._id}`}/>))}
        </div>)}
    </div>);
};
