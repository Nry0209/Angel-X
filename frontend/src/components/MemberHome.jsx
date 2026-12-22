import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, BookOpen, Building2, CalendarDays, ChevronRight, Layers,
  LockKeyhole, MapPin, MessageCircleQuestion, Presentation, Rocket, Send, Users,
} from "lucide-react";
import { getEvents } from "@/api/events";
import { getMyProfile } from "@/api/profile";
import { useFetch } from "@/hooks/useFetch";
import { formatDate, formatLabel } from "@/lib/format";
import { EventDetailModal } from "./EventDetailModal";
import { ProtectedImage } from "./ProtectedImage";
import { InquiriesPage } from "./InquiriesPage";
import { Spinner } from "./Spinner";

const startupCards = [
  {
    id: "events",
    to: "#events",
    label: "Events & Sessions",
    desc: "Discover and register for upcoming events.",
    icon: CalendarDays,
    cardBg: "border-blue-100 bg-blue-50/70 hover:border-blue-300",
    iconBg: "bg-blue-100 text-blue-600",
  },
  {
    id: "pitches",
    to: "#pitches",
    label: "Pitch Decks & Videos",
    desc: "Upload, share, or review pitch materials.",
    icon: Presentation,
    cardBg: "border-orange-100 bg-orange-50/70 hover:border-orange-300",
    iconBg: "bg-orange-100 text-orange-600",
  },
  {
    id: "inquiries",
    to: "#inquiries",
    label: "Inquiries",
    desc: "Ask questions and get support from TRACE.",
    icon: MessageCircleQuestion,
    cardBg: "border-primary-100 bg-primary-50/70 hover:border-primary-300",
    iconBg: "bg-primary-100 text-primary-700",
  },
  {
    id: "resources",
    to: "/startup/documents",
    label: "Resources",
    desc: "Access guides, templates, and helpful materials.",
    icon: BookOpen,
    cardBg: "border-emerald-100 bg-emerald-50/70 hover:border-emerald-300",
    iconBg: "bg-emerald-100 text-emerald-700",
  },
];

const investorCards = [
  {
    id: "events",
    to: "#events",
    label: "Events & Sessions",
    desc: "Discover and register for upcoming events.",
    icon: CalendarDays,
    cardBg: "border-blue-100 bg-blue-50/70 hover:border-blue-300",
    iconBg: "bg-blue-100 text-blue-600",
  },
  {
    id: "startups",
    to: "#startups",
    label: "Featured Startups",
    desc: "Explore curated startups in the network.",
    icon: Building2,
    cardBg: "border-orange-100 bg-orange-50/70 hover:border-orange-300",
    iconBg: "bg-orange-100 text-orange-600",
  },
  {
    id: "inquiries",
    to: "#inquiries",
    label: "Inquiries",
    desc: "Ask questions and get support from TRACE.",
    icon: MessageCircleQuestion,
    cardBg: "border-primary-100 bg-primary-50/70 hover:border-primary-300",
    iconBg: "bg-primary-100 text-primary-700",
  },
];

export const SectionHeading = ({ title, to, action, children }) => (
  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
    <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">{title}</h2>
    {to && <Link to={to} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline">
      {action} <ArrowRight className="size-4" />
    </Link>}
    {children}
  </div>
);

