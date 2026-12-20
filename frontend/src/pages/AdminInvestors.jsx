import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Eye, Pencil, ShieldOff, ShieldCheck as ShieldCheckIcon, Users } from "lucide-react";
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
import { getCohortInvestors, setUserStatus } from "@/api/admin";
import { getErrorMessage } from "@/lib/api";

const cohortInvestorFields = [
    ["Full Name", "full_name"],
    ["Submission Email", "submission_email"],
    ["Contact Email", "contact_email"],
    ["Phone Number", "phone"],
    ["Organization / Designation", "organization_designation"],
    ["LinkedIn Profile", "linkedin_url"],
    ["Investment Interests", "investment_interests"],
    ["Investment Stages", "investment_stages"],
    ["Average Ticket Size", "average_ticket_size"],
    ["Strategic Contributions", "strategic_contributions"],
    ["NDA Signed", "nda_signed"],
];

export const AdminInvestors = () => {
    const [investors, setInvestors] = useState([]);
    const [cohortInvestors, setCohortInvestors] = useState([]);
    const [cohorts, setCohorts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [sector, setSector] = useState("");
    const [ndaFilter, setNdaFilter] = useState("");
    const [editTarget, setEditTarget] = useState(null);
    const [cohortInvestorDetail, setCohortInvestorDetail] = useState(null);
    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);
    const [assignCohortId, setAssignCohortId] = useState("");
    const load = () => {
        setLoading(true);
        Promise.all([getAllInvestors(), getAdminCohorts(), getCohortInvestors()])
            .then(([investorsRes, cohortsRes, cohortInvestorsRes]) => {
            setInvestors(investorsRes.data);
            setCohorts(cohortsRes.data);
            setCohortInvestors(cohortInvestorsRes.data);
        })
            .catch((err) => toast.error(getErrorMessage(err, "Failed to load investors")))
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        load();
    }, []);
    const sectors = useMemo(() => Array.from(new Set([
        ...investors.flatMap((investor) => investor.preferred_sectors || []),
        ...cohortInvestors.flatMap((investor) => String(investor.investment_interests || "").split(/[;,]/).map((value) => value.trim()).filter(Boolean)),
    ])), [investors, cohortInvestors]);
    const filtered = investors.filter((i) => {
        const matchesSearch = i.full_name.toLowerCase().includes(search.toLowerCase());
        const matchesSector = !sector || i.preferred_sectors?.includes(sector);
        return !ndaFilter && matchesSearch && matchesSector;
    });
    const filteredCohortInvestors = cohortInvestors.filter((investor) => {
        const searchTerm = search.trim().toLowerCase();
        const matchesSearch = [
            investor.full_name,
            investor.organization_designation,
            investor.submission_email,
            investor.contact_email,
            investor.phone,
        ].some((value) => String(value || "").toLowerCase().includes(searchTerm));
        const matchesSector = !sector || String(investor.investment_interests || "").toLowerCase().includes(sector.toLowerCase());
        const matchesNda = !ndaFilter ||
            (ndaFilter === "SIGNED" ? investor.nda_signed : !investor.nda_signed);
        return matchesSearch && matchesSector && matchesNda;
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
      <PageHeader title="Investors" subtitle="Registered investors and private cohort records. Imported investors do not have website accounts."/>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Search investors, organizations, email, or phone..." className="sm:max-w-xs"/>
        <Select value={sector} onChange={(e) => setSector(e.target.value)} placeholder="All sectors" options={sectors.map((s) => ({ label: s, value: s }))} className="sm:max-w-xs"/>
        <Select value={ndaFilter} onChange={(e) => setNdaFilter(e.target.value)} placeholder="All NDA statuses" options={[
            { label: `NDA signed (${cohortInvestors.filter((investor) => investor.nda_signed).length})`, value: "SIGNED" },
            { label: `No NDA record (${cohortInvestors.filter((investor) => !investor.nda_signed).length})`, value: "NOT_SIGNED" },
        ]} className="sm:max-w-xs"/>
      </div>

      {loading ? (<PageLoader />) : filtered.length === 0 && filteredCohortInvestors.length === 0 ? (<EmptyState icon={<Users className="size-6"/>} title="No investors found"/>) : (<Table>
          <Thead>
            <Th>Investor</Th>
            <Th>Organization / Designation</Th>
            <Th>Email</Th>
            <Th>Phone</Th>
            <Th>Cohort</Th>
            <Th>NDA</Th>
            <Th>Access</Th>
            <Th>Actions</Th>
          </Thead>
          <Tbody>
            {filtered.map((inv) => {
                const user = typeof inv.user === "string" ? null : inv.user;
                return (<Tr key={inv._id}>
                  <Td className="font-medium text-slate-800">{inv.full_name}</Td>
                  <Td>{inv.organization || "—"}</Td>
                  <Td>{inv.official_email || user?.email || "—"}</Td>
                  <Td>{inv.phone || "—"}</Td>
                  <Td>{typeof inv.cohort === "string" ? "—" : inv.cohort?.cohort_name || "—"}</Td>
                  <Td><span className="text-xs text-slate-500">Not recorded</span></Td>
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
            {filteredCohortInvestors.map((investor) => (
                <Tr key={investor._id}>
                  <Td className="font-medium text-slate-800">{investor.full_name}</Td>
                  <Td>{investor.organization_designation || "—"}</Td>
                  <Td>{investor.contact_email || investor.submission_email || "—"}</Td>
                  <Td>{investor.phone || "—"}</Td>
                  <Td>{investor.cohort_year}</Td>
                  <Td>
                    <span className={investor.nda_signed
                      ? "rounded-full bg-success-50 px-2 py-1 text-xs font-medium text-success-700"
                      : "rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600"}>
                      {investor.nda_signed ? "Signed" : "No record"}
                    </span>
                  </Td>
                  <Td><span className="text-xs text-slate-500">No website account</span></Td>
                  <Td>
                    <button
                      type="button"
                      onClick={() => setCohortInvestorDetail(investor)}
                      className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      <Eye className="size-3.5"/> View details
                    </button>
                  </Td>
                </Tr>
            ))}
          </Tbody>
        </Table>)}

      <Modal open={Boolean(cohortInvestorDetail)} onClose={() => setCohortInvestorDetail(null)} title="Private Cohort Investor" size="lg">
        {cohortInvestorDetail && (
          <div className="space-y-3 text-sm">
            {cohortInvestorFields.map(([label, key]) => (
              <div key={key} className="grid grid-cols-3 gap-3 border-b border-slate-50 pb-2">
                <span className="text-slate-400">{label}</span>
                <span className="col-span-2 break-words whitespace-pre-wrap text-slate-700">
                  {key === "nda_signed" ? (cohortInvestorDetail[key] ? "Yes" : "No matching record") : cohortInvestorDetail[key] || "—"}
                </span>
              </div>
            ))}
            <div className="grid grid-cols-3 gap-3 border-b border-slate-50 pb-2">
              <span className="text-slate-400">Website Account</span>
              <span className="col-span-2 text-slate-700">None</span>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(editTarget)} onClose={() => setEditTarget(null)} title="Edit Investor" size="lg">
        {editTarget && (<div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full Name" value={form.full_name || ""} onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}/>
              <Input label="Organization" value={form.organization || ""} onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}/>
            </div>
            <Textarea label="Bio" value={form.bio || ""} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}/>
            <Input label="LinkedIn Profile" type="url" value={form.linkedin_url || ""} onChange={(e) => setForm((f) => ({ ...f, linkedin_url: e.target.value }))}/>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Investment Capacity (LKR)" type="number" min="3000000" value={form.investment_capacity ?? ""} onChange={(e) => setForm((f) => ({ ...f, investment_capacity: e.target.value }))}/>
              <Input label="Minimum Deal Amount (LKR)" type="number" min="0" value={form.minimum_deal_amount ?? ""} onChange={(e) => setForm((f) => ({ ...f, minimum_deal_amount: e.target.value }))}/>
              <Input label="Investment Range Min (LKR)" type="number" min="0" value={form.investment_range_min ?? ""} onChange={(e) => setForm((f) => ({ ...f, investment_range_min: e.target.value }))}/>
              <Input label="Investment Range Max (LKR)" type="number" min="0" value={form.investment_range_max ?? ""} onChange={(e) => setForm((f) => ({ ...f, investment_range_max: e.target.value }))}/>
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
