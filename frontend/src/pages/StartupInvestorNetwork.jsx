import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Users } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SearchInput } from "@/components/SearchInput";
import { Select } from "@/components/Select";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { Modal } from "@/components/Modal";
import { Textarea } from "@/components/Textarea";
import { Button } from "@/components/Button";
import { InvestorCard } from "@/components/InvestorCard";
import { getInvestorDirectory } from "@/api/investors";
import { createConnectionRequest } from "@/api/connections";
import { getErrorMessage } from "@/lib/api";
export const StartupInvestorNetwork = () => {
    const [investors, setInvestors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [stageFilter, setStageFilter] = useState("");
    const [selected, setSelected] = useState(null);
    const [reason, setReason] = useState("");
    const [sending, setSending] = useState(false);
    useEffect(() => {
        getInvestorDirectory()
            .then((res) => setInvestors(res.data))
            .finally(() => setLoading(false));
    }, []);
    const stageOptions = useMemo(() => {
        const set = new Set();
        investors.forEach((inv) => inv.investment_stages?.forEach((s) => set.add(s)));
        return Array.from(set);
    }, [investors]);
    const filtered = investors.filter((inv) => {
        const matchesSearch = inv.full_name.toLowerCase().includes(search.toLowerCase());
        const matchesStage = !stageFilter || inv.investment_stages?.includes(stageFilter);
        return matchesSearch && matchesStage;
    });
    const handleSend = async () => {
        if (!selected)
            return;
        setSending(true);
        try {
            const userId = typeof selected.user === "string" ? selected.user : selected.user._id;
            await createConnectionRequest(userId, reason || "Interested in connecting through TRACE Angel X");
            toast.success("Your request has been sent to TRACE for review");
            setSelected(null);
            setReason("");
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to send request"));
        }
        finally {
            setSending(false);
        }
    };
    return (<div>
      <PageHeader title="Angel Network" subtitle="Discover approved Angels in the TRACE Angel X community."/>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Search Angels..." className="sm:max-w-xs"/>
        <Select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} placeholder="All investment stages" options={stageOptions.map((s) => ({ label: s, value: s }))} className="sm:max-w-xs"/>
      </div>

      {loading ? (<PageLoader />) : filtered.length === 0 ? (<EmptyState icon={<Users className="size-6"/>} title="No Angels found"/>) : (<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((inv) => (<InvestorCard key={inv._id} investor={inv} onRequestIntro={() => setSelected(inv)}/>))}
        </div>)}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Request Introduction" description="Your request will be sent to TRACE for review. Contact details will only be shared with appropriate approval." footer={<>
            <Button variant="secondary" onClick={() => setSelected(null)}>
              Cancel
            </Button>
            <Button onClick={handleSend} loading={sending}>
              Send Request
            </Button>
          </>}>
        <Textarea label={`Why would you like to connect with ${selected?.full_name}?`} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Briefly explain the purpose of this introduction..."/>
      </Modal>
    </div>);
};
