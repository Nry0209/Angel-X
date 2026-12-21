import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Download, Eye, FilePenLine, FileText } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Tabs } from "@/components/Tabs";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { getMyDocuments, signDocument } from "@/api/documents";
import { fileUrl, getErrorMessage } from "@/lib/api";
import { downloadFile, openFile } from "@/lib/download";
import { formatDate } from "@/lib/format";
import { useAuthStore } from "@/store/authStore";
const commonCategories = [
    { label: "All", value: "ALL" },
    { label: "NDA", value: "NDA" },
    { label: "MOU", value: "MOU" },
];
const startupCategories = [
    { label: "All", value: "ALL" },
    { label: "NDA", value: "NDA" },
    { label: "Business Documents", value: "BUSINESS_PLAN" },
    { label: "Other", value: "OTHER" },
];
export const DocumentsPage = () => {
    const userId = useAuthStore((s) => s.user?.id);
    const userRole = useAuthStore((s) => s.user?.role);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState("ALL");
    const [signingId, setSigningId] = useState(null);
    const isInvestor = userRole === "INVESTOR";
    const categories = isInvestor ? commonCategories : startupCategories;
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
        getMyDocuments()
            .then((res) => setDocuments(res.data))
            .catch((error) => toast.error(getErrorMessage(error, "Failed to load documents")))
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        load();
    }, []);
    const startupDocuments = isInvestor
        ? documents
        : documents.filter((document) => !["MOU", "PITCH_DECK", "PITCH_VIDEO"].includes(document.category));
    const filtered = tab === "ALL" ? startupDocuments : startupDocuments.filter((document) => document.category === tab);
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
      <PageHeader
        title="Documents"
        subtitle={isInvestor
            ? "NDAs and MOUs shared with you by TRACE. Contact TRACE for other documents."
            : "Documents available to your startup. Upload and view pitch decks and videos from Pitch Decks & Videos."}
      />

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
    </div>);
};