const EventSchedule = ({ base, schedule }) => {
  const [selected, setSelected] = useState(null);
  const events = schedule.data?.data || [];
  return (
    <section id="events" tabIndex={-1} className="w-full border-b border-slate-200/70 bg-[#f6f6fa] py-10 sm:py-14 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:flex-col lg:justify-center">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-800"><CalendarDays className="size-3.5"/>Networking &amp; Investment</span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">TRACE Angel X Events</h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">Explore upcoming and past pitch sessions, founder-Angel roundtables, and cohort events.</p>
          <Link to={base + "/events"} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:underline">All events <ArrowRight className="size-4"/></Link>
        </div>
        {schedule.loading ? <Spinner /> : schedule.error ? <p role="alert">{schedule.error}</p> :
          !events.length ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300/80 bg-white/80 p-8 text-center sm:p-14">
              <span className="grid size-12 place-items-center rounded-2xl bg-primary-100 text-primary-600">
                <CalendarDays className="size-6" />
              </span>
              <div>
                <p className="text-base font-semibold text-slate-900">No upcoming events</p>
                <p className="mt-1 text-sm text-slate-500">You can still browse past events and your registrations.</p>
              </div>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {events.slice(0, 3).map(event => (
                <article key={event._id} className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-lg">
                  <button type="button" onClick={() => setSelected(event)} className="relative block h-48 w-full overflow-hidden bg-slate-900 text-left">
                    <ProtectedImage src={event.image_url || event.photos?.[0] || "/trace-hero.jpg"} alt={event.event_name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105"/>
                    <span className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/10 to-slate-950/20"/>
                    <span className="absolute left-3 top-3 rounded-full bg-slate-950/75 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">{event.event_type ? formatLabel(event.event_type) : "TRACE Session"}</span>
                    <span className="absolute right-3 top-3 rounded-full bg-orange-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">{formatLabel(event.status)}</span>
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-900 shadow-sm"><CalendarDays className="size-3.5 text-violet-700"/>{formatDate(event.event_date, "d MMMM yyyy")}</span>
                  </button>
                  <div className="flex flex-1 flex-col p-5">
                    <button type="button" onClick={() => setSelected(event)} className="text-left text-lg font-bold leading-snug text-slate-950 transition-colors hover:text-violet-700">{event.event_name}</button>
                    {event.description && <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-slate-600">{event.description}</p>}
                    {event.has_access === false && <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800"><LockKeyhole className="size-3.5"/>You don’t have access to join this event.</p>}
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
                      <span className="flex min-w-0 items-center gap-1.5 truncate text-slate-500"><MapPin className="size-4 shrink-0 text-violet-600"/>{event.venue || (event.is_online || event.meeting_link ? "Virtual" : "Venue to be announced")}</span>
                      <button type="button" onClick={() => setSelected(event)} className="inline-flex shrink-0 items-center gap-1 font-semibold text-violet-700 hover:text-violet-900">View Details <ArrowRight className="size-4"/></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
      </div>
      {selected && <EventDetailModal event={selected} open onClose={() => setSelected(null)} onRegistered={schedule.refetch} />}
    </section>
  );
};

export const MemberHome = ({ startup = false, startupCount, children }) => {
  const base = startup ? "/startup" : "/investor";
  const profile = useFetch(getMyProfile);
  const schedule = useFetch(() => getEvents("UPCOMING"));
  const name = startup ? profile.data?.data?.startup_name : profile.data?.data?.full_name;
  const cards = startup ? startupCards : investorCards;
  const stats = startup
    ? [
        { icon: CalendarDays, value: "12+", label: "Upcoming Events" },
        { icon: Layers, value: "50+", label: "Pitch Decks" },
        { icon: Users, value: "200+", label: "Community Members" },
      ]
    : [
        { icon: CalendarDays, value: schedule.data ? String(schedule.data.data.length) : "12+", label: "Upcoming Events" },
        { icon: Building2, value: startupCount != null ? String(startupCount) : "30+", label: "Curated Startups" },
        { icon: Users, value: "200+", label: "Community Members" },
      ];

  return (
    <div>
      {startup ? (
        <section
          aria-label="Welcome and shortcuts"
          className="relative w-full overflow-hidden border-b border-slate-200/80 bg-white lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:flex-col lg:justify-between"
        >
          {/* Upper Hero Area with Full-bleed Photo + Lightened Dark Overlay */}
          <div className="relative flex flex-1 items-center overflow-hidden bg-slate-900">
            <img
              src="/startup-hero.jpg"
              alt="TRACE Angel X community"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-slate-950/75 via-slate-950/40 to-slate-950/15"
            />

            {/* Main Hero Content */}
            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wide text-primary-100 drop-shadow-xs sm:text-sm">
                  <span className="h-0.5 w-8 rounded-full bg-primary-300" aria-hidden="true" />
                  <span>{name ? `Welcome, ${name}` : "Welcome to TRACE Angel X"}</span>
                </div>

                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-4xl lg:text-[2.95rem] lg:leading-[1.15]">
                  Connect | Pitch | <span className="text-primary-300">Collaborate</span>
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-100 drop-shadow-xs sm:text-base">
                  A platform to explore events, share your pitch decks, and get in touch with the TRACE team.
                </p>

                {/* CTA Buttons */}
                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <Link
                    to="#events"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/25 transition hover:bg-primary-500"
                  >
                    <Rocket className="size-4 shrink-0" />
                    <span>Explore Events</span>
                    <ArrowRight className="size-4 shrink-0" />
                  </Link>
                  <Link
                    to="#inquiries"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-slate-950/35 px-5 py-3 text-sm font-semibold text-white backdrop-blur-xs transition hover:border-white/70 hover:bg-slate-950/55"
                  >
                    <Send className="size-4 shrink-0 text-primary-200" />
                    <span>Send an Inquiry</span>
                  </Link>
                </div>

                {/* Stats Row */}
                <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
                  {stats.map(({ icon: StatIcon, value, label }) => (
                    <div key={label} className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-slate-950/35 text-primary-200 backdrop-blur-xs">
                        <StatIcon className="size-5" />
                      </span>
                      <div>
                        <p className="text-base font-bold leading-tight text-white drop-shadow-xs sm:text-lg">{value}</p>
                        <p className="text-xs font-medium text-slate-200 drop-shadow-xs">{label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom 4 Shortcut Cards (Clean Light Background) */}
          <div className="relative z-10 w-full border-t border-slate-100 bg-white">
            <nav
              aria-label="Jump to a section"
              className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-2 sm:px-6 sm:py-5 lg:grid-cols-4 lg:gap-4 lg:px-8"
            >
              {cards.map(({ id, to, label, desc, icon: Icon, cardBg, iconBg }) => (
                <Link
                  key={id}
                  to={to}
                  className={`group flex items-center gap-3.5 rounded-2xl border p-3.5 transition-all hover:shadow-card-hover sm:p-4 ${cardBg}`}
                >
                  <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${iconBg}`}>
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold tracking-tight text-slate-900">
                      {label}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-slate-600">
                      {desc}
                    </span>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-700" />
                </Link>
              ))}
            </nav>
          </div>
        </section>
      ) : (
        <section
          aria-label="Welcome and shortcuts"
          className="relative w-full overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-white via-white to-primary-50/40 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:flex-col lg:justify-between"
        >
          {/* Main Hero Row */}
          <div className="relative isolate flex flex-1 items-center">
            <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
              <div className="sm:w-[55%] lg:w-[52%]">
                <div className="flex items-center gap-2.5 text-xs font-semibold tracking-wide text-slate-600 sm:text-sm">
                  <span className="h-0.5 w-8 rounded-full bg-primary-600" aria-hidden="true" />
                  <span>{name ? `Welcome, ${name}` : "Welcome to TRACE Angel X"}</span>
                </div>

                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.85rem] lg:leading-[1.15]">
                  Discover | Invest | <span className="text-primary-600">Collaborate</span>
                </h1>

                <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-600 sm:text-base">
                  Discover curated startups, track your investments, and connect with founders at TRACE.
                </p>

                {/* CTA Buttons */}
                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <Link
                    to="#startups"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-800"
                  >
                    <Rocket className="size-4 shrink-0" />
                    <span>Explore Startups</span>
                    <ArrowRight className="size-4 shrink-0" />
                  </Link>
                  <Link
                    to="#inquiries"
                    className="inline-flex items-center gap-2 rounded-xl border border-primary-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-primary-400 hover:bg-primary-50/40"
                  >
                    <Send className="size-4 shrink-0 text-primary-600" />
                    <span>Send an Inquiry</span>
                  </Link>
                </div>

                {/* Stats Row */}
                <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
                  {stats.map(({ icon: StatIcon, value, label }) => (
                    <div key={label} className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-600">
                        <StatIcon className="size-5" />
                      </span>
                      <div>
                        <p className="text-base font-bold leading-tight text-slate-900 sm:text-lg">{value}</p>
                        <p className="text-xs text-slate-500">{label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Side Curved Image with Layered Wave */}
            <div className="relative h-56 w-full overflow-hidden sm:absolute sm:inset-y-0 sm:right-0 sm:h-auto sm:w-[46%] lg:w-[48%]">
              <img
                className="h-full w-full object-cover"
                src="/trace-hero.jpg"
                alt="TRACE Expert City"
              />
              <svg
                aria-hidden="true"
                viewBox="0 0 180 600"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-y-0 -left-px hidden h-full w-28 sm:block lg:w-36"
              >
                <path
                  d="M0,0 L110,0 C28,155 24,435 128,600 L0,600 Z"
                  className="fill-white"
                />
                <path
                  d="M110,0 C28,155 24,435 128,600 L152,600 C50,435 54,155 134,0 Z"
                  className="fill-primary-600"
                />
                <path
                  d="M72,0 C-4,155 -8,435 94,600 L128,600 C24,435 28,155 110,0 Z"
                  className="fill-primary-100/75"
                />
              </svg>
            </div>
          </div>

          {/* Bottom 4 Shortcut Cards */}
          <div className="relative z-10 w-full border-t border-slate-100 bg-white/90 backdrop-blur-xs">
            <nav
              aria-label="Jump to a section"
              className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-2 sm:px-6 sm:py-5 lg:grid-cols-4 lg:gap-4 lg:px-8"
            >
              {cards.map(({ id, to, label, desc, icon: Icon, cardBg, iconBg }) => (
                <Link
                  key={id}
                  to={to}
                  className={`group flex items-center gap-3.5 rounded-2xl border p-3.5 transition-all hover:shadow-card-hover sm:p-4 ${cardBg}`}
                >
                  <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${iconBg}`}>
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold tracking-tight text-slate-900">
                      {label}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-slate-600">
                      {desc}
                    </span>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-700" />
                </Link>
              ))}
            </nav>
          </div>
        </section>
      )}

      <EventSchedule base={base} schedule={schedule} />
      {children}
      <InquiriesPage />
    </div>
  );
};
