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
    const [mediaType, setMediaType] = useState("PITCH_DECK");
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
            formData.append("media_type", mediaType);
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
      <PageHeader title="Pitch Decks & Videos" subtitle="Upload and view your pitch deck and video submissions in one place."/>
      <Card>
        <CardHeader title="Upload a Pitch Deck or Video"/>
        <CardBody>
          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <Select label="Media Type" value={mediaType} onChange={(event) => {
              setMediaType(event.target.value);
              setFile(null);
            }} options={[
              { label: "Pitch Deck", value: "PITCH_DECK" },
              { label: "Pitch Video", value: "PITCH_VIDEO" },
            ]}/>
            <Select label="Pitch Type" value={pitchType} onChange={(event) => setPitchType(event.target.value)} options={[
              { label: "Initial Pitch", value: "INITIAL" },
              { label: "Revised Pitch", value: "REVISED" },
              { label: "Mini Pitch", value: "MINI_PITCH" },
              { label: "Investor Pitch", value: "INVESTOR_PITCH" },
            ]}/>
            <FileUpload
              label={mediaType === "PITCH_VIDEO" ? "Pitch Video" : "Pitch Deck"}
              accept={mediaType === "PITCH_VIDEO" ? "video/mp4,video/webm,video/quicktime" : ".pdf,.ppt,.pptx"}
              value={file}
              onChange={setFile}
            />
            <Textarea label="Notes for TRACE" className="md:col-span-2" value={notes} onChange={(event) => setNotes(event.target.value)}/>
            <div className="md:col-span-2">
              <p className="mb-3 text-xs text-slate-500">Pitch files are visible only to your startup and TRACE admins. Investors will not see them on the website.</p>
              <Button type="submit" loading={saving}><Upload className="size-4"/> Submit for Review</Button>
            </div>
          </form>
        </CardBody>
      </Card>
      {pitches.length === 0 ? <EmptyState icon={<FileText className="size-6"/>} title="No pitch submissions yet"/> : (
        <Table>
          <Thead><Th>Media</Th><Th>Pitch Type</Th><Th>File</Th><Th>Submitted</Th><Th>Status</Th><Th>Review Notes</Th><Th>Action</Th></Thead>
          <Tbody>{pitches.map((pitch) => <Tr key={pitch._id}>
            <Td>{pitch.media_type ? pitch.media_type.replace("PITCH_", "").replace(/_/g, " ") : "Legacy submission"}</Td>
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
