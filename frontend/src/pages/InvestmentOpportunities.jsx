import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Handshake } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { Modal } from "@/components/Modal";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { Checkbox } from "@/components/Checkbox";
import { formatDate, formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/api";
import { addOpportunityUpdate, getMyOpportunities } from "@/api/opportunities";

const blankProgress = { meeting_date: "", discussion_status: "", summary: "", next_steps: "", follow_up_date: "", meeting_occurred: false };

export const InvestmentOpportunities = ({ role }) => {
    const [opportunities, setOpportunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState(blankProgress);
    const [saving, setSaving] = useState(false);
    const load = () => getMyOpportunities()
        .then((response) => setOpportunities(response.data || []))
        .catch((error) => toast.error(getErrorMessage(error, "Failed to load investment opportunities")));
    useEffect(() => {
        load().finally(() => setLoading(false));
    }, []);
    const openOpportunity = (opportunity) => {
        setSelected(opportunity);
        setForm(blankProgress);
    };
    const saveProgress = async (event) => {
        event.preventDefault();
        if (!selected) return;
        setSaving(true);
        try {
            await addOpportunityUpdate(selected._id, form);
            toast.success("Discussion update saved");
            setSelected(null);
            load();
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to save update"));
        } finally {
            setSaving(false);
        }
    };
    if (loading) return <PageLoader />;
    return <div>
      <PageHeader title="Investment Opportunities" subtitle="Track introductions and update progress on your own investor discussions."/>
      {opportunities.length === 0 ? <EmptyState icon={<Handshake className="size-6"/>} title="No approved introductions yet"/> : (
        <Table>
          <Thead><Th>{role === "STARTUP" ? "Investor" : "Startup"}</Th><Th>Source</Th><Th>Pipeline Status</Th><Th>Updated</Th><Th>Action</Th></Thead>
          <Tbody>{opportunities.map((opportunity) => <Tr key={opportunity._id}>
            <Td className="font-medium text-slate-800">{role === "STARTUP" ? opportunity.investor?.full_name || "Investor" : opportunity.startup?.startup_name || "Startup"}</Td>
            <Td>{opportunity.connection?.source?.replace(/_/g, " ") || "—"}</Td>
            <Td><StatusBadge status={opportunity.status}/></Td>
            <Td>{formatDate(opportunity.updatedAt)}</Td>
            <Td><Button variant="secondary" onClick={() => openOpportunity(opportunity)}>View / Update</Button></Td>
          </Tr>)}</Tbody>
        </Table>
      )}
      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Investment Discussion" size="lg">
        {selected && <div className="max-h-[70vh] space-y-5 overflow-y-auto pr-1">
          <div className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">TRACE pipeline status: <strong>{selected.status.replace(/_/g, " ")}</strong></div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-800">Your updates</h3>
            {selected.progress_updates.length === 0 && <p className="text-sm text-slate-500">You have not added an update yet.</p>}
            {selected.progress_updates.map((update, index) => <div key={`${update.created_at}-${index}`} className="rounded-lg border border-slate-200 p-3">
              <p className="text-xs text-slate-400">{formatDateTime(update.created_at)}{update.meeting_date ? ` · Meeting ${formatDate(update.meeting_date)}` : ""}</p>
              {update.discussion_status && <p className="mt-1 text-sm font-medium">{update.discussion_status}</p>}
              {update.summary && <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{update.summary}</p>}
              {update.next_steps && <p className="mt-1 text-sm text-slate-500">Next steps: {update.next_steps}</p>}
              {update.follow_up_date && <p className="mt-1 text-xs text-slate-500">Follow-up: {formatDate(update.follow_up_date)}</p>}
            </div>)}
          </div>
          <form onSubmit={saveProgress} className="space-y-4 border-t border-slate-100 pt-4">
            <h3 className="text-sm font-semibold text-slate-800">Add update</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Meeting Date" type="date" value={form.meeting_date} onChange={(event) => setForm((current) => ({ ...current, meeting_date: event.target.value }))}/>
              <Input label="Discussion Status" value={form.discussion_status} onChange={(event) => setForm((current) => ({ ...current, discussion_status: event.target.value }))} placeholder="e.g. Initial discussion"/>
            </div>
            <Checkbox label="Meeting occurred" checked={form.meeting_occurred} onChange={(event) => setForm((current) => ({ ...current, meeting_occurred: event.target.checked }))}/>
            <Textarea label="Summary" value={form.summary} onChange={(event) => setForm((current) => ({ ...current, summary: event.target.value }))}/>
            <Textarea label="Next Steps" value={form.next_steps} onChange={(event) => setForm((current) => ({ ...current, next_steps: event.target.value }))}/>
            <Input label="Follow-up Date" type="date" value={form.follow_up_date} onChange={(event) => setForm((current) => ({ ...current, follow_up_date: event.target.value }))}/>
            <div className="flex justify-end"><Button type="submit" loading={saving}>Save Update</Button></div>
          </form>
        </div>}
      </Modal>
    </div>;
};
