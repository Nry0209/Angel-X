import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Download, Eye, FilePenLine, FileText, Upload } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Tabs } from "@/components/Tabs";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { Modal } from "@/components/Modal";
import { Input } from "@/components/Input";
import { Select } from "@/components/Select";
import { FileUpload } from "@/components/FileUpload";
import { Checkbox } from "@/components/Checkbox";
import { getMyDocuments, signDocument, uploadDocument } from "@/api/documents";
import { getMyConnections } from "@/api/connections";
import { fileUrl, getErrorMessage } from "@/lib/api";
import { downloadFile, openFile } from "@/lib/download";
import { formatDate } from "@/lib/format";
import { useAuthStore } from "@/store/authStore";
const categories = [
    { label: "All", value: "ALL" },
    { label: "NDA", value: "NDA" },
    { label: "MOU", value: "MOU" },
    { label: "Pitch Deck", value: "PITCH_DECK" },
    { label: "Business Documents", value: "BUSINESS_PLAN" },
    { label: "Other", value: "OTHER" },
];
export const DocumentsPage = () => {
    const userId = useAuthStore((s) => s.user?.id);
    const [documents, setDocuments] = useState([]);
    const [approvedIntroductions, setApprovedIntroductions] = useState([]);
    const [recipients, setRecipients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState("ALL");
    const [uploadOpen, setUploadOpen] = useState(false);
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("OTHER");
    const [file, setFile] = useState(null);
    const [saving, setSaving] = useState(false);
    const [signingId, setSigningId] = useState(null);
    const handleOpen = async (doc) => {
        try {
            await openFile(fileUrl(doc.file_url));
        } catch (error) {
            toast.error(getErrorMessage(error, "Unable to open document"));
        }
    };
    const handleDownload = async (doc) => {
        try {
            await downloadFile(fileUrl(doc.file_url), doc.file_name);
        } catch (error) {
            toast.error(getErrorMessage(error, "Unable to download document"));
        }
    };
    const load = () => {
        setLoading(true);
        getMyDocuments()
            .then((res) => setDocuments(res.data))
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        load();
        getMyConnections()
            .then((res) => setApprovedIntroductions((res.data || []).filter((connection) => connection.status === "ACCEPTED")))
            .catch((error) => toast.error(getErrorMessage(error, "Failed to load approved introductions")));
    }, []);
    const filtered = tab === "ALL" ? documents : documents.filter((d) => d.category === tab);
    const handleUpload = async () => {
        if (!file) {
            toast.error("Please choose a file to upload");
            return;
        }
        setSaving(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("title", title || file.name);
            formData.append("category", category);
            if (recipients.length) formData.append("visible_to", recipients.join(","));
            await uploadDocument(formData);
            toast.success("Document uploaded");
            setUploadOpen(false);
            setTitle("");
            setFile(null);
            setRecipients([]);
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to upload document"));
        }
        finally {
            setSaving(false);
        }
    };
    const handleSign = async (id) => {
        setSigningId(id);
        try {
            await signDocument(id);
            toast.success("Document signed");
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to sign document"));
        }
        finally {
            setSigningId(null);
        }
    };
    return (<div>
      <PageHeader title="Documents" subtitle="NDAs, MOUs and shared files, visible only to those with permission." action={<Button onClick={() => setUploadOpen(true)}>
            <Upload className="size-4"/> Upload Document
          </Button>}/>

      <Tabs tabs={categories} value={tab} onChange={(v) => setTab(v)}/>

      <div className="mt-6">
        {loading ? (<PageLoader />) : filtered.length === 0 ? (<EmptyState icon={<FileText className="size-6"/>} title="No documents in this category"/>) : (<Table>
            <Thead>
              <Th>Document</Th>
              <Th>Category</Th>
              <Th>Uploaded</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </Thead>
            <Tbody>
              {filtered.map((doc) => {
                const alreadySigned = doc.signed_by.includes(userId || "");
                return (<Tr key={doc._id}>
                    <Td className="max-w-[220px] truncate font-medium text-slate-800">{doc.title}</Td>
                    <Td>{doc.category.replace(/_/g, " ")}</Td>
                    <Td>{formatDate(doc.createdAt)}</Td>
                    <Td>
                      <StatusBadge status={doc.status}/>
                    </Td>
                    <Td>
                      <div className="flex gap-2">
                        <button onClick={() => handleOpen(doc)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50">
                          <Eye className="size-3.5"/> View
                        </button>
                        <button onClick={() => handleDownload(doc)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100">
                          <Download className="size-3.5"/> Download
                        </button>
                        {(doc.category === "NDA" || doc.category === "MOU") && doc.status === "VERIFIED" && !alreadySigned && (<button onClick={() => handleSign(doc._id)} disabled={signingId === doc._id} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-success-700 hover:bg-success-50 disabled:opacity-50">
                            <FilePenLine className="size-3.5"/> Sign
                          </button>)}
                      </div>
                    </Td>
                  </Tr>);
            })}
            </Tbody>
          </Table>)}
      </div>

      <Modal open={uploadOpen} onClose={() => setUploadOpen(false)} title="Upload Document" footer={<>
            <Button variant="secondary" onClick={() => setUploadOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpload} loading={saving}>
              Upload
            </Button>
          </>}>
        <div className="space-y-4">
          <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Signed NDA - TRACE"/>
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)} options={categories.filter((c) => c.value !== "ALL")}/>
          {approvedIntroductions.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-slate-700">Share with an approved introduction (optional)</p>
              {approvedIntroductions.map((connection) => {
                const other = String(connection.requester?._id) === String(userId) ? connection.target : connection.requester;
                if (!other?._id) return null;
                return <Checkbox
                  key={connection._id}
                  label={`${other.role === "INVESTOR" ? "Investor" : "Startup"} (${other.email || "approved participant"})`}
                  checked={recipients.includes(other._id)}
                  onChange={(e) => setRecipients((current) => e.target.checked
                    ? [...new Set([...current, other._id])]
                    : current.filter((id) => id !== other._id))}
                />;
              })}
            </div>
          )}
          <FileUpload label="File" value={file} onChange={setFile}/>
        </div>
      </Modal>
    </div>);
};
