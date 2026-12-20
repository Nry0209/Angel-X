import { Link } from "react-router-dom";
import { Building2 } from "lucide-react";
import { Card } from "@/components/Card";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
export const InvestorCard = ({ investor, onRequestIntro, viewPath }) => (<Card hoverable className="flex flex-col p-5">
    <div className="flex items-center gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-800">
        {investor.full_name?.charAt(0).toUpperCase()}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{investor.full_name}</h3>
        {investor.organization && (<p className="flex items-center gap-1 text-xs text-slate-500">
            <Building2 className="size-3"/> {investor.organization}
            {investor.designation ? ` · ${investor.designation}` : ""}
          </p>)}
      </div>
    </div>

    {investor.bio && <p className="mt-3 line-clamp-2 text-sm text-slate-600">{investor.bio}</p>}

    {(investor.preferred_sectors?.length || 0) > 0 && (<div className="mt-3 flex flex-wrap gap-1.5">
        {investor.preferred_sectors.slice(0, 3).map((sector) => (<Badge key={sector} tone="primary">
            {sector}
          </Badge>))}
      </div>)}

    {(investor.areas_of_expertise?.length || 0) > 0 && (<p className="mt-2 text-xs text-slate-500">
        Expertise: {investor.areas_of_expertise.slice(0, 3).join(", ")}
      </p>)}

    {(investor.investment_stages?.length || 0) > 0 && (<p className="mt-1 text-xs text-slate-500">Stage focus: {investor.investment_stages.join(", ")}</p>)}

      {viewPath && (<div className="mt-4 border-t border-slate-100 pt-4">
        <Link to={viewPath}>
          <Button variant="secondary" size="sm" fullWidth>
            View Full Profile
          </Button>
        </Link>
      </div>)}

      {onRequestIntro && (<div className={viewPath ? "mt-2" : "mt-4 border-t border-slate-100 pt-4"}>
        <Button variant="secondary" size="sm" fullWidth onClick={onRequestIntro}>
          Request Introduction
        </Button>
      </div>)}
  </Card>);
