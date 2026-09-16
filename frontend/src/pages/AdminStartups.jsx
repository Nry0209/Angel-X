import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Building2, Pencil, ShieldOff, ShieldCheck as ShieldCheckIcon } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SearchInput } from "@/components/SearchInput";
import { Select } from "@/components/Select";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge, StageBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/Button";
import { StageSelector } from "@/components/StageSelector";
import { getAllStartups, updateStartupAdmin } from "@/api/startups";
import { getAdminCohorts, addStartupToCohort } from "@/api/cohorts";
import { setUserStatus } from "@/api/admin";
import { getErrorMessage } from "@/lib/api";
export const AdminStartups = () => {
    const [startups, setStartups] = useState([]);
    const [cohorts, setCohorts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [industry, setIndustry] = useState("");
    const [stage, setStage] = useState("");
    const [editTarget, setEditTarget] = useState(null);
    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);
    const [assignCohortId, setAssignCohortId] = useState("");
    const load = () => {
        setLoading(true);
        Promise.all([getAllStartups(), getAdminCohorts()])
            .then(([startupsRes, cohortsRes]) => {
            setStartups(startupsRes.data);
            setCohorts(cohortsRes.data);
        })
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        load();
    }, []);
    const industries = useMemo(() => Array.from(new Set(startups.map((s) => s.industry).filter(Boolean))), [startups]);
    const filtered = startups.filter((s) => {
        const matchesSearch = s.startup_name.toLowerCase().includes(search.toLowerCase());
        const matchesIndustry = !industry || s.industry === industry;
        const matchesStage = !stage || s.startup_stage === stage;
        return matchesSearch && matchesIndustry && matchesStage;
    });
    const openEdit = (startup) => {
        setEditTarget(startup);
        setForm(startup);
        setAssignCohortId(typeof startup.cohort === "string" ? startup.cohort : startup.cohort?._id || "");
    };
    const handleSave = async () => {
        if (!editTarget)
            return;
        setSaving(true);
        try {
            await updateStartupAdmin(editTarget._id, form);
            if (assignCohortId && assignCohortId !== (typeof editTarget.cohort === "string" ? editTarget.cohort : editTarget.cohort?._id)) {
                await addStartupToCohort(assignCohortId, editTarget._id);
            }
            toast.success("Startup updated");
            setEditTarget(null);
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to update startup"));
        }
        finally {
            setSaving(false);
        }
    };
    const handleAccessToggle = async (startup) => {
        const user = startup.user;
        if (typeof user === "string")
            return;
        const newStatus = user.account_status === "SUSPENDED" ? "APPROVED" : "SUSPENDED";
        try {
            await setUserStatus(user._id, newStatus);
            toast.success(`Startup ${newStatus === "SUSPENDED" ? "suspended" : "reactivated"}`);
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to update access"));
        }
    };
    return (<div>
      <PageHeader title="Startups" subtitle="All registered startups across every cohort."/>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Search startups..." className="sm:max-w-xs"/>
        <Select value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="All industries" options={industries.map((i) => ({ label: i, value: i }))} className="sm:max-w-xs"/>
        <Select value={stage} onChange={(e) => setStage(e.target.value)} placeholder="All stages" options={[
            { label: "Idea", value: "IDEA" },
            { label: "POC Ready", value: "POC_READY" },
            { label: "MVP Ready", value: "MVP_READY" },
            { label: "Product Ready", value: "PRODUCT_READY" },
            { label: "Market Ready", value: "MARKET_READY" },
            { label: "Up & Running", value: "UP_AND_RUNNING" },
            { label: "Scaling", value: "SCALING" },
        ]} className="sm:max-w-xs"/>
      </div>

      {loading ? (<PageLoader />) : filtered.length === 0 ? (<EmptyState icon={<Building2 className="size-6"/>} title="No startups found"/>) : (<Table>
          <Thead>
            <Th>Startup</Th>
            <Th>Industry</Th>
            <Th>Stage</Th>
            <Th>Cohort</Th>
            <Th>Access</Th>
            <Th>Actions</Th>
          </Thead>
          <Tbody>
            {filtered.map((s) => {
                const user = typeof s.user === "string" ? null : s.user;
                return (<Tr key={s._id}>
                  <Td className="font-medium text-slate-800">{s.startup_name}</Td>
                  <Td>{s.industry || "—"}</Td>
                  <Td><StageBadge stage={s.startup_stage}/></Td>
                  <Td>{typeof s.cohort === "string" ? "—" : s.cohort?.cohort_name || "—"}</Td>
                  <Td>{user && <StatusBadge status={user.account_status}/>}</Td>
                  <Td>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(s)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50">
                        <Pencil className="size-3.5"/> Edit
                      </button>
                      {user && (<button onClick={() => handleAccessToggle(s)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100">
                          {user.account_status === "SUSPENDED" ? (<>
                              <ShieldCheckIcon className="size-3.5"/> Reactivate
                            </>) : (<>
                              <ShieldOff className="size-3.5"/> Suspend
                            </>)}
                        </button>)}
                    </div>
                  </Td>
                </Tr>);
            })}
          </Tbody>
        </Table>)}

      <Modal open={Boolean(editTarget)} onClose={() => setEditTarget(null)} title="Edit Startup" size="lg">
        {editTarget && (<div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Startup Name" value={form.startup_name || ""} onChange={(e) => setForm((f) => ({ ...f, startup_name: e.target.value }))}/>
              <Input label="Industry" value={form.industry || ""} onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}/>
            </div>
            <Textarea label="Description" value={form.description || ""} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}/>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Startup Stage</p>
              <StageSelector value={form.startup_stage} onChange={(v) => setForm((f) => ({ ...f, startup_stage: v }))}/>
            </div>
            <Select label="Assign to Cohort" value={assignCohortId} onChange={(e) => setAssignCohortId(e.target.value)} placeholder="Not assigned" options={cohorts.map((c) => ({ label: `${c.cohort_name} (${c.year})`, value: c._id }))}/>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <Button variant="secondary" onClick={() => setEditTarget(null)}>
                Cancel
              </Button>
              <Button onClick={handleSave} loading={saving}>
                Save Changes
              </Button>
            </div>
          </div>)}
      </Modal>
    </div>);
};
