import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Plus, Wallet } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Select } from "@/components/Select";
import { Textarea } from "@/components/Textarea";
import { Modal } from "@/components/Modal";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { formatCurrency, formatDate } from "@/lib/format";
import { getErrorMessage } from "@/lib/api";
import { createInvestment, getAllInvestments, updateInvestment } from "@/api/investments";
import { getAllStartups } from "@/api/startups";
import { getAllInvestors } from "@/api/investors";
import { getAdminCohorts } from "@/api/cohorts";
const stages = [
    { label: "Discussion", value: "DISCUSSION" },
    { label: "Negotiation", value: "NEGOTIATION" },
    { label: "Agreement", value: "AGREEMENT" },
    { label: "Completed", value: "COMPLETED" },
    { label: "Active", value: "ACTIVE" },
    { label: "Closed", value: "CLOSED" },
];
const emptyForm = {
    startup: "",
    investor: "",
    cohort: "",
    investment_stage: "DISCUSSION",
    amount: "",
    investment_date: "",
    notes: "",
};
export const AdminInvestments = () => {
    const [investments, setInvestments] = useState([]);
    const [startups, setStartups] = useState([]);
    const [investors, setInvestors] = useState([]);
    const [cohorts, setCohorts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const load = () => {
        setLoading(true);
        Promise.all([getAllInvestments(), getAllStartups(), getAllInvestors(), getAdminCohorts()])
            .then(([investmentsRes, startupsRes, investorsRes, cohortsRes]) => {
            setInvestments(investmentsRes.data);
            setStartups(startupsRes.data);
            setInvestors(investorsRes.data);
            setCohorts(cohortsRes.data);
        })
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        load();
    }, []);
    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setModalOpen(true);
    };
    const openEdit = (inv) => {
        setEditing(inv);
        setForm({
            startup: typeof inv.startup === "string" ? inv.startup : inv.startup._id,
            investor: typeof inv.investor === "string" ? inv.investor : inv.investor._id,
            cohort: typeof inv.cohort === "string" ? inv.cohort || "" : inv.cohort?._id || "",
            investment_stage: inv.investment_stage,
            amount: inv.amount ? String(inv.amount) : "",
            investment_date: inv.investment_date ? inv.investment_date.slice(0, 10) : "",
            notes: inv.notes || "",
        });
        setModalOpen(true);
    };
    const handleSave = async () => {
        if (!form.startup || !form.investor) {
            toast.error("Startup and investor are required");
            return;
        }
        setSaving(true);
        try {
            const payload = {
                ...form,
                cohort: form.cohort || undefined,
                amount: form.amount ? Number(form.amount) : undefined,
            };
            if (editing) {
                await updateInvestment(editing._id, payload);
                toast.success("Investment updated");
            }
            else {
                await createInvestment(payload);
                toast.success("Investment recorded");
            }
            setModalOpen(false);
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to save investment"));
        }
        finally {
            setSaving(false);
        }
    };
    return (<div>
      <PageHeader title="Investments" subtitle="Track investment activity across all cohorts." action={<Button onClick={openCreate}>
            <Plus className="size-4"/> Add Investment
          </Button>}/>

      {loading ? (<PageLoader />) : investments.length === 0 ? (<EmptyState icon={<Wallet className="size-6"/>} title="No investment records yet" action={<Button onClick={openCreate}>Add your first investment</Button>}/>) : (<Table>
          <Thead>
            <Th>Startup</Th>
            <Th>Investor</Th>
            <Th>Date</Th>
            <Th>Amount</Th>
            <Th>Stage</Th>
            <Th>Actions</Th>
          </Thead>
          <Tbody>
            {investments.map((inv) => (<Tr key={inv._id}>
                <Td>{typeof inv.startup === "string" ? inv.startup : inv.startup.startup_name}</Td>
                <Td>{typeof inv.investor === "string" ? inv.investor : inv.investor.full_name}</Td>
                <Td>{formatDate(inv.investment_date)}</Td>
                <Td>{formatCurrency(inv.amount)}</Td>
                <Td>
                  <StatusBadge status={inv.investment_stage}/>
                </Td>
                <Td>
                  <button onClick={() => openEdit(inv)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50">
                    <Pencil className="size-3.5"/> Edit
                  </button>
                </Td>
              </Tr>))}
          </Tbody>
        </Table>)}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Investment" : "Add Investment"}>
        <div className="space-y-4">
          <Select label="Startup" required value={form.startup} onChange={(e) => setForm((f) => ({ ...f, startup: e.target.value }))} options={startups.map((s) => ({ label: s.startup_name, value: s._id }))} placeholder="Select startup"/>
          <Select label="Investor" required value={form.investor} onChange={(e) => setForm((f) => ({ ...f, investor: e.target.value }))} options={investors.map((i) => ({ label: i.full_name, value: i._id }))} placeholder="Select investor"/>
          <Select label="Cohort" value={form.cohort} onChange={(e) => setForm((f) => ({ ...f, cohort: e.target.value }))} options={cohorts.map((c) => ({ label: `${c.cohort_name} (${c.year})`, value: c._id }))} placeholder="No cohort"/>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Amount (USD)" type="number" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}/>
            <Input label="Investment Date" type="date" value={form.investment_date} onChange={(e) => setForm((f) => ({ ...f, investment_date: e.target.value }))}/>
          </div>
          <Select label="Stage" value={form.investment_stage} onChange={(e) => setForm((f) => ({ ...f, investment_stage: e.target.value }))} options={stages}/>
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}/>
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} loading={saving}>
              {editing ? "Save Changes" : "Add Investment"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>);
};
