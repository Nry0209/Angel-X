import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, Building2, ExternalLink, Globe, Mail, MapPin, Phone } from "lucide-react";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { Badge, StageBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { Textarea } from "@/components/Textarea";
import { Checkbox } from "@/components/Checkbox";
import { PageLoader } from "@/components/Spinner";
import { ProtectedImage } from "@/components/ProtectedImage";
import { getStartupById } from "@/api/startups";
import { createCohortContactRequest, createConnectionRequest } from "@/api/connections";
import { getErrorMessage } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import { getCuratedStartupLogo } from "@/data/curatedStartupLogos";
import { useAuthStore } from "@/store/authStore";
import { getMyProfile } from "@/api/profile";

const StartupLogo = ({ startup }) => {
    const [failed, setFailed] = useState(false);
    const mappedLogo = getCuratedStartupLogo(startup.startup_name);
    const logoUrl = startup.logo_url || mappedLogo;
    const isStaticLogo = startup.logo_url?.startsWith("/startup-logos/") || (!startup.logo_url && Boolean(mappedLogo));

    return (
      <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-br from-primary-950 via-primary-800 to-slate-900 p-2 shadow-sm">
        <Building2 className="size-9 text-white/40"/>
        {logoUrl && !failed && (isStaticLogo ? (
          <img
            src={logoUrl}
            alt={`${startup.startup_name} logo`}
            className="absolute inset-0 h-full w-full bg-white object-contain p-2"
            onError={() => setFailed(true)}
          />
        ) : (
          <ProtectedImage
            src={logoUrl}
            alt={`${startup.startup_name} logo`}
            className="absolute inset-0 h-full w-full bg-white object-contain p-2"
          />
        ))}
      </div>
    );
};

export const StartupDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const category = new URLSearchParams(location.search).get("category") || "TRACE_NETWORK";
    const isStartupViewer = useAuthStore((state) => state.user?.role === "STARTUP");
    const [viewerNdaStatus, setViewerNdaStatus] = useState(isStartupViewer ? null : "CHECKING");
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
    useEffect(() => {
        if (isStartupViewer) return;
        getMyProfile()
            .then((res) => setViewerNdaStatus(res.data?.nda_status || "PENDING"))
            .catch(() => setViewerNdaStatus("UNAVAILABLE"));
    }, [isStartupViewer]);
    const handleSend = async () => {
        if (!startup)
            return;
        setSending(true);
        try {
            if (startup.record_type === "COHORT_APPLICATION") {
                await createCohortContactRequest(startup._id, reason, investorConsent);
                toast.success("Your contact request has been sent to TRACE for review");
            } else {
                await createConnectionRequest(
                    startup._id,
                    reason,
                    category === "ANGEL_X_CURATED" ? "ANGEL_X" : "TRACE_NETWORK",
                    investorConsent
                );
                toast.success(isStartupViewer ? "Your connection request has been sent to TRACE for review" : "Your interest has been sent to TRACE for review");
            }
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
    const requestStatus = startup.contact_access_status;
    const requestPending = ["PENDING", "UNDER_REVIEW", "STARTUP_CONSENT_PENDING"].includes(requestStatus);
    const requestApproved = requestStatus === "ACCEPTED";
    if (isStartupViewer) {
        return (<div>
          <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800">
            <ArrowLeft className="size-4"/> Back to Angel X startups
          </button>
          <Card>
            <CardBody className="flex flex-col gap-5 sm:flex-row">
              <StartupLogo startup={startup}/>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">{startup.industry || "Domain not specified"}</p>
                <h1 className="mt-1 text-2xl font-bold text-slate-900">{startup.startup_name}</h1>
                <p className="mt-1 text-sm text-slate-500">Cohort {startup.cohort_year || "—"}</p>
                <div className="mt-4 border-t border-slate-100 pt-4">
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">About the product</h2>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{startup.about_product || "Product description not provided."}</p>
                </div>
              </div>
            </CardBody>
          </Card>
          <Card className="mt-5 border-primary-100 bg-primary-50/50">
            <CardBody>
              {requestApproved ? (
                <>
                  <h2 className="font-semibold text-primary-950">Connection approved by TRACE</h2>
                  <div className="mt-3 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
                    {startup.founder_name && <p><span className="font-semibold">Founder:</span> {startup.founder_name}</p>}
                    {startup.official_email && <p><span className="font-semibold">Contact email:</span> <a className="text-primary-700 hover:underline" href={`mailto:${startup.official_email}`}>{startup.official_email}</a></p>}
                    {startup.phone && <p><span className="font-semibold">Phone:</span> {startup.phone}</p>}
                  </div>
                </>
              ) : (
                <>
                  <h2 className="font-semibold text-primary-950">{requestPending ? "Connection request under review" : "Want to connect with this startup?"}</h2>
                  <p className="mt-1 text-sm text-slate-600">TRACE admins review the request. If approved, the founder’s name and contact details will appear here.</p>
                  <Button className="mt-4" disabled={requestPending} onClick={() => setRequestOpen(true)}>
                    {requestPending ? "Request sent for review" : "Request connection"}
                  </Button>
                </>
              )}
            </CardBody>
          </Card>
          <Modal
            open={requestOpen}
            onClose={() => setRequestOpen(false)}
            title="Request startup connection"
            description="TRACE admins will review your request. Founder contact details stay private unless an admin approves it."
            footer={<>
              <Button variant="secondary" onClick={() => setRequestOpen(false)}>Cancel</Button>
              <Button onClick={handleSend} loading={sending} disabled={!investorConsent}>Send request</Button>
            </>}
          >
            <Textarea label={`Why would you like to connect with ${startup.startup_name}?`} value={reason} onChange={(event) => setReason(event.target.value)}/>
            <div className="mt-4">
              <Checkbox
                label="I consent to TRACE sharing my startup identity and this request with the selected startup if approved."
                checked={investorConsent}
                onChange={(event) => setInvestorConsent(event.target.checked)}
              />
            </div>
          </Modal>
        </div>);
    }
    if (startup.record_type === "COHORT_APPLICATION") {
        return (<div>
          <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800">
            <ArrowLeft className="size-4"/> Back
          </button>

          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <StartupLogo startup={startup}/>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{startup.startup_name}</h1>
                <p className="mt-2 text-sm text-slate-500">Angel X final Angel-pitch participant</p>
              </div>
            </div>
            <Badge tone="primary">Cohort {startup.cohort_year}</Badge>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader title="Startup Pitch"/>
              <CardBody>
                <p className="whitespace-pre-wrap text-sm text-slate-600">{startup.description || "No pitch description provided."}</p>
                <p className="mt-3 text-xs text-slate-500">Pitch decks and videos are not displayed here. Contact TRACE to request pitch materials; videos are shared manually by email.</p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm">
                  {startup.website_or_social && (
                    <a href={startup.website_or_social} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary-700 hover:text-primary-800">
                      <Globe className="size-4"/> Website / Social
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

            <Card className="bg-primary-900 p-6 text-center text-white">
              {requestApproved ? <h3 className="text-lg font-semibold">Connection approved</h3> : <h3 className="text-lg font-semibold">Request a connection through TRACE</h3>}
              <p className="mt-1 text-sm text-primary-100">
                {requestApproved
                  ? "TRACE approved this request. Founder contact details are shown here when available."
                  : isStartupViewer
                  ? "An admin will review your request. If approved, the founder’s name and contact details will be shown here."
                  : viewerNdaStatus === "SIGNED"
                  ? "Your request will be sent to an admin to review and coordinate the introduction."
                  : "Your request will notify an admin. They will check your NDA; if it is not signed, they will reject the request and email you."}
              </p>
              {!requestApproved && <Button variant="secondary" className="mt-4" disabled={requestPending} onClick={() => setRequestOpen(true)}>
                {requestApproved ? "Request Approved" : requestPending ? "Request Sent for Review" : "Request Contact / Connect"}
              </Button>}
              {requestApproved && startup.founder_name && <p className="mt-3 text-sm font-semibold">Founder: {startup.founder_name}</p>}
              {requestApproved && startup.official_email && <p className="mt-1 text-sm">Contact email: {startup.official_email}</p>}
              {requestApproved && startup.phone && <p className="mt-1 text-sm">Phone: {startup.phone}</p>}
            </Card>

            <Card className="border-primary-100 bg-primary-50 p-5">
              <p className="text-sm text-primary-900">
                This startup was included as a final Angel-pitch participant for its cohort. This does not confirm that an investment was made.
                Founder contact details remain private until TRACE approves a connection request.
              </p>
            </Card>
          </div>

          <Modal
            open={requestOpen}
            onClose={() => setRequestOpen(false)}
            title={isStartupViewer ? "Request Startup Connection" : "Request Startup Contact"}
            description={isStartupViewer ? "TRACE admins will review your request. If approved, the founder's name and contact details will be shown in this profile." : "Your request will be sent to TRACE admins. They will check whether your NDA is signed before deciding. If unsigned, your request will be rejected and you will be emailed."}
            footer={<>
              <Button variant="secondary" onClick={() => setRequestOpen(false)}>Cancel</Button>
              <Button onClick={handleSend} loading={sending} disabled={!investorConsent}>Send Request</Button>
            </>}
          >
            <Textarea
              label={`Why would you like to connect with ${startup.startup_name}?`}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
            <div className="mt-4">
              <Checkbox
                label={isStartupViewer ? "I consent to TRACE sharing my startup identity and request with the selected startup if approved." : "I consent to TRACE sharing my identity and this request with the startup if approved."}
                checked={investorConsent}
                onChange={(e) => setInvestorConsent(e.target.checked)}
              />
            </div>
          </Modal>
        </div>);
    }
    return (<div>
      <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800">
        <ArrowLeft className="size-4"/> Back
      </button>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <StartupLogo startup={startup}/>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{startup.startup_name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
              {startup.industry && <span>{startup.industry === "Other" && startup.industry_other ? `Other: ${startup.industry_other}` : startup.industry}</span>}
              {startup.location && (<span className="flex items-center gap-1">
                  <MapPin className="size-3.5"/> {startup.location}
                </span>)}
            </div>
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

        {(startup.product_service_name || startup.product_service) && (
          <Card>
            <CardHeader title={startup.product_service_name || "Product / Service"}/>
            <CardBody>
              <p className="whitespace-pre-wrap text-sm text-slate-600">{startup.product_service || "No product or service description provided."}</p>
            </CardBody>
          </Card>
        )}

        {(startup.detailed_business_description || startup.product_status || startup.business_operating_duration || startup.intellectual_property_status || startup.current_challenges || startup.future_business_plans || startup.current_achievements || startup.competitors || startup.demo_url) && (
          <Card>
            <CardHeader title="More Startup Details"/>
            <CardBody className="grid gap-5 sm:grid-cols-2">
              {startup.detailed_business_description && <div className="sm:col-span-2"><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Business Description</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{startup.detailed_business_description}</p></div>}
              {startup.product_status && <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Product Status</p><p className="mt-1 text-sm text-slate-700">{startup.product_status}</p></div>}
              {startup.business_operating_duration && <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Operating Duration</p><p className="mt-1 text-sm text-slate-700">{startup.business_operating_duration}</p></div>}
              {startup.intellectual_property_status && <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Intellectual Property</p><p className="mt-1 text-sm text-slate-700">{startup.intellectual_property_status}</p></div>}
              {startup.current_challenges && <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Current Challenges</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{startup.current_challenges}</p></div>}
              {startup.future_business_plans && <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Future Plans</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{startup.future_business_plans}</p></div>}
              {startup.current_achievements && <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Achievements</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{startup.current_achievements}</p></div>}
              {startup.competitors && <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Competitors</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{startup.competitors}</p></div>}
              {startup.demo_url && <a href={startup.demo_url} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary-700 hover:text-primary-900">View product demo</a>}
            </CardBody>
          </Card>
        )}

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
              {startup.founder_name && <div className="flex items-center gap-2 text-sm text-slate-700"><Building2 className="size-4 text-primary-700"/> Founder: {startup.founder_name}</div>}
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
          <p className="mt-1 text-sm text-primary-100">{startup.contact_access_status === "ACCEPTED" ? "Contact access has been approved by TRACE." : isStartupViewer ? "An admin will review your request. If approved, the founder’s name and contact details will appear above." : viewerNdaStatus === "SIGNED" ? "Your request will be sent to an admin for review." : "TRACE will check your NDA when reviewing the request. If it is unsigned, the request will be rejected and you will be notified by email."}</p>
          <p className="mt-2 text-xs text-primary-100">Pitch decks and videos are not available in the directory. Contact TRACE to request them; videos are shared manually by email.</p>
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

      <Modal open={requestOpen} onClose={() => setRequestOpen(false)} title={isStartupViewer ? "Request Startup Connection" : "Express Investment Interest"} description={isStartupViewer ? "TRACE admins will review the request. If approved, the founder's name and contact details will appear in this profile." : "TRACE admins will review your request. They will check whether your NDA is signed before deciding."} footer={<>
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
            label={isStartupViewer ? "I consent to TRACE sharing my startup identity and message with the selected startup if approved." : "I consent to TRACE sharing my identity and this message with the startup if the introduction is approved."}
            checked={investorConsent}
            onChange={(e) => setInvestorConsent(e.target.checked)}
          />
        </div>
          </Modal>
    </div>);
};
