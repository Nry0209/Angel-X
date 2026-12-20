import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FileText, Upload } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { Select } from "@/components/Select";
import { Textarea } from "@/components/Textarea";
import { FileUpload } from "@/components/FileUpload";
import { formatDate } from "@/lib/format";
import { fileUrl, getErrorMessage } from "@/lib/api";
import { openFile } from "@/lib/download";
import { getMyPitchSubmissions, submitPitch } from "@/api/programme";

export const StartupPitches = () => {
    const [pitches, setPitches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [pitchType, setPitchType] = useState("INITIAL");
    const [notes, setNotes] = useState("");
    const [file, setFile] = useState(null);
    const load = () => getMyPitchSubmissions()
        .then((response) => setPitches(response.data || []))
        .catch((error) => toast.error(getErrorMessage(error, "Failed to load pitch submissions")));
    useEffect(() => {
        load().finally(() => setLoading(false));
    }, []);
    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!file) {
            toast.error("Choose a pitch file to submit");
            return;
        }
        setSaving(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("pitch_type", pitchType);
            formData.append("notes", notes);
            await submitPitch(formData);
            toast.success("Pitch submitted for TRACE review");
            setFile(null);
            setNotes("");
            load();
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to submit pitch"));
        } finally {
            setSaving(false);
        }
    };
    const handleOpen = async (pitch) => {
        try {
            await openFile(fileUrl(pitch.file_url));
        } catch (error) {
            toast.error(getErrorMessage(error, "Unable to open pitch file"));
        }
    };
    if (loading) return <PageLoader />;
    return <div className="space-y-6">
      <PageHeader title="Pitch Submissions" subtitle="Submit your pitch materials and follow TRACE's review decisions."/>
      <Card>
        <CardHeader title="Submit Pitch"/>
        <CardBody>
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <Select label="Pitch Type" value={pitchType} onChange={(event) => setPitchType(event.target.value)} options={[
              { label: "Initial Pitch", value: "INITIAL" },
              { label: "Revised Pitch", value: "REVISED" },
              { label: "Mini Pitch", value: "MINI_PITCH" },
              { label: "Investor Pitch", value: "INVESTOR_PITCH" },
            ]}/>
            <FileUpload label="Pitch File" accept=".pdf,.ppt,.pptx,video/mp4,video/webm,video/quicktime" value={file} onChange={setFile}/>
            <Textarea label="Notes for TRACE" className="md:col-span-2" value={notes} onChange={(event) => setNotes(event.target.value)}/>
            <div className="md:col-span-2"><Button type="submit" loading={saving}><Upload className="size-4"/> Submit for Review</Button></div>
          </form>
        </CardBody>
      </Card>
      {pitches.length === 0 ? <EmptyState icon={<FileText className="size-6"/>} title="No pitch submissions yet"/> : (
        <Table>
          <Thead><Th>Type</Th><Th>File</Th><Th>Submitted</Th><Th>Status</Th><Th>Review Notes</Th><Th>Action</Th></Thead>
          <Tbody>{pitches.map((pitch) => <Tr key={pitch._id}>
            <Td>{pitch.pitch_type.replace(/_/g, " ")}</Td>
            <Td className="max-w-[200px] truncate">{pitch.file_name}</Td>
            <Td>{formatDate(pitch.createdAt)}</Td>
            <Td><StatusBadge status={pitch.status}/></Td>
            <Td className="max-w-[240px] truncate">{pitch.review_notes || "—"}</Td>
            <Td><Button variant="secondary" onClick={() => handleOpen(pitch)}>View file</Button></Td>
          </Tr>)}</Tbody>
        </Table>
      )}
    </div>;
};
