import { CalendarDays, Clock, ExternalLink, MapPin, Video } from "lucide-react";
import { Card } from "@/components/Card";
import { Badge, StatusBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { formatDate, formatLabel } from "@/lib/format";
import { buildGoogleCalendarUrl } from "@/lib/calendar";
export const EventCard = ({ event, onViewDetails, onRegister, registering }) => {
    const isOnline = Boolean(event.meeting_link);
    const canJoin = isOnline && (event.status === "UPCOMING" || event.status === "ONGOING");
    return (<Card hoverable className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-primary-700">
            {formatLabel(event.event_type) !== "—" ? formatLabel(event.event_type) : "TRACE Angel X"}
          </p>
          <h3 className="mt-1 text-base font-semibold text-slate-900">{event.event_name}</h3>
        </div>
        <StatusBadge status={event.status}/>
      </div>

      <div className="mt-3 space-y-1.5 text-sm text-slate-600">
        <p className="flex items-center gap-2">
          <CalendarDays className="size-4 text-slate-400"/> {formatDate(event.event_date, "d MMMM yyyy")}
        </p>
        {(event.start_time || event.end_time) && (<p className="flex items-center gap-2">
            <Clock className="size-4 text-slate-400"/>
            {event.start_time} {event.end_time && `– ${event.end_time}`}
          </p>)}
        <p className="flex items-center gap-2">
          {isOnline ? <Video className="size-4 text-slate-400"/> : <MapPin className="size-4 text-slate-400"/>}
          {event.venue || (isOnline ? "Online session" : "Venue to be announced")}
        </p>
      </div>

      {event.description && <p className="mt-3 line-clamp-2 text-sm text-slate-500">{event.description}</p>}

      {event.attendece_status && (<div className="mt-3">
          <Badge tone="primary">You're {event.attendece_status.toLowerCase()}</Badge>
        </div>)}

      <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
        {onViewDetails && (<Button variant="secondary" size="sm" onClick={onViewDetails}>
            View Details
          </Button>)}
        <a href={buildGoogleCalendarUrl(event)} target="_blank" rel="noreferrer">
          <Button variant="outline" size="sm">
            Add to Calendar
          </Button>
        </a>
        {canJoin && (<a href={event.meeting_link} target="_blank" rel="noreferrer">
            <Button size="sm">
              <ExternalLink className="size-3.5"/> Join Session
            </Button>
          </a>)}
        {onRegister && event.attendece_status !== "REGISTERED" && event.attendece_status !== "ATTENDED" && (<Button size="sm" onClick={onRegister} loading={registering}>
            Register
          </Button>)}
      </div>
    </Card>);
};
