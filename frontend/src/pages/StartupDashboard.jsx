import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Handshake,
  Layers,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { PageLoader } from "@/components/Spinner";
import { EmptyState } from "@/components/EmptyState";
import { EventCard } from "@/components/EventCard";
import { StatusBadge } from "@/components/Badge";
import { formatCurrency, formatDate } from "@/lib/format";
import { getMyProfile } from "@/api/profile";
import { getEvents } from "@/api/events";
import { getMyCohorts } from "@/api/cohorts";
import { getMyInvestments } from "@/api/investments";

export const StartupDashboard = () => {
  const [startup, setStartup] = useState(null);
  const [cohort, setCohort] = useState(null);
  const [events, setEvents] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      getMyProfile(),
      getEvents("UPCOMING"),
      getMyCohorts(),
      getMyInvestments(),
    ])
      .then((results) => {
        const [profileRes, eventsRes, cohortsRes, investmentsRes] = results;

        if (profileRes.status === "fulfilled") setStartup(profileRes.value.data);
        if (eventsRes.status === "fulfilled")
          setEvents(eventsRes.value.data?.slice(0, 4) || []);
        if (cohortsRes.status === "fulfilled")
          setCohort(cohortsRes.value.data?.[0] || null);
        if (investmentsRes.status === "fulfilled")
          setInvestments(investmentsRes.value.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const totalInvestment = investments
    .filter((i) => ["COMPLETED", "PARTIALLY_INVESTED"].includes(i.investment_status) || ["ACTIVE", "COMPLETED"].includes(i.investment_stage))
    .reduce((sum, i) => {
      const currency = i.currency || "LKR";
      sum[currency] = (sum[currency] || 0) + (i.amount_invested || i.amount || 0);
      return sum;
    }, {});
  const totalInvestmentDisplay = [
    totalInvestment.LKR ? formatCurrency(totalInvestment.LKR, "LKR") : null,
    totalInvestment.USD ? formatCurrency(totalInvestment.USD, "USD") : null,
  ].filter(Boolean).join(" · ") || formatCurrency(0, "LKR");

  const uniqueInvestors = new Set(
    investments.map((i) =>
      typeof i.investor === "string" ? i.investor : i.investor._id
    )
  ).size;

  const latestStage = investments[0]?.investment_stage;

  return (
    <div className="w-full flex flex-col">
      {/* 1. HERO BANNER: Full-Screen Immersive TRACE Expert City Canvas (Edge-to-Edge) */}
      <section className="relative overflow-hidden w-full min-h-screen flex flex-col justify-between bg-slate-950 text-white select-none">
        {/* Background Image with Cinematic Dark Vignette & Brand Glow */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src="/trace-hero.jpg"
            alt="TRACE Expert City"
            className="h-full w-full object-cover object-center brightness-95 scale-100 transition-transform duration-1000"
          />
          {/* Subtle multi-layer cinematic overlay for razor-sharp readability */}
          <div className="absolute inset-0 bg-slate-950/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-slate-950/75" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/65 to-transparent" />
          {/* Atmospheric Brand Glow Orbs */}
          <div className="absolute -top-32 -right-32 h-[520px] w-[520px] rounded-full bg-purple-600/25 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 h-[520px] w-[520px] rounded-full bg-purple-900/20 blur-3xl pointer-events-none" />
        </div>

        {/* Top Status Badges Bar (padded below transparent navbar) */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-purple-200 backdrop-blur-md shadow-xs">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="tracking-wider uppercase text-[11px]">
              TRACE ANGEL X • STARTUP PORTAL
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {cohort && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/20 px-3.5 py-1.5 text-xs font-semibold text-purple-200 backdrop-blur-md">
                <Layers className="size-3.5 text-purple-300" />
                Cohort: {cohort.cohort_name}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 backdrop-blur-md">
              <CheckCircle2 className="size-3.5 text-emerald-400" />
              Active Member
            </span>
          </div>
        </div>

        {/* Main Center Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 my-auto">
          <div className="max-w-3xl">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
              Good day,{" "}
              <span className="bg-gradient-to-r from-white via-purple-100 to-purple-300 bg-clip-text text-transparent">
                {startup?.startup_name || "Founder"}
              </span>
            </h1>
            <p className="mt-4 text-base sm:text-lg lg:text-xl text-slate-300 leading-relaxed font-light">
              Here&apos;s what&apos;s happening with your TRACE Angel X journey. Explore your cohort milestones, upcoming workshops, and investment status below.
            </p>

            {/* Quick Action Navigation Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/startup/profile"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md border border-white/20 transition-all hover:bg-white/20 hover:scale-[1.02] active:scale-[0.98] shadow-lg"
              >
                View Profile
                <ArrowRight className="size-4" />
              </Link>

              <Link
                to="/startup/events"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-primary-700 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-700/30 transition-all hover:from-purple-500 hover:to-primary-600 hover:scale-[1.02] active:scale-[0.98]"
              >
                <CalendarDays className="size-4" />
                Explore Events
              </Link>

              {cohort && (
                <Link
                  to="/startup/cohort"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 backdrop-blur-md border border-white/10 transition-all hover:bg-white/10 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Layers className="size-4 text-purple-300" />
                  Cohort Hub
                </Link>
              )}
            </div>

            {/* Quick Glance Metric Cards */}
            <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-3 pt-6 border-t border-white/10 max-w-2xl">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 backdrop-blur-sm">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                  Cohort
                </span>
                <span className="text-sm sm:text-base font-bold text-white mt-1 block truncate">
                  {cohort?.cohort_name || "Assigned"}
                </span>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 backdrop-blur-sm">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                  Upcoming Events
                </span>
                <span className="text-sm sm:text-base font-bold text-white mt-1 block">
                  {events.length} Scheduled
                </span>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-2xl bg-white/5 border border-white/10 p-3.5 backdrop-blur-sm">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                  Investment Raised
                </span>
                <span className="text-sm sm:text-base font-bold text-emerald-400 mt-1 block truncate">
                  {totalInvestmentDisplay}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Scroll Prompt */}
        <div className="relative z-10 w-full py-4 flex flex-col items-center justify-center">
          <a
            href="#dashboard-details"
            className="inline-flex flex-col items-center gap-1 text-slate-400 hover:text-white transition-colors"
          >
            <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Scroll down to explore details
            </span>
            <ChevronDown className="size-4 animate-bounce text-purple-400" />
          </a>
        </div>
      </section>

      {/* 2. DASHBOARD BODY: Full-Width White Background Area */}
      <section
        id="dashboard-details"
        className="relative z-10 w-full bg-white border-t border-slate-200 py-10 sm:py-14 text-slate-900"
      >
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-10">
          {/* UPCOMING EVENTS SECTION */}
          <div className="w-full rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 lg:p-10 shadow-xs">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-purple-50 text-purple-700 border border-purple-100">
                  <CalendarDays className="size-5" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                    Upcoming Events &amp; Sessions
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Community workshops, pitch sessions and mentor meetings
                  </p>
                </div>
              </div>
              <Link
                to="/startup/events"
                className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary-700 hover:text-primary-800"
              >
                <span>View all events</span>
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {events.length === 0 ? (
              <EmptyState
                title="No upcoming events"
                description="TRACE Angel X sessions and masterclasses will appear here once scheduled."
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {events.map((event) => (
                  <EventCard
                    key={event._id}
                    event={event}
                    onRegister={() => {
                      getEvents("UPCOMING").then((res) => {
                        setEvents(res.data?.slice(0, 4) || []);
                      });
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* MY INVESTMENT SUMMARY SECTION */}
          <div className="w-full rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 lg:p-10 shadow-xs">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                  <Wallet className="size-5" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    My Investment Summary
                  </h2>
                  <p className="text-xs text-slate-500">
                    Overview of capital secured, investor count and growth milestones
                  </p>
                </div>
              </div>
              <Link
                to="/startup/investments"
                className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-primary-700 hover:text-primary-800"
              >
                <span>View details</span>
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Investment Received
                  </p>
                  <TrendingUp className="size-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {totalInvestmentDisplay}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {Object.values(totalInvestment).some((amount) => amount > 0) ? "Active funding secured" : "No capital recorded"}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Number of Investors
                  </p>
                  <Handshake className="size-4 text-blue-600" />
                </div>
                <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {uniqueInvestors}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {uniqueInvestors > 0 ? "Backing your growth" : "Awaiting first backer"}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Current Status
                  </p>
                  <Sparkles className="size-4 text-purple-600" />
                </div>
                <div className="mt-2 flex items-center">
                  {latestStage ? (
                    <StatusBadge status={latestStage} />
                  ) : (
                    <span className="text-base sm:text-lg font-bold text-slate-800">
                      Ready for Angel Round
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Official stage on TRACE Angel X
                </p>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          {startup?.createdAt && (
            <div className="pt-2 flex items-center justify-center gap-2 text-xs text-slate-400">
              <span className="size-1 rounded-full bg-slate-300" />
              <span>TRACE Angel X Member since {formatDate(startup.createdAt)}</span>
              <span className="size-1 rounded-full bg-slate-300" />
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
