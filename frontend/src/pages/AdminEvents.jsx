import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Bell, CalendarDays, CheckCircle2, Pencil, Plus, XCircle } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { Select } from "@/components/Select";
import { Checkbox } from "@/components/Checkbox";
import { Modal } from "@/components/Modal";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { formatDate } from "@/lib/format";
import { getErrorMessage } from "@/lib/api";
import { cancelEvent, completeEvent, createEvent, getEvents, notifyEventParticipants, updateEvent } from "@/api/events";
import { getAdminCohorts } from "@/api/cohorts";
const eventTypes = [
    { label: "Kickoff", value: "KICKOFF" },
    { label: "Capacity Building", value: "CAPACITY_BUILDING" },
    { label: "Mini Pitch", value: "MINI_PITCH" },
    { label: "Investor Session", value: "INVESTOR_SESSION" },
    { label: "Startup Session", value: "STARTUP_SESSION" },
    { label: "Angels Meetup", value: "ANGELS_MEETUP" },
    { label: "Closed Door Pitch", value: "CLOSED_DOOR_PITCH" },
    { label: "Negotiation", value: "NEGOTIATION" },
    { label: "Other", value: "OTHER" },
];
const emptyForm = {
    event_name: "",
    event_type: "OTHER",
    event_date: "",
    start_time: "",
    end_time: "",
    venue: "",
    meeting_link: "",
    speaker: "",
    description: "",
    cohort: "",
    target_audience: ["STARTUP", "INVESTOR"],
};
export const AdminEvents = () => {
    const [events, setEvents] = useState([]);
    const [cohorts, setCohorts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const load = () => {
        setLoading(true);
        Promise.all([getEvents(), getAdminCohorts()])
            .then(([eventsRes, cohortsRes]) => {
            setEvents(eventsRes.data);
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
    const openEdit = (event) => {
        setEditing(event);
        setForm({
            event_name: event.event_name,
            event_type: event.event_type || "OTHER",
            event_date: event.event_date ? event.event_date.slice(0, 10) : "",
            start_time: event.start_time || "",
            end_time: event.end_time || "",
            venue: event.venue || "",
            meeting_link: event.meeting_link || "",
            speaker: event.speaker || "",
            description: event.description || "",
            cohort: typeof event.cohort === "string" ? event.cohort : event.cohort?._id || "",
            target_audience: event.target_audience || ["STARTUP", "INVESTOR"],
        });
        setModalOpen(true);
    };
    const toggleAudience = (role) => setForm((f) => ({
        ...f,
        target_audience: f.target_audience.includes(role)
            ? f.target_audience.filter((r) => r !== role)
            : [...f.target_audience, role],
    }));
    const handleSave = async () => {
        if (!form.event_name) {
            toast.error("Event name is required");
            return;
        }
        setSaving(true);
        try {
            const payload = { ...form, cohort: form.cohort || undefined };
            if (editing) {
                await updateEvent(editing._id, payload);
                toast.success("Event updated");
            }
            else {
                await createEvent(payload);
                toast.success("Event created");
            }
            setModalOpen(false);
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to save event"));
        }
        finally {
            setSaving(false);
        }
    };
    const handleCancel = async (id) => {
        try {
            await cancelEvent(id);
            toast.success("Event cancelled");
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to cancel event"));
        }
    };
    const handleComplete = async (id) => {
        try {
            await completeEvent(id);
            toast.success("Event marked as completed");
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to update event"));
        }
    };
    const handleNotify = async (id) => {
        try {
            const res = await notifyEventParticipants(id);
            toast.success(res.message || "Participants notified");
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to notify participants"));
        }
    };
    return (<div>
      <PageHeader title="Events" subtitle="Create and manage TRACE Angel X sessions." action={<Button onClick={openCreate}>
            <Plus className="size-4"/> Create Event
          </Button>}/>

      {loading ? (<PageLoader />) : events.length === 0 ? (<EmptyState icon={<CalendarDays className="size-6"/>} title="No events yet" action={<Button onClick={openCreate}>Create your first event</Button>}/>) : (<Table>
          <Thead>
            <Th>Event</Th>
            <Th>Type</Th>
            <Th>Date</Th>
            <Th>Status</Th>
            <Th>Actions</Th>
          </Thead>
          <Tbody>
            {events.map((event) => (<Tr key={event._id}>
                <Td className="font-medium text-slate-800">{event.event_name}</Td>
                <Td>{event.event_type?.replace(/_/g, " ")}</Td>
                <Td>{formatDate(event.event_date)}</Td>
                <Td>
                  <StatusBadge status={event.status}/>
                </Td>
                <Td>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => openEdit(event)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50">
                      <Pencil className="size-3.5"/> Edit
                    </button>
                    <button onClick={() => handleNotify(event._id)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100">
                      <Bell className="size-3.5"/> Notify
                    </button>
                    {event.status !== "COMPLETED" && event.status !== "CANCELLED" && (<>
                        <button onClick={() => handleComplete(event._id)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-success-700 hover:bg-success-50">
                          <CheckCircle2 className="size-3.5"/> Complete
                        </button>
                        <button onClick={() => handleCancel(event._id)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-danger-600 hover:bg-danger-50">
                          <XCircle className="size-3.5"/> Cancel
                        </button>
                      </>)}
                  </div>
                </Td>
              </Tr>))}
          </Tbody>
        </Table>)}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Event" : "Create Event"} size="lg">
        <div className="space-y-4">
          <Input label="Event Name" required value={form.event_name} onChange={(e) => setForm((f) => ({ ...f, event_name: e.target.value }))}/>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Event Type" value={form.event_type} onChange={(e) => setForm((f) => ({ ...f, event_type: e.target.value }))} options={eventTypes}/>
            <Select label="Cohort" value={form.cohort} onChange={(e) => setForm((f) => ({ ...f, cohort: e.target.value }))} placeholder="No cohort" options={cohorts.map((c) => ({ label: `${c.cohort_name} (${c.year})`, value: c._id }))}/>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input label="Date" type="date" value={form.event_date} onChange={(e) => setForm((f) => ({ ...f, event_date: e.target.value }))}/>
            <Input label="Start Time" type="time" value={form.start_time} onChange={(e) => setForm((f) => ({ ...f, start_time: e.target.value }))}/>
            <Input label="End Time" type="time" value={form.end_time} onChange={(e) => setForm((f) => ({ ...f, end_time: e.target.value }))}/>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Venue" value={form.venue} onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}/>
            <Input label="Meeting Link" value={form.meeting_link} onChange={(e) => setForm((f) => ({ ...f, meeting_link: e.target.value }))} placeholder="https://"/>
          </div>
          <Input label="Speaker" value={form.speaker} onChange={(e) => setForm((f) => ({ ...f, speaker: e.target.value }))}/>
          <Textarea label="Description" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}/>
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">Target Audience</p>
            <div className="flex gap-5">
              <Checkbox label="Startups" checked={form.target_audience.includes("STARTUP")} onChange={() => toggleAudience("STARTUP")}/>
              <Checkbox label="Investors" checked={form.target_audience.includes("INVESTOR")} onChange={() => toggleAudience("INVESTOR")}/>
              <Checkbox label="Admin" checked={form.target_audience.includes("TRACE ADMIN")} onChange={() => toggleAudience("TRACE ADMIN")}/>
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} loading={saving}>
              {editing ? "Save Changes" : "Create Event"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>);
};
