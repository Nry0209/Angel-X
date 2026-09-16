import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, ShieldOff, ShieldCheck as ShieldCheckIcon, Users } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SearchInput } from "@/components/SearchInput";
import { Select } from "@/components/Select";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/Button";
import { getAllInvestors, updateInvestorAdmin } from "@/api/investors";
import { getAdminCohorts, addInvestorToCohort } from "@/api/cohorts";
import { setUserStatus } from "@/api/admin";
import { getErrorMessage } from "@/lib/api";
export const AdminInvestors = () => {
    const [investors, setInvestors] = useState([]);
    const [cohorts, setCohorts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [sector, setSector] = useState("");
    const [editTarget, setEditTarget] = useState(null);
    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);
    const [assignCohortId, setAssignCohortId] = useState("");
    const load = () => {
        setLoading(true);
        Promise.all([getAllInvestors(), getAdminCohorts()])
            .then(([investorsRes, cohortsRes]) => {
            setInvestors(investorsRes.data);
            setCohorts(cohortsRes.data);
        })
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        load();
    }, []);
    const sectors = useMemo(() => Array.from(new Set(investors.flatMap((i) => i.preferred_sectors || []))), [investors]);
    const filtered = investors.filter((i) => {
        const matchesSearch = i.full_name.toLowerCase().includes(search.toLowerCase());
        const matchesSector = !sector || i.preferred_sectors?.includes(sector);
        return matchesSearch && matchesSector;
    });
    const openEdit = (investor) => {
        setEditTarget(investor);
        setForm(investor);
        setAssignCohortId(typeof investor.cohort === "string" ? investor.cohort : investor.cohort?._id || "");
    };
    const handleSave = async () => {
        if (!editTarget)
            return;
        setSaving(true);
        try {
            await updateInvestorAdmin(editTarget._id, form);
            if (assignCohortId && assignCohortId !== (typeof editTarget.cohort === "string" ? editTarget.cohort : editTarget.cohort?._id)) {
                await addInvestorToCohort(assignCohortId, editTarget._id);
            }
            toast.success("Investor updated");
            setEditTarget(null);
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to update investor"));
        }
        finally {
            setSaving(false);
        }
    };
    const handleAccessToggle = async (investor) => {
        const user = investor.user;
        if (typeof user === "string")
            return;
        const newStatus = user.account_status === "SUSPENDED" ? "APPROVED" : "SUSPENDED";
        try {
            await setUserStatus(user._id, newStatus);
            toast.success(`Investor ${newStatus === "SUSPENDED" ? "suspended" : "reactivated"}`);
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to update access"));
        }
    };
    return (<div>
      <PageHeader title="Investors" subtitle="All registered TRACE Angel X investors."/>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Search investors..." className="sm:max-w-xs"/>
        <Select value={sector} onChange={(e) => setSector(e.target.value)} placeholder="All sectors" options={sectors.map((s) => ({ label: s, value: s }))} className="sm:max-w-xs"/>
      </div>

      {loading ? (<PageLoader />) : filtered.length === 0 ? (<EmptyState icon={<Users className="size-6"/>} title="No investors found"/>) : (<Table>
          <Thead>
            <Th>Investor</Th>
            <Th>Organization</Th>
            <Th>Cohort</Th>
            <Th>Access</Th>
            <Th>Actions</Th>
          </Thead>
          <Tbody>
            {filtered.map((inv) => {
                const user = typeof inv.user === "string" ? null : inv.user;
                return (<Tr key={inv._id}>
                  <Td className="font-medium text-slate-800">{inv.full_name}</Td>
                  <Td>{inv.organization || "—"}</Td>
                  <Td>{typeof inv.cohort === "string" ? "—" : inv.cohort?.cohort_name || "—"}</Td>
                  <Td>{user && <StatusBadge status={user.account_status}/>}</Td>
                  <Td>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(inv)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50">
                        <Pencil className="size-3.5"/> Edit
                      </button>
                      {user && (<button onClick={() => handleAccessToggle(inv)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100">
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

      <Modal open={Boolean(editTarget)} onClose={() => setEditTarget(null)} title="Edit Investor" size="lg">
        {editTarget && (<div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full Name" value={form.full_name || ""} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}/>
              <Input label="Organization" value={form.organization || ""} onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}/>
            </div>
            <Textarea label="Bio" value={form.bio || ""} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}/>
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
