import { useEffect, useState } from "react";
import { Download, Eye, FileText, ClipboardCheck } from "lucide-react";
import toast from "react-hot-toast";
import { PageHeader } from "@/components/PageHeader";
import { Tabs } from "@/components/Tabs";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { Modal } from "@/components/Modal";
import { Select } from "@/components/Select";
import { Textarea } from "@/components/Textarea";
import { getAllDocuments } from "@/api/documents";
import { fileUrl } from "@/lib/api";
import { getErrorMessage } from "@/lib/api";
import { downloadFile, openFile } from "@/lib/download";
import { reviewDocument } from "@/api/documents";
import { formatDate } from "@/lib/format";
const categories = [
    { label: "All", value: "ALL" },
    { label: "NDA", value: "NDA" },
    { label: "MOU", value: "MOU" },
    { label: "Pitch Deck", value: "PITCH_DECK" },
    { label: "Business Documents", value: "BUSINESS_PLAN" },
    { label: "Other", value: "OTHER" },
];
export const AdminDocuments = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState("ALL");
    const [reviewing, setReviewing] = useState(null);
    const [reviewStatus, setReviewStatus] = useState("UNDER_REVIEW");
    const [reviewNotes, setReviewNotes] = useState("");
    const [saving, setSaving] = useState(false);
    const load = () => getAllDocuments()
        .then((res) => setDocuments(res.data))
        .catch((error) => toast.error(getErrorMessage(error, "Failed to load documents")));
    useEffect(() => {
        load().finally(() => setLoading(false));
    }, []);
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
    const handleReview = async () => {
        if (!reviewing) return;
        setSaving(true);
        try {
            await reviewDocument(reviewing._id, { status: reviewStatus, review_notes: reviewNotes });
            toast.success("Document review saved");
            setReviewing(null);
            load();
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to review document"));
        } finally {
            setSaving(false);
        }
    };
    const filtered = tab === "ALL" ? documents : documents.filter((d) => d.category === tab);
    return (<div>
      <PageHeader title="Documents" subtitle="All documents uploaded across the TRACE Angel X platform."/>

      <Tabs tabs={categories} value={tab} onChange={(v) => setTab(v)}/>

      <div className="mt-6">
        {loading ? (<PageLoader />) : filtered.length === 0 ? (<EmptyState icon={<FileText className="size-6"/>} title="No documents in this category"/>) : (<Table>
            <Thead>
              <Th>Document</Th>
              <Th>Category</Th>
              <Th>Owner</Th>
              <Th>Uploaded</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </Thead>
            <Tbody>
              {filtered.map((doc) => (<Tr key={doc._id}>
                  <Td className="max-w-[200px] truncate font-medium text-slate-800">{doc.title}</Td>
                  <Td>{doc.category.replace(/_/g, " ")}</Td>
                  <Td>{typeof doc.owner === "string" ? doc.owner : doc.owner.email}</Td>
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
                      {["NDA", "MOU"].includes(doc.category) && (
                        <button onClick={() => {
                          setReviewing(doc);
                          setReviewStatus(doc.status === "VERIFIED" ? "VERIFIED" : "UNDER_REVIEW");
                          setReviewNotes(doc.review_notes || "");
                        }} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-warning-700 hover:bg-warning-50">
                          <ClipboardCheck className="size-3.5"/> Review
                        </button>
                      )}
                    </div>
                  </Td>
                </Tr>))}
            </Tbody>
          </Table>)}
      </div>
      <Modal open={Boolean(reviewing)} onClose={() => setReviewing(null)} title="Review Confidential Document" footer={<>
        <button type="button" onClick={() => setReviewing(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Cancel</button>
        <button type="button" onClick={handleReview} disabled={saving} className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{saving ? "Saving..." : "Save Review"}</button>
      </>}>
        <div className="space-y-4">
          <Select label="Review Status" value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)} options={[
            { label: "Under Review", value: "UNDER_REVIEW" },
            { label: "Verified", value: "VERIFIED" },
            { label: "Resubmission Required", value: "RESUBMISSION_REQUIRED" },
            { label: "Rejected", value: "REJECTED" },
          ]}/>
          <Textarea label="Review Notes" value={reviewNotes} onChange={(e) => setReviewNotes(e.target.value)}/>
        </div>
      </Modal>
    </div>);
};
