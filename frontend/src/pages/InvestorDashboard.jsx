import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight, Building2, Download, Eye, FilePenLine, FileText } from "lucide-react";
import { MemberHome } from "@/components/MemberHome";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { StartupCard } from "@/components/StartupCard";
import { StatusBadge } from "@/components/Badge";
import { getStartupDirectory } from "@/api/startups";
import { getMyDocuments, signDocument } from "@/api/documents";
import { useFetch } from "@/hooks/useFetch";
import { useAuthStore } from "@/store/authStore";
import { fileUrl, getErrorMessage } from "@/lib/api";
import { downloadFile, openFile } from "@/lib/download";
import { formatDate } from "@/lib/format";

const InvestorDocumentsSection = () => {
  const userId = useAuthStore((s) => s.user?.id);
  const { data, loading, refetch } = useFetch(getMyDocuments);
  const [signingId, setSigningId] = useState(null);
  const documents = data?.data || [];

  if (loading || documents.length === 0) return null;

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

  const handleSign = async (id) => {
    setSigningId(id);
    try {
      await signDocument(id);
      toast.success("Document signed");
      refetch();
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to sign document"));
    } finally {
      setSigningId(null);
    }
  };

  return (
    <section
      id="documents"
      tabIndex={-1}
      className="w-full border-t border-slate-200/70 bg-white py-12 sm:py-16"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-100 px-3.5 py-1 text-xs font-semibold text-primary-800">
            <FileText className="size-3.5" />
            Confidential Agreements
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Shared Documents
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Review, download, and sign NDA or MOU documents shared with you by TRACE.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => {
            const alreadySigned = doc.signed_by?.includes(userId || "");
            const canSign =
              ["NDA", "MOU"].includes(doc.category) &&
              doc.status === "VERIFIED" &&
              !alreadySigned;
            return (
              <article
                key={doc._id}
                className="flex flex-col justify-between rounded-2xl border border-primary-100 bg-white p-5 shadow-xs transition hover:border-primary-300 hover:shadow-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-primary-700">
                      <FileText className="size-3.5" />
                      {doc.category.replace(/_/g, " ")}
                    </span>
                    <StatusBadge status={doc.status} />
                  </div>
                  <h3 className="mt-3 truncate text-base font-bold text-slate-900" title={doc.title}>
                    {doc.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Uploaded {formatDate(doc.createdAt)}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3.5">
                  <button
                    type="button"
                    onClick={() => handleOpen(doc)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700 transition hover:bg-primary-100"
                  >
                    <Eye className="size-3.5" /> View
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(doc)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Download className="size-3.5" /> Download
                  </button>
                  {canSign && (
                    <button
                      type="button"
                      onClick={() => handleSign(doc._id)}
                      disabled={signingId === doc._id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-primary-800 disabled:opacity-50"
                    >
                      <FilePenLine className="size-3.5" />
                      {signingId === doc._id ? "Signing..." : "Sign"}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const InvestorDashboard = () => {
  const directory = useFetch(() => getStartupDirectory({ category: "ANGEL_X_CURATED" }));
  const startups = directory.data?.data || [];
  return (
    <>
      <MemberHome startupCount={directory.data?.pagination?.total ?? directory.data?.data.length}>
        <section id="startups" tabIndex={-1} className="w-full border-b border-slate-200/70 bg-slate-100/75 py-10 sm:py-14 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:flex-col lg:justify-center">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">Angel X network</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Featured Startups</h2>
              <Link to="/investor/startups" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline">
                View all startups <ArrowRight className="size-4" />
              </Link>
            </div>
            {directory.loading ? <Spinner /> : directory.error ? <p role="alert">{directory.error}</p> :
              startups.length === 0 ? <EmptyState icon={<Building2 className="size-6" />} title="No startups available yet" /> :
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {startups.slice(0, 6).map(s => <StartupCard key={s._id} startup={s} viewPath={"/investor/startups/" + s._id + "?category=ANGEL_X_CURATED"} />)}
              </div>}
          </div>
        </section>
      </MemberHome>
      <InvestorDocumentsSection />
    </>
  );
};
