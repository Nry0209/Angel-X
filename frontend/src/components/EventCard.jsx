import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Video,
  LockKeyhole,
} from "lucide-react";
import { Card } from "@/components/Card";
import { Badge, StatusBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { formatDate, formatLabel } from "@/lib/format";
import { buildGoogleCalendarUrl } from "@/lib/calendar";
import { ProtectedImage } from "@/components/ProtectedImage";
import { registerForEvent } from "@/api/events";
import { EventDetailModal } from "@/components/EventDetailModal";

export const EventCard = ({
  event,
  onViewDetails,
  onRegister,
  registering: externalRegistering,
}) => {
  const [attendeceStatus, setAttendeceStatus] = useState(event.attendece_status);
  const [isRegistering, setIsRegistering] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    setAttendeceStatus(event.attendece_status);
  }, [event.attendece_status]);

  const isOnline = Boolean(event.meeting_link || event.is_online);
  const canJoin =
    isOnline && (event.status === "UPCOMING" || event.status === "ONGOING");
  const imageUrl = event.image_url || event.photos?.[0];

  const isRegistered =
    attendeceStatus === "REGISTERED" || attendeceStatus === "ATTENDED";

  const handleOpenDetails = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setDetailsOpen(true);
    if (onViewDetails) {
      onViewDetails(event);
    }
  };

  const handleManualRegister = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (onRegister) {
      onRegister(event._id);
      return;
    }
    setIsRegistering(true);
    try {
      await registerForEvent(event._id);
      setAttendeceStatus("REGISTERED");
      toast.success("Successfully registered for this event!");
    } catch (err) {
      toast.error("Failed to register. Please try again.");
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <>
      <Card hoverable className="flex flex-col p-5 overflow-hidden transition-all duration-200">
        {/* Event Cover Photo (clickable to open details) */}
        {imageUrl && (
          <div
            onClick={handleOpenDetails}
            className="relative -mx-5 -mt-5 mb-4 h-48 w-[calc(100%+2.5rem)] overflow-hidden rounded-t-xl bg-slate-900 group cursor-pointer"
          >
            <ProtectedImage
              src={imageUrl}
              alt={event.event_name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-3 right-3 z-10">
              <StatusBadge status={event.status} />
            </div>
            <div className="absolute bottom-2.5 left-3 z-10">
              <span className="rounded-md bg-white/95 backdrop-blur-xs px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-950 shadow-xs border border-white/40">
                {formatLabel(event.event_type) !== "—"
                  ? formatLabel(event.event_type)
                  : "TRACE Angel X"}
              </span>
            </div>
          </div>
        )}

        {/* Title & Status (when no cover image) */}
        <div className="flex items-start justify-between gap-3">
          <div onClick={handleOpenDetails} className="cursor-pointer group/title">
            {!imageUrl && (
              <p className="text-xs font-medium uppercase tracking-wide text-primary-700">
                {formatLabel(event.event_type) !== "—"
                  ? formatLabel(event.event_type)
                  : "TRACE Angel X"}
              </p>
            )}
            <h3 className="mt-1 text-base font-bold text-slate-900 line-clamp-2 group-hover/title:text-purple-700 transition-colors">
              {event.event_name}
            </h3>
          </div>
          {!imageUrl && <StatusBadge status={event.status} />}
        </div>

        {/* Date, Time, Venue Info */}
        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <CalendarDays className="size-4 text-purple-600 shrink-0" />
            <span>{formatDate(event.event_date, "d MMMM yyyy")}</span>
          </p>
          {(event.start_time || event.end_time) && (
            <p className="flex items-center gap-2">
              <Clock className="size-4 text-purple-600 shrink-0" />
              <span>
                {event.start_time} {event.end_time && `– ${event.end_time}`}
              </span>
            </p>
          )}
          <p className="flex items-center gap-2 truncate">
            {isOnline ? (
              <Video className="size-4 text-purple-600 shrink-0" />
            ) : (
              <MapPin className="size-4 text-purple-600 shrink-0" />
            )}
            <span className="truncate">
              {event.venue || (isOnline ? "Online session" : "Venue to be announced")}
            </span>
          </p>
        </div>

        {event.description && (
          <p className="mt-3 line-clamp-2 text-sm text-slate-500">
            {event.description}
          </p>
        )}

        {event.has_access === false && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-medium leading-relaxed text-amber-900">
            <LockKeyhole className="mt-0.5 size-4 shrink-0" />
            <span>You don’t have access to join this event. You can view its details here.</span>
          </div>
        )}

        {/* Attendance / Registration Status Badge */}
        {attendeceStatus && event.has_access !== false && (
          <div className="mt-3 flex items-center gap-1.5">
            {isRegistered ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="size-3.5 text-emerald-600" />
                {attendeceStatus === "ATTENDED" ? "Attended Session" : "Registered"}
              </span>
            ) : (
              <Badge tone="primary">
                You&apos;re {attendeceStatus.toLowerCase()}
              </Badge>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-auto pt-4 border-t border-slate-100 grid grid-cols-2 gap-2.5 w-full">
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            onClick={handleOpenDetails}
          >
            View Details
          </Button>
          <a
            href={buildGoogleCalendarUrl(event)}
            target="_blank"
            rel="noreferrer"
            className="w-full flex"
          >
            <Button
              variant="outline"
              size="sm"
              fullWidth
            >
              Add to Calendar
            </Button>
          </a>
        </div>
      </Card>

      {/* Full Session Details & Launch Modal */}
      <EventDetailModal
        event={event}
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        onRegistered={(id) => {
          setAttendeceStatus("REGISTERED");
          if (onRegister) onRegister(id);
        }}
      />
    </>
  );
};
