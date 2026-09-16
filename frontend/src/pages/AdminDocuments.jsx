import { useEffect, useState } from "react";
import { Download, Eye, FileText } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Tabs } from "@/components/Tabs";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { getAllDocuments } from "@/api/documents";
import { fileUrl } from "@/lib/api";
import { downloadFile } from "@/lib/download";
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
    useEffect(() => {
        getAllDocuments()
            .then((res) => setDocuments(res.data))
            .finally(() => setLoading(false));
    }, []);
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
                      <button onClick={() => window.open(fileUrl(doc.file_url), "_blank")} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50">
                        <Eye className="size-3.5"/> View
                      </button>
                      <button onClick={() => downloadFile(fileUrl(doc.file_url), doc.file_name)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100">
                        <Download className="size-3.5"/> Download
                      </button>
                    </div>
                  </Td>
                </Tr>))}
            </Tbody>
          </Table>)}
      </div>
    </div>);
};
