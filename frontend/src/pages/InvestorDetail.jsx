import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, MapPin } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { Badge } from "@/components/Badge";
import { PageLoader } from "@/components/Spinner";
import { getInvestorById } from "@/api/investors";
import { formatCurrency } from "@/lib/format";

export const InvestorDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [investor, setInvestor] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        getInvestorById(id)
            .then((res) => setInvestor(res.data))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <PageLoader />;
    if (!investor) return <p className="text-sm text-slate-500">Investor not found.</p>;

    return (
      <div>
        <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800">
          <ArrowLeft className="size-4"/> Back
        </button>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">{investor.full_name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
            {investor.organization && <span>{investor.organization}</span>}
            {investor.designation && <span>{investor.designation}</span>}
            {investor.location && <span className="flex items-center gap-1"><MapPin className="size-3.5"/> {investor.location}</span>}
          </div>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="About"/>
            <CardBody>
              <p className="text-sm leading-relaxed text-slate-600">{investor.bio || "No bio provided."}</p>
              {investor.linkedin_url && (
                <a href={investor.linkedin_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm text-primary-700 hover:text-primary-800">
                  <ExternalLink className="size-4"/> LinkedIn
                </a>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Investment Profile"/>
            <CardBody className="space-y-4">
              <ProfileList label="Preferred Sectors" values={investor.preferred_sectors}/>
              <ProfileList label="Investment Stages" values={investor.investment_stages}/>
              <ProfileList label="Areas of Expertise" values={investor.areas_of_expertise}/>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Investment Range</p>
                <p className="mt-1 text-sm text-slate-700">
                  {investor.investment_range_min || investor.investment_range_max
                      ? `${formatCurrency(investor.investment_range_min)} – ${formatCurrency(investor.investment_range_max)}`
                      : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Investment Experience</p>
                <p className="mt-1 text-sm text-slate-700">{investor.investment_experience || "—"}</p>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    );
};

const ProfileList = ({ label, values }) => (
  <div>
    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {values?.length ? values.map((value) => <Badge key={value} tone="primary">{value}</Badge>) : <span className="text-sm text-slate-400">—</span>}
    </div>
  </div>
);
