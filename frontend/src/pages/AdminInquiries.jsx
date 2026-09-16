import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { MessageCircleQuestion, Send } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Tabs } from "@/components/Tabs";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { Modal } from "@/components/Modal";
import { Textarea } from "@/components/Textarea";
import { Button } from "@/components/Button";
import { formatDateTime } from "@/lib/format";
import { getErrorMessage } from "@/lib/api";
import { getAllInquiries, getInquiry, respondToInquiry } from "@/api/inquiries";
const tabs = [
    { label: "Pending", value: "PENDING" },
    { label: "In Progress", value: "IN_PROGRESS" },
    { label: "Responded", value: "RESPONDED" },
    { label: "Closed", value: "CLOSED" },
];
export const AdminInquiries = () => {
    const [status, setStatus] = useState("PENDING");
    const [inquiries, setInquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [active, setActive] = useState(null);
    const [response, setResponse] = useState("");
    const [sending, setSending] = useState(false);
    const load = () => {
        setLoading(true);
        getAllInquiries(status)
            .then((res) => setInquiries(res.data))
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status]);
    const openInquiry = async (id) => {
        const res = await getInquiry(id);
        setActive(res.data);
    };
    const handleRespond = async (closeAfter = false) => {
        if (!active || !response)
            return;
        setSending(true);
        try {
            await respondToInquiry(active._id, response, closeAfter ? "CLOSED" : "RESPONDED");
            toast.success("Response sent");
            setActive(null);
            setResponse("");
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to send response"));
        }
        finally {
            setSending(false);
        }
    };
    return (<div>
      <PageHeader title="Inquiry Management" subtitle="Respond to member questions and requests."/>

      <Tabs tabs={tabs} value={status} onChange={(v) => setStatus(v)}/>

      <div className="mt-6">
        {loading ? (<PageLoader />) : inquiries.length === 0 ? (<EmptyState icon={<MessageCircleQuestion className="size-6"/>} title="No inquiries in this category"/>) : (<Table>
            <Thead>
              <Th>Subject</Th>
              <Th>From</Th>
              <Th>Category</Th>
              <Th>Date</Th>
              <Th>Status</Th>
            </Thead>
            <Tbody>
              {inquiries.map((inq) => (<Tr key={inq._id} className="cursor-pointer" onClick={() => openInquiry(inq._id)}>
                  <Td className="max-w-[220px] truncate font-medium text-slate-800">{inq.subject}</Td>
                  <Td>{typeof inq.user === "string" ? inq.user : inq.user.email}</Td>
                  <Td>{inq.category?.replace(/_/g, " ") || "—"}</Td>
                  <Td>{formatDateTime(inq.createdAt)}</Td>
                  <Td>
                    <StatusBadge status={inq.status}/>
                  </Td>
                </Tr>))}
            </Tbody>
          </Table>)}
      </div>

      <Modal open={Boolean(active)} onClose={() => setActive(null)} title={active?.subject} size="lg">
        {active && (<div className="space-y-4">
            <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-700">{active.message}</div>

            {active.responses.length > 0 && (<div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Response History</p>
                {active.responses.map((r, i) => (<div key={i} className="rounded-lg border border-slate-100 p-3 text-sm text-slate-600">
                    <p>{r.message}</p>
                    <p className="mt-1 text-xs text-slate-400">{formatDateTime(r.responded_at)}</p>
                  </div>))}
              </div>)}

            <Textarea label="Your Response" value={response} onChange={(e) => setResponse(e.target.value)} rows={4}/>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <Button variant="secondary" onClick={() => handleRespond(true)} loading={sending}>
                Respond & Close
              </Button>
              <Button onClick={() => handleRespond(false)} loading={sending}>
                <Send className="size-4"/> Send Response
              </Button>
            </div>
          </div>)}
      </Modal>
    </div>);
};
