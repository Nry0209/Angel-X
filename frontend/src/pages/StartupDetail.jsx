import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, ExternalLink, Globe, MapPin } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { StageBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { Textarea } from "@/components/Textarea";
import { PageLoader } from "@/components/Spinner";
import { getStartupById } from "@/api/startups";
import { createConnectionRequest } from "@/api/connections";
import { getErrorMessage } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
export const StartupDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [startup, setStartup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [requestOpen, setRequestOpen] = useState(false);
    const [reason, setReason] = useState("");
    const [sending, setSending] = useState(false);
    useEffect(() => {
        if (!id)
            return;
        getStartupById(id)
            .then((res) => setStartup(res.data))
            .finally(() => setLoading(false));
    }, [id]);
    const handleSend = async () => {
        if (!startup)
            return;
        const userId = typeof startup.user === "string" ? startup.user : startup.user._id;
        setSending(true);
        try {
            await createConnectionRequest(userId, reason || "Interested in this startup through TRACE Angel X");
            toast.success("Your request has been sent to TRACE for review");
            setRequestOpen(false);
            setReason("");
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to send request"));
        }
        finally {
            setSending(false);
        }
    };
    if (loading)
        return <PageLoader />;
    if (!startup)
        return <p className="text-sm text-slate-500">Startup not found.</p>;
    return (<div>
      <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800">
        <ArrowLeft className="size-4"/> Back
      </button>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{startup.startup_name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
            {startup.industry && <span>{startup.industry}</span>}
            {startup.location && (<span className="flex items-center gap-1">
                <MapPin className="size-3.5"/> {startup.location}
              </span>)}
          </div>
        </div>
        <StageBadge stage={startup.startup_stage}/>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader title="About"/>
          <CardBody>
            <p className="text-sm text-slate-600">{startup.description || "No description provided."}</p>
            <div className="mt-4 flex gap-4 text-sm">
              {startup.website && (<a href={startup.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary-700 hover:text-primary-800">
                  <Globe className="size-4"/> Website
                </a>)}
              {startup.linkedin_url && (<a href={startup.linkedin_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary-700 hover:text-primary-800">
                  <ExternalLink className="size-4"/> LinkedIn
                </a>)}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Problem & Solution"/>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Problem</p>
              <p className="mt-1 text-sm text-slate-700">{startup.problem || "—"}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Solution</p>
              <p className="mt-1 text-sm text-slate-700">{startup.solution || "—"}</p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Business Model & Market"/>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Business Model</p>
              <p className="mt-1 text-sm text-slate-700">{startup.business_model || "—"}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Target Market</p>
              <p className="mt-1 text-sm text-slate-700">{startup.target_market || "—"}</p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Investment Information"/>
          <CardBody className="grid gap-4 sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Seeking Investment</p>
              <p className="mt-1 text-sm text-slate-700">{startup.investment_seeking ? "Yes" : "No"}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Funding Stage</p>
              <p className="mt-1 text-sm text-slate-700">{startup.funding_stage || "—"}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Investment Sought</p>
              <p className="mt-1 text-sm text-slate-700">{startup.investment_amount ? formatCurrency(startup.investment_amount) : "—"}</p>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-primary-900 p-6 text-center text-white">
          <h3 className="text-lg font-semibold">Interested in this startup?</h3>
          <p className="mt-1 text-sm text-primary-100">
            TRACE facilitates all introductions. Private contact details are never shared directly.
          </p>
          <Button variant="secondary" className="mt-4" onClick={() => setRequestOpen(true)}>
            Request Introduction Through TRACE
          </Button>
        </Card>
      </div>

      <Modal open={requestOpen} onClose={() => setRequestOpen(false)} title="Request Introduction" description="Your request will be sent to TRACE for review. Contact details will only be shared with appropriate approval." footer={<>
            <Button variant="secondary" onClick={() => setRequestOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSend} loading={sending}>
              Send Request
            </Button>
          </>}>
        <Textarea label={`Why would you like to connect with ${startup.startup_name}?`} value={reason} onChange={(e) => setReason(e.target.value)}/>
      </Modal>
    </div>);
};
