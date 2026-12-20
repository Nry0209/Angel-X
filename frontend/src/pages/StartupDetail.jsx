import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, ExternalLink, Globe, Mail, MapPin, Phone } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { Badge, StageBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { Textarea } from "@/components/Textarea";
import { Checkbox } from "@/components/Checkbox";
import { PageLoader } from "@/components/Spinner";
import { getStartupById } from "@/api/startups";
import { createConnectionRequest } from "@/api/connections";
import { getErrorMessage } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
export const StartupDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const category = new URLSearchParams(location.search).get("category") || "TRACE_NETWORK";
    const [startup, setStartup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [requestOpen, setRequestOpen] = useState(false);
    const [reason, setReason] = useState("");
    const [investorConsent, setInvestorConsent] = useState(false);
    const [sending, setSending] = useState(false);
    useEffect(() => {
        if (!id)
            return;
        getStartupById(id, category)
            .then((res) => setStartup(res.data))
            .finally(() => setLoading(false));
    }, [id, category]);
    const handleSend = async () => {
        if (!startup)
            return;
        setSending(true);
        try {
            await createConnectionRequest(
                startup._id,
                reason,
                category === "ANGEL_X_CURATED" ? "ANGEL_X" : "TRACE_NETWORK",
                investorConsent
            );
            toast.success("Your interest has been sent to TRACE for review");
            setRequestOpen(false);
            setReason("");
            setInvestorConsent(false);
            const refreshed = await getStartupById(startup._id, category);
            setStartup(refreshed.data);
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
    if (startup.record_type === "COHORT_APPLICATION") {
        return (<div>
          <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800">
            <ArrowLeft className="size-4"/> Back
          </button>

          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{startup.startup_name}</h1>
              <p className="mt-2 text-sm text-slate-500">Angel X final investor-pitch participant</p>
            </div>
            <Badge tone="primary">Cohort {startup.cohort_year}</Badge>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader title="Startup Pitch"/>
              <CardBody>
                <p className="whitespace-pre-wrap text-sm text-slate-600">{startup.description || "No pitch description provided."}</p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm">
                  {startup.website_or_social && (
                    <a href={startup.website_or_social} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary-700 hover:text-primary-800">
                      <Globe className="size-4"/> Website / Social
                    </a>
                  )}
                  {startup.demo_video_url && (
                    <a href={startup.demo_video_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary-700 hover:text-primary-800">
                      <ExternalLink className="size-4"/> Demo video
                    </a>
                  )}
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardHeader title="Investment Information"/>
              <CardBody className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Investment Sought (LKR)</p>
                  <p className="mt-1 text-sm text-slate-700">{startup.investment_sought_lkr || "—"}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Equity Offered</p>
                  <p className="mt-1 text-sm text-slate-700">{startup.equity_offered_percent ? `${startup.equity_offered_percent}%` : "—"}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Gross Sales Revenue YTD</p>
                  <p className="mt-1 text-sm text-slate-700">
                    {[startup.gross_sales_revenue_ytd_a, startup.gross_sales_revenue_ytd_b].filter(Boolean).join(" / ") || "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Seeking Investment</p>
                  <p className="mt-1 text-sm text-slate-700">{startup.investment_seeking ? "Yes" : "Not specified"}</p>
                </div>
              </CardBody>
            </Card>

            {startup.use_of_funds_and_vision && (
              <Card>
                <CardHeader title="Use of Funds and Vision"/>
                <CardBody>
                  <p className="whitespace-pre-wrap text-sm text-slate-600">{startup.use_of_funds_and_vision}</p>
                </CardBody>
              </Card>
            )}

            <Card className="border-primary-100 bg-primary-50 p-5">
              <p className="text-sm text-primary-900">
                This startup was included as a final investor-pitch participant for its cohort. This does not confirm that an investment was made.
                Contact details are not shown. Since this record does not have a TRACE website account, introductions cannot yet be requested through the platform.
              </p>
            </Card>
          </div>
        </div>);
    }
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

        {startup.contact_access_status === "ACCEPTED" && (
          <Card>
            <CardHeader title="Contact Details"/>
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Mail className="size-4 text-primary-700"/> {startup.official_email || "Not provided"}
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-700">
                <Phone className="size-4 text-primary-700"/> {startup.phone || "Not provided"}
              </div>
            </CardBody>
          </Card>
        )}

        <Card className="bg-primary-900 p-6 text-center text-white">
          <h3 className="text-lg font-semibold">Interested in this startup?</h3>
          <p className="mt-1 text-sm text-primary-100">
            {startup.contact_access_status === "ACCEPTED"
                ? "Contact access has been approved by TRACE."
                : "TRACE reviews investor interest and coordinates consent before sharing contact details."}
          </p>
          <Button
            variant="secondary"
            className="mt-4"
            disabled={["PENDING", "UNDER_REVIEW", "STARTUP_CONSENT_PENDING", "ACCEPTED"].includes(startup.contact_access_status)}
            onClick={() => setRequestOpen(true)}
          >
            {startup.contact_access_status === "ACCEPTED"
                ? "Introduction Approved"
                : ["PENDING", "UNDER_REVIEW", "STARTUP_CONSENT_PENDING"].includes(startup.contact_access_status)
                    ? "Interest Under TRACE Review"
                    : "Express Interest"}
          </Button>
        </Card>
      </div>

      <Modal open={requestOpen} onClose={() => setRequestOpen(false)} title="Express Investment Interest" description="TRACE will review your interest, obtain startup consent, and coordinate any introduction. Your identity is not shared until the introduction is approved." footer={<>
            <Button variant="secondary" onClick={() => setRequestOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSend} loading={sending} disabled={!investorConsent}>
              Send Interest
            </Button>
          </>}>
        <Textarea label={`Why would you like to connect with ${startup.startup_name}?`} value={reason} onChange={(e) => setReason(e.target.value)}/>
        <div className="mt-4">
          <Checkbox
            label="I consent to TRACE sharing my identity and this message with the startup if the introduction is approved."
            checked={investorConsent}
            onChange={(e) => setInvestorConsent(e.target.checked)}
          />
        </div>
      </Modal>
    </div>);
};
