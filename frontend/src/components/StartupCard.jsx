import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { Card } from "@/components/Card";
import { StageBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
export const StartupCard = ({ startup, viewPath }) => (<Card hoverable className="flex flex-col p-5">
    <div className="flex items-start justify-between gap-3">
      <div>
        <h3 className="text-base font-semibold text-slate-900">{startup.startup_name}</h3>
        <p className="mt-0.5 text-sm text-slate-500">{startup.industry || "Industry not specified"}</p>
      </div>
      <StageBadge stage={startup.startup_stage}/>
    </div>

    {startup.location && (<p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
        <MapPin className="size-3.5"/> {startup.location}
      </p>)}

    <p className="mt-3 line-clamp-3 text-sm text-slate-600">
      {startup.description || "No description provided yet."}
    </p>

    {startup.investment_seeking && (<p className="mt-3 text-xs font-medium text-primary-700">
        Seeking investment{startup.funding_stage ? ` · ${startup.funding_stage}` : ""}
      </p>)}

    <div className="mt-4 border-t border-slate-100 pt-4">
      <Link to={viewPath}>
        <Button variant="secondary" size="sm" fullWidth>
          View Details
        </Button>
      </Link>
    </div>
  </Card>);
