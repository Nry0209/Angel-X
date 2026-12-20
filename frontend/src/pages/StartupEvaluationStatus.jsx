import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ClipboardCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { StatusBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { PageLoader } from "@/components/Spinner";
import { Textarea } from "@/components/Textarea";
import { formatDate } from "@/lib/format";
import { getErrorMessage } from "@/lib/api";
import { getMyEvaluationStatus, replyToEvaluation } from "@/api/programme";

export const StartupEvaluationStatus = () => {
    const [evaluation, setEvaluation] = useState(null);
    const [reply, setReply] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    useEffect(() => {
        getMyEvaluationStatus()
            .then((response) => {
                setEvaluation(response.data);
                setReply(response.data.applicant_reply || "");
            })
            .catch((error) => toast.error(getErrorMessage(error, "Failed to load evaluation status")))
            .finally(() => setLoading(false));
    }, []);
    const handleReply = async (event) => {
        event.preventDefault();
        setSaving(true);
        try {
            const response = await replyToEvaluation(reply);
            setEvaluation(response.data);
            toast.success("Reply sent to TRACE");
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to send reply"));
        } finally {
            setSaving(false);
        }
    };
    if (loading) return <PageLoader />;
    return <div>
      <PageHeader title="Application Evaluation" subtitle="Track TRACE's review of your startup and respond to information requests."/>
      {evaluation && <Card>
        <CardHeader title="Evaluation Status" action={<StatusBadge status={evaluation.status}/>}/>
        <CardBody className="space-y-5">
          {evaluation.updatedAt && <p className="text-xs text-slate-400">Last updated {formatDate(evaluation.updatedAt)}</p>}
          {evaluation.decision_reason && <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Decision Reason</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{evaluation.decision_reason}</p>
          </div>}
          {evaluation.applicant_message && <div className="rounded-lg border border-warning-200 bg-warning-50 p-4">
            <p className="text-sm font-semibold text-warning-800">Additional Information Requested</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-warning-900">{evaluation.applicant_message}</p>
            {evaluation.applicant_reply && <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">Your reply: {evaluation.applicant_reply}</p>}
          </div>}
          {evaluation.status === "ADDITIONAL_INFORMATION_REQUIRED" && <form onSubmit={handleReply} className="space-y-3">
            <Textarea label="Your reply to TRACE" value={reply} onChange={(event) => setReply(event.target.value)}/>
            <Button type="submit" loading={saving}><ClipboardCheck className="size-4"/> Send Reply</Button>
          </form>}
          {evaluation.status !== "ADDITIONAL_INFORMATION_REQUIRED" && !evaluation.applicant_message && <p className="text-sm text-slate-500">There are no pending information requests.</p>}
        </CardBody>
      </Card>}
    </div>;
};
