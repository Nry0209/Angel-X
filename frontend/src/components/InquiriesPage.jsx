import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { MessageCircleQuestion, Send } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { Select } from "@/components/Select";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { FileUpload } from "@/components/FileUpload";
import { Button } from "@/components/Button";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { createInquiry, getMyInquiries } from "@/api/inquiries";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
const categoryOptions = [
    { label: "Angel X Program", value: "ANGEL_X" },
    { label: "Investment", value: "INVESTMENT" },
    { label: "Event", value: "EVENT" },
    { label: "Startup", value: "STARTUP" },
    { label: "Investor", value: "INVESTOR" },
    { label: "Technical", value: "TECHNICAL" },
    { label: "Other", value: "OTHER" },
];
export const InquiriesPage = () => {
    const [inquiries, setInquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState("ANGEL_X");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [attachment, setAttachment] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const load = () => {
        setLoading(true);
        getMyInquiries()
            .then((res) => setInquiries(res.data))
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        load();
    }, []);
    const handleSubmit = async () => {
        if (!subject || !message) {
            toast.error("Subject and message are required");
            return;
        }
        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append("category", category);
            formData.append("subject", subject);
            formData.append("message", message);
            if (attachment)
                formData.append("attachment", attachment);
            await createInquiry(formData);
            toast.success("Your inquiry has been submitted");
            setSubject("");
            setMessage("");
            setAttachment(null);
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to submit inquiry"));
        }
        finally {
            setSubmitting(false);
        }
    };
    return (<div>
      <PageHeader title="Have a Question?" subtitle="Send an inquiry directly to the TRACE Angel X team."/>

      <Card className="mb-8">
        <CardHeader title="Submit an Inquiry"/>
        <CardBody className="space-y-4">
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)} options={categoryOptions}/>
          <Input label="Subject" required value={subject} onChange={(e) => setSubject(e.target.value)}/>
          <Textarea label="Message" required value={message} onChange={(e) => setMessage(e.target.value)} rows={5}/>
          <FileUpload label="Attachment (optional)" value={attachment} onChange={setAttachment}/>
          <Button onClick={handleSubmit} loading={submitting}>
            <Send className="size-4"/> Submit Inquiry
          </Button>
        </CardBody>
      </Card>

      <h2 className="mb-3 text-base font-semibold text-slate-900">Inquiry History</h2>
      {loading ? (<PageLoader />) : inquiries.length === 0 ? (<EmptyState icon={<MessageCircleQuestion className="size-6"/>} title="No inquiries submitted yet"/>) : (<Table>
          <Thead>
            <Th>Subject</Th>
            <Th>Category</Th>
            <Th>Date</Th>
            <Th>Status</Th>
          </Thead>
          <Tbody>
            {inquiries.map((inq) => (<Tr key={inq._id}>
                <Td className="max-w-[240px] truncate font-medium text-slate-800">{inq.subject}</Td>
                <Td>{inq.category?.replace(/_/g, " ") || "—"}</Td>
                <Td>{formatDate(inq.createdAt)}</Td>
                <Td>
                  <StatusBadge status={inq.status}/>
                </Td>
              </Tr>))}
          </Tbody>
        </Table>)}
    </div>);
};
