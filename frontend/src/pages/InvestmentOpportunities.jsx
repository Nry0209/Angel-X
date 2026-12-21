import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Handshake, Plus } from "lucide-react";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { Modal } from "@/components/Modal";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { Select } from "@/components/Select";
import { formatDate } from "@/lib/format";
import { getErrorMessage } from "@/lib/api";
import { addOpportunityUpdate, getMyOpportunities } from "@/api/opportunities";

const localDate = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 10);
};
const createDailyUpdate = (opportunityId = "") => ({
    opportunity_id: opportunityId,
    meeting_date: localDate(),
    meeting_time: "",
    meeting_method: "",
    venue: "",
    meeting_occurred: "",
    continuity: "",
    summary: "",
});

export const InvestmentOpportunities = () => {
    const [opportunities, setOpportunities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formOpen, setFormOpen] = useState(false);
    const [form, setForm] = useState(createDailyUpdate);
    const [saving, setSaving] = useState(false);
    const load = () => getMyOpportunities()
        .then((response) => setOpportunities(response.data || []))
        .catch((error) => toast.error(getErrorMessage(error, "Failed to load investment opportunities")));
    useEffect(() => {
        load().finally(() => setLoading(false));
    }, []);
    const updates = opportunities.flatMap((opportunity) =>
        (opportunity.progress_updates || []).map((update, index) => ({
            ...update,
            opportunity_id: opportunity._id,
            investor_name: opportunity.investor?.full_name || "Investor",
            row_id: `${opportunity._id}-${update.created_at || ""}-${index}`,
        }))
    ).sort((left, right) =>
        new Date(right.meeting_date || right.created_at || 0) - new Date(left.meeting_date || left.created_at || 0)
    );
    const openForm = () => {
        setForm(createDailyUpdate(opportunities[0]?._id || ""));
        setFormOpen(true);
    };
    const saveProgress = async (event) => {
        event.preventDefault();
        setSaving(true);
        try {
            const { opportunity_id, ...progress } = form;
            await addOpportunityUpdate(opportunity_id, {
                ...progress,
                meeting_occurred: form.meeting_occurred === "true",
            });
            toast.success("Daily investor update saved");
            setFormOpen(false);
            await load();
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to save daily update"));
        } finally {
            setSaving(false);
        }
    };
    if (loading) return <PageLoader />;
    return <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Investment Opportunities</h2>
          <p className="mt-1 text-sm text-slate-500">Record daily updates on meetings and discussions with investors.</p>
        </div>
        <Button onClick={openForm} disabled={opportunities.length === 0}><Plus className="size-4"/> Add Daily Update</Button>
      </div>
      {opportunities.length === 0 ? <EmptyState icon={<Handshake className="size-6"/>} title="No approved introductions yet" description="You can add meeting updates once TRACE approves an introduction."/> : updates.length === 0 ? (
        <EmptyState icon={<Handshake className="size-6"/>} title="No daily updates yet" description="Add an update to track your meetings and discussions with an investor."/>
      ) : (
        <Table>
          <Thead>
            <Th>Investor</Th><Th>Date</Th><Th>Time</Th><Th>Meeting Method</Th><Th>Venue</Th>
            <Th>Meeting Done</Th><Th>Continuity</Th><Th>Comments</Th>
          </Thead>
          <Tbody>{updates.map((update) => <Tr key={update.row_id}>
            <Td className="font-medium text-slate-800">{update.investor_name}</Td>
            <Td>{formatDate(update.meeting_date || update.created_at)}</Td>
            <Td>{update.meeting_time || "—"}</Td>
            <Td>{update.meeting_method ? update.meeting_method.charAt(0) + update.meeting_method.slice(1).toLowerCase() : "—"}</Td>
            <Td>{update.meeting_method === "PHYSICAL" ? update.venue || "—" : "—"}</Td>
            <Td>{update.meeting_occurred === true ? "Done" : update.meeting_occurred === false ? "Not done" : "—"}</Td>
            <Td>{update.continuity === "CONTINUING" ? "Yes" : update.continuity === "NOT_CONTINUING" ? "No" : "—"}</Td>
            <Td className="max-w-[280px] whitespace-pre-wrap">{update.summary || update.discussion_status || "—"}</Td>
          </Tr>)}</Tbody>
        </Table>
      )}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Add Daily Investor Update" size="lg">
        <form onSubmit={saveProgress} className="space-y-4">
          <Select
            label="Investor"
            required
            value={form.opportunity_id}
            onChange={(event) => setForm((current) => ({ ...current, opportunity_id: event.target.value }))}
            options={opportunities.map((opportunity) => ({
                value: opportunity._id,
                label: opportunity.investor?.full_name || "Investor",
            }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Date" type="date" required value={form.meeting_date} onChange={(event) => setForm((current) => ({ ...current, meeting_date: event.target.value }))}/>
            <Input label="Time" type="time" required value={form.meeting_time} onChange={(event) => setForm((current) => ({ ...current, meeting_time: event.target.value }))}/>
            <Select
              label="Meeting Method"
              required
              value={form.meeting_method}
              onChange={(event) => setForm((current) => ({ ...current, meeting_method: event.target.value, venue: "" }))}
              placeholder="Select method"
              options={[
                  { value: "PHYSICAL", label: "Physical" },
                  { value: "VIRTUAL", label: "Virtual" },
              ]}
            />
            {form.meeting_method === "PHYSICAL" && (
              <Input label="Venue" required value={form.venue} onChange={(event) => setForm((current) => ({ ...current, venue: event.target.value }))}/>
            )}
            <Select
              label="Meeting Done?"
              required
              value={form.meeting_occurred}
              onChange={(event) => setForm((current) => ({ ...current, meeting_occurred: event.target.value }))}
              placeholder="Select status"
              options={[
                  { value: "true", label: "Done" },
                  { value: "false", label: "Not done" },
              ]}
            />
            <Select
              label="Continuity"
              required
              value={form.continuity}
              onChange={(event) => setForm((current) => ({ ...current, continuity: event.target.value }))}
              placeholder="Select whether discussions are continuing"
              options={[
                  { value: "CONTINUING", label: "Yes, continuing" },
                  { value: "NOT_CONTINUING", label: "No, not continuing" },
              ]}
            />
          </div>
          <Textarea label="Comments / Current Discussion" required hint="For example: discussing the investment, reviewing terms, or preparing an MOU." value={form.summary} onChange={(event) => setForm((current) => ({ ...current, summary: event.target.value }))}/>
          <div className="flex justify-end"><Button type="submit" loading={saving}>Save Daily Update</Button></div>
        </form>
      </Modal>
    </div>;
};
