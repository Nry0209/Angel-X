import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, BookOpen, Building2, CalendarDays, ChevronRight, Layers,
  MessageCircleQuestion, Presentation, Rocket, Send, Users, Wallet,
} from "lucide-react";
import { getEvents } from "@/api/events";
import { getMyInvestments } from "@/api/investments";
import { getMyProfile } from "@/api/profile";
import { useFetch } from "@/hooks/useFetch";
import { formatCurrency, formatDate, formatLabel } from "@/lib/format";
import { EventDetailModal } from "./EventDetailModal";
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
    id: "funding",
    to: "#funding",
    label: "Investment Summary",
    desc: "Track your active portfolio and commitments.",
    icon: Wallet,
    cardBg: "border-emerald-100 bg-emerald-50/70 hover:border-emerald-300",
    iconBg: "bg-emerald-100 text-emerald-700",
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
        <SectionHeading title="Upcoming Events & Sessions" to={base + "/events"} action="All events" />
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
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {events.slice(0, 3).map(event => (
                <button key={event._id} type="button" onClick={() => setSelected(event)}
                  className="group flex w-full min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-card transition hover:border-primary-300 hover:shadow-card-hover">
                  <span className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-primary-50 py-2 text-primary-700">
                    <span className="text-[11px] font-bold uppercase tracking-widest">{formatDate(event.event_date, "MMM")}</span>
                    <span className="text-xl font-bold leading-tight">{formatDate(event.event_date, "dd")}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold group-hover:text-primary-700">{event.event_name}</span>
                    <span className="mt-1 block truncate text-sm text-slate-500">
                      {[event.start_time, event.meeting_link ? "Online" : event.venue, event.attendece_status && formatLabel(event.attendece_status)].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-slate-400 group-hover:text-primary-700" />
                </button>
              ))}
            </div>
          )}
      </div>
      {selected && <EventDetailModal event={selected} open onClose={() => setSelected(null)} onRegistered={schedule.refetch} />}
    </section>
  );
};

const FundingSummary = ({ base, pending }) => {
  const investments = useFetch(getMyInvestments);
  const records = investments.data?.data || [];
  const funded = records.filter(i => ["COMPLETED", "PARTIALLY_INVESTED"].includes(i.investment_status) ||
    ["ACTIVE", "COMPLETED"].includes(i.investment_stage));
  const totals = funded.reduce((sum, item) => {
    const currency = item.currency || "LKR";
    sum[currency] = (sum[currency] || 0) + (item.amount_invested ?? item.amount ?? 0);
    return sum;
  }, {});
  return (
    <section id="funding" tabIndex={-1} className="w-full border-b border-slate-200/70 bg-white py-10 sm:py-14 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:flex-col lg:justify-center">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Investment Summary" to={base + "/investments"} action="Details" />
        {investments.loading ? <Spinner /> : investments.error ? <p role="alert">{investments.error}</p> : <>
          <p className="text-sm text-slate-500">Total invested</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-teal-800 sm:text-3xl">
            {Object.entries(totals).map(([currency, amount]) => formatCurrency(amount, currency)).join(" · ") || formatCurrency(0, "LKR")}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-6 text-sm text-slate-500">
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5">Active investments
              <p className="mt-1 text-lg font-semibold text-slate-900">{records.filter(i => i.investment_stage === "ACTIVE").length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5">Pending requests
              <p className="mt-1 text-lg font-semibold text-slate-900">{pending}</p>
            </div>
          </div>
        </>}
      </div>
    </section>
  );
};

export const MemberHome = ({ startup = false, pending, startupCount, children }) => {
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
      {!startup && <FundingSummary base={base} pending={pending} />}
      {children}
      <InquiriesPage />
    </div>
  );
};
