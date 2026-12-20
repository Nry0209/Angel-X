import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Share2,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { PageLoader } from "@/components/Spinner";
import { formatDate, formatLabel } from "@/lib/format";
import { buildGoogleCalendarUrl } from "@/lib/calendar";
import { getPublicEvent } from "@/api/events";

export const PublicEventDetail = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    getPublicEvent(id)
      .then((res) => {
        setEvent(res.data);
      })
      .catch(() => setEvent(null))
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Event link copied to clipboard!");
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <PageLoader />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Event Not Found</h2>
        <p className="mt-2 text-slate-600">The event you are looking for does not exist or has been removed.</p>
        <Link to="/#events" className="mt-6 inline-block">
          <Button>Back to Events</Button>
        </Link>
      </div>
    );
  }

  const calendarUrl = buildGoogleCalendarUrl(event);

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Top Breadcrumb & Navigation */}
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/#events"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 transition-colors hover:text-primary-800"
          >
            <ArrowLeft className="size-4" />
            <span>Back to All Events</span>
          </Link>

          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
          >
            <Share2 className="size-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>

      {/* Hero Banner Section */}
      <div className="relative overflow-hidden bg-slate-950 text-white">
        {/* Background Image with Gradient Overlay */}
        <div className="absolute inset-0">
          <img
            src={
              event.image_url ||
              "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1600&q=80"
            }
            alt={event.event_name}
            className="h-full w-full object-cover opacity-25 filter blur-xs"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-primary-500/20 px-3.5 py-1 text-xs font-semibold text-primary-200 ring-1 ring-primary-400/40 backdrop-blur-md">
              {formatLabel(event.event_type) !== "—" ? formatLabel(event.event_type) : "TRACE Angel X"}
            </span>

            {event.badge && (
              <span className="rounded-full bg-accent-500 px-3.5 py-1 text-xs font-semibold text-white shadow-sm">
                {event.badge}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {event.event_name}
          </h1>

          <p className="mt-4 max-w-3xl text-base text-slate-300 sm:text-lg">
            {event.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-6 text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4.5 text-accent-400" />
              <span>{formatDate(event.event_date, "EEEE, d MMMM yyyy")}</span>
            </div>

            {(event.start_time || event.end_time) && (
              <div className="flex items-center gap-2">
                <Clock className="size-4.5 text-accent-400" />
                <span>
                  {event.start_time} {event.end_time && `– ${event.end_time}`} (IST)
                </span>
              </div>
            )}

            {event.venue && (
              <div className="flex items-center gap-2">
                <MapPin className="size-4.5 text-accent-400" />
                <span>{event.venue}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column: Event Details & Overview */}
          <div className="space-y-8 lg:col-span-8">
            {/* Featured Image Card */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <img
                src={
                  event.image_url ||
                  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80"
                }
                alt={event.event_name}
                className="h-80 w-full object-cover sm:h-96"
              />
            </div>

            {/* About this Event */}
            <Card className="p-7 sm:p-9">
              <h2 className="text-2xl font-bold text-slate-900">About This Event</h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {event.full_description || event.description}
              </p>
            </Card>

            {/* Key Highlights */}
            {event.highlights && event.highlights.length > 0 && (
              <Card className="p-7 sm:p-9">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-5 text-primary-600" />
                  <h2 className="text-xl font-bold text-slate-900">Key Highlights</h2>
                </div>
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {event.highlights.map((highlight, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                    >
                      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success-600" />
                      <span className="text-sm font-medium text-slate-700">{highlight}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Agenda Timeline */}
            {event.agenda && event.agenda.length > 0 && (
              <Card className="p-7 sm:p-9">
                <h2 className="text-xl font-bold text-slate-900">Event Agenda</h2>
                <div className="mt-6 space-y-4">
                  {event.agenda.map((slot, i) => (
                    <div
                      key={i}
                      className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/50 p-4 sm:flex-row sm:items-center sm:gap-6"
                    >
                      <span className="inline-flex w-24 shrink-0 rounded-md bg-primary-100 px-2.5 py-1 text-xs font-bold text-primary-800">
                        {slot.time}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">{slot.title}</span>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Speaker / Leadership Information */}
            {event.speaker && (
              <Card className="p-7 sm:p-9">
                <div className="flex items-center gap-2">
                  <Users className="size-5 text-primary-600" />
                  <h2 className="text-xl font-bold text-slate-900">Featured Hosts & Speakers</h2>
                </div>
                <p className="mt-3 text-base text-slate-700">{event.speaker}</p>
                <p className="mt-1 text-sm text-slate-500">
                  Curated & hosted under the guidance of TRACE Sri Lanka's venture development board.
                </p>
              </Card>
            )}
          </div>

          {/* Right Column: Sticky Action Sidebar */}
          <div className="space-y-6 lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {/* Event Metadata Card */}
              <Card className="p-6 sm:p-7 shadow-md">
                <h3 className="text-lg font-bold text-slate-900">Event Information</h3>

                <div className="mt-5 space-y-4 text-sm">
                  {/* Date */}
                  <div className="flex items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
                      <CalendarDays className="size-4.5" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">Date</p>
                      <p className="text-slate-600">{formatDate(event.event_date, "d MMMM yyyy")}</p>
                    </div>
                  </div>

                  {/* Time */}
                  <div className="flex items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
                      <Clock className="size-4.5" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">Time</p>
                      <p className="text-slate-600">
                        {event.start_time || "09:30 AM"} {event.end_time && `– ${event.end_time}`} (IST)
                      </p>
                    </div>
                  </div>

                  {/* Venue */}
                  <div className="flex items-start gap-3">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
                      <MapPin className="size-4.5" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">Location</p>
                      <p className="text-slate-600">{event.venue}</p>
                      {event.address && (
                        <p className="mt-0.5 text-xs text-slate-400">{event.address}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Add to Google Calendar Button */}
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <a href={calendarUrl} target="_blank" rel="noreferrer" className="block w-full">
                    <Button variant="outline" fullWidth className="gap-2">
                      <ExternalLink className="size-4" />
                      <span>Add to Google Calendar</span>
                    </Button>
                  </a>
                </div>
              </Card>

              {/* Registration / Application CTA Card */}
              <Card className="overflow-hidden border-primary-200 bg-gradient-to-br from-primary-950 via-primary-900 to-primary-950 p-6 text-white shadow-lg">
                <div className="relative z-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-500/20 px-3 py-1 text-xs font-semibold text-accent-300">
                    <Sparkles className="size-3.5" /> Cohort Participation
                  </span>

                  <h3 className="mt-3 text-xl font-bold text-white">Join TRACE Angel X</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    Access closed-door demo days, syndicate meetings, and connect directly with vetted investors.
                  </p>

                  <p className="mt-3 text-xs leading-relaxed text-slate-300">
                    Event details are public. Registration is limited to approved TRACE Angel X startup and investor members, with access checked against the event audience and cohort.
                  </p>

                  <div className="mt-5 space-y-2.5">
                    <Link to="/login" className="block">
                      <Button fullWidth variant="outline" className="border-white/40 text-white hover:bg-white/10 font-semibold">
                        Member Sign In
                      </Button>
                    </Link>
                    <Link to="/signup/startup" className="block">
                      <Button fullWidth className="border-none bg-accent-500 font-semibold text-white shadow-sm hover:bg-accent-600">
                        Apply as a Startup
                      </Button>
                    </Link>

                    <Link to="/signup/investor" className="block">
                      <Button fullWidth variant="outline" className="border-white/40 text-white hover:bg-white/10 font-semibold">
                        Join as an Investor
                      </Button>
                    </Link>
                  </div>

                  <p className="mt-4 text-center text-[11px] text-slate-400">
                    Have questions? Email us at{" "}
                    <a href="mailto:connect@trace.lk" className="text-accent-300 hover:underline">
                      connect@trace.lk
                    </a>
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

