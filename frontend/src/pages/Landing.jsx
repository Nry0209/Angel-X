import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, Building2, CalendarDays, CheckCircle2, ChevronDown, LineChart, MapPin, Maximize2, Pause, Play, Rocket, Search, ShieldCheck, Sparkles, UserCheck, Users, X, } from "lucide-react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { getPublicEvents } from "@/api/events";
import { formatDate } from "@/lib/format";
import { sampleEvents } from "@/data/sampleEvents";

const steps = [
    { icon: UserCheck, title: "Register", text: "Startups and investors submit their application through TRACE Angel X." },
    { icon: ShieldCheck, title: "Get Verified", text: "TRACE reviews every application to keep the ecosystem trusted and curated." },
    { icon: Users, title: "Connect", text: "Approved members access the network, events and introduction requests." },
    { icon: LineChart, title: "Grow", text: "Startups build investment readiness while investors track real opportunities." },
];

export const Landing = () => {
    const [events, setEvents] = useState(sampleEvents);
    const [isPlaying, setIsPlaying] = useState(true);
    const [showVideoModal, setShowVideoModal] = useState(false);
    const videoRef = useRef(null);

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
                setIsPlaying(false);
            } else {
                videoRef.current.play();
                setIsPlaying(true);
            }
        }
    };

    useEffect(() => {
        getPublicEvents()
            .then((res) => {
              if (res.data && res.data.length > 0) {
                setEvents(res.data);
              } else {
                setEvents(sampleEvents);
              }
            })
            .catch(() => setEvents(sampleEvents));
    }, []);
    return (<div>
      {/* Hero (Centered, Full Viewport Height with Video Background) */}
      <section
        id="home"
        className="relative flex min-h-[calc(100vh-5rem)] scroll-mt-24 flex-col justify-between overflow-hidden px-4 py-10 sm:px-6 sm:py-16 lg:px-8"
      >
        {/* Background Video */}
        <div className="absolute inset-0 -z-10 overflow-hidden bg-slate-950">
          <video
            ref={videoRef}
            src="/trace-video.mp4"
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover object-center"
          />
          {/* Subtle multi-layer cinematic overlay so text is 100% readable while the video remains lively and clear */}
          <div className="absolute inset-0 bg-slate-950/65" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-slate-950/75" />
          {/* Ambient TRACE purple/accent colored glows */}
          <div className="pointer-events-none absolute -left-20 -top-20 size-96 rounded-full bg-primary-600/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 size-96 rounded-full bg-accent-500/20 blur-3xl" />
        </div>

        <div /> {/* Top spacer for vertical balance */}

        {/* Hero Content */}
        <div className="relative z-10 mx-auto w-full max-w-4xl text-center">
          <div className="flex flex-col items-center">
            {/* TRACE Initiative Badge */}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-accent-300 shadow-md backdrop-blur-md">
              <Sparkles className="size-3.5 text-accent-400" />
              <span>An initiative of TRACE Sri Lanka</span>
            </span>

            {/* Main Heading */}
            <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-white drop-shadow-md sm:text-6xl lg:text-7xl">
              TRACE <span className="bg-gradient-to-r from-accent-400 via-pink-400 to-primary-300 bg-clip-text text-transparent">Angel X</span>
            </h1>

            {/* Sub-heading */}
            <p className="mt-4 text-2xl font-bold text-slate-100 drop-shadow sm:text-3xl lg:text-4xl">
              Where Investment Meets Innovation
            </p>

            {/* Description */}
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Connecting investment-ready startups with angel investors, industry expertise and growth opportunities.
            </p>

            {/* CTA Buttons */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link to="/signup/startup">
                <Button size="lg" className="gap-2 border-none bg-gradient-to-r from-accent-500 to-accent-600 px-6 font-semibold text-white shadow-lg shadow-accent-500/30 transition-all hover:scale-105 hover:from-accent-600 hover:to-accent-700">
                  Join as a Startup <ArrowRight className="size-4.5" />
                </Button>
              </Link>
              <Link to="/signup/investor">
                <Button size="lg" variant="outline" className="gap-2 border-white/30 bg-white/15 px-6 font-semibold text-white shadow-lg backdrop-blur-md transition-all hover:scale-105 hover:border-white/60 hover:bg-white/25">
                  Join as an Investor <ArrowRight className="size-4.5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom row: Video controls on right + Explore anchor in center */}
        <div className="relative z-10 flex items-center justify-between pb-2 pt-6">
          <div className="hidden w-36 sm:block" /> {/* Left spacer for balance */}

          {/* Centered Scroll indicator pointing to About section */}
          <div className="flex flex-1 justify-center">
            <a
              href="#about"
              className="group flex flex-col items-center gap-1 text-xs font-medium text-slate-300 transition-colors hover:text-white"
            >
              <span>Explore Angel X</span>
              <ChevronDown className="size-4 animate-bounce text-slate-300 group-hover:text-white" />
            </a>
          </div>

          {/* Video Control Buttons: Pause/Play & Expand */}
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              type="button"
              className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md transition-all hover:bg-black/60 hover:text-white"
              title={isPlaying ? "Pause video" : "Play video"}
              aria-label={isPlaying ? "Pause background video" : "Play background video"}
            >
              {isPlaying ? (
                <>
                  <Pause className="size-3.5 fill-white" />
                  <span className="hidden sm:inline">Pause</span>
                </>
              ) : (
                <>
                  <Play className="size-3.5 fill-white" />
                  <span className="hidden sm:inline">Play</span>
                </>
              )}
            </button>

            <button
              onClick={() => setShowVideoModal(true)}
              type="button"
              className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-md transition-all hover:bg-black/60 hover:text-white"
              title="Watch full video"
              aria-label="Watch full video"
            >
              <Maximize2 className="size-3.5" />
              <span className="hidden sm:inline">Full Video</span>
            </button>
          </div>
        </div>

        {/* Fullscreen Video Modal */}
        {showVideoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
            <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-black shadow-2xl">
              <button
                onClick={() => setShowVideoModal(false)}
                className="absolute right-4 top-4 z-10 flex size-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors hover:bg-white/40"
                aria-label="Close video"
              >
                <X className="size-5" />
              </button>
              <video
                src="/trace-video.mp4"
                controls
                autoPlay
                className="aspect-video w-full object-contain"
              />
            </div>
          </div>
        )}
      </section>

      {/* About (Next Screen) */}
      <section id="about" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
              <Sparkles className="size-3.5"/> The TRACE Investment Ecosystem
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              About Angel X
            </h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-600">
              <p>
                TRACE Angel X is a premier investment-focused initiative powered by TRACE Sri Lanka. We bridge the gap between high-potential, technology-driven startups and seasoned angel investors who provide more than just capital.
              </p>
              <p>
                Through structured annual cohorts, we take founders through an intensive readiness journey — refining pitch decks, solidifying unit economics, and preparing governance — culminating in curated, closed-door demo sessions where real investments take place.
              </p>
              <p className="text-sm font-medium text-primary-900">
                Our mission is to establish a transparent, trustworthy venture pipeline that fuels Sri Lankan innovation on global stages.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {[
              {
                icon: Building2,
                label: "Curated Startups",
                text: "Thoroughly evaluated for market viability, business model strength, and scalable growth before cohort entry.",
              },
              {
                icon: Award,
                label: "Vetted Investors",
                text: "A trusted network of verified angel investors, syndicates, and institutional venture partners.",
              },
              {
                icon: LineChart,
                label: "Structured Readiness",
                text: "Hands-on pitch coaching, financial model auditing, and investor-readiness masterclasses by industry leaders.",
              },
              {
                icon: Rocket,
                label: "Annual Cohorts & Scale",
                text: "Recurring cohort programs running 2026, 2027 and beyond, with continuous post-deal tracking and scaling support.",
              },
            ].map((item) => (
              <Card key={item.label} className="flex flex-col justify-between p-6 transition-all hover:border-primary-200 hover:shadow-md">
                <div>
                  <div className="flex size-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
                    <item.icon className="size-5.5"/>
                  </div>
                  <p className="mt-4 text-base font-bold text-slate-900">{item.label}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{item.text}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl">How It Works</h2>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (<div key={step.title} className="relative">
                <Card className="h-full p-6 text-center">
                  <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary-800 text-white">
                    <step.icon className="size-6"/>
                  </div>
                  <p className="mt-4 text-sm font-semibold text-primary-700">Step {i + 1}</p>
                  <p className="mt-1 text-base font-semibold text-slate-900">{step.title}</p>
                  <p className="mt-2 text-sm text-slate-500">{step.text}</p>
                </Card>
              </div>))}
          </div>
        </div>
      </section>

      {/* For Startups / For Investors */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card id="startups" className="scroll-mt-20 flex flex-col p-8">
            <div className="flex size-11 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
              <Rocket className="size-6"/>
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">For Startups</h3>
            <ul className="mt-4 flex-1 space-y-2.5 text-sm text-slate-600">
              {[
            "Build investment readiness",
            "Access expert sessions",
            "Prepare for investor pitches",
            "Connect with potential investors",
        ].map((item) => (<li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 shrink-0 text-primary-600"/> {item}
                </li>))}
            </ul>
            <Link to="/signup/startup" className="mt-6">
              <Button fullWidth>Join as a Startup</Button>
            </Link>
          </Card>

          <Card id="investors" className="scroll-mt-20 flex flex-col p-8">
            <div className="flex size-11 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
              <Search className="size-6"/>
            </div>
            <h3 className="mt-4 text-xl font-bold text-slate-900">For Investors</h3>
            <ul className="mt-4 flex-1 space-y-2.5 text-sm text-slate-600">
              {[
            "Discover promising startups",
            "Explore startup profiles",
            "Connect through TRACE",
            "Track investment opportunities",
        ].map((item) => (<li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 shrink-0 text-primary-600"/> {item}
                </li>))}
            </ul>
            <Link to="/signup/investor" className="mt-6">
              <Button fullWidth variant="secondary">
                Join as an Investor
              </Button>
            </Link>
          </Card>
        </div>
      </section>

      {/* Events preview */}
      <section id="events" className="scroll-mt-20 bg-slate-50 py-24 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-800">
              <CalendarDays className="size-3.5"/> Networking & Investment
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Upcoming TRACE Angel X Events
            </h2>
            <p className="mt-2.5 max-w-xl text-base text-slate-600">
              Join exclusive pitch sessions, founder-investor roundtables, and cohort demo days.
            </p>
          </div>

          <div className="mt-12">
            {events === null && <PageLoader />}
            {events && events.length === 0 && (
              <EmptyState icon={<CalendarDays className="size-6"/>} title="No upcoming events yet" description="TRACE Angel X events will be listed here as they are scheduled."/>
            )}
            {events && events.length > 0 && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (
                  <Link
                    key={event._id}
                    to={`/events/${event._id}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary-400 hover:shadow-xl cursor-pointer"
                  >
                    {/* Event Photo with Floating Badges */}
                    <div className="relative h-48 w-full overflow-hidden bg-slate-100 sm:h-52">
                      <img
                        src={
                          event.image_url ||
                          "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80"
                        }
                        alt={event.event_name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

                      {/* Event Type Floating Badge */}
                      <span className="absolute top-3 left-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-md">
                        {event.event_type?.replace(/_/g, " ") || "TRACE Angel X"}
                      </span>

                      {/* Top Right Status Badge */}
                      {event.badge && (
                        <span className="absolute top-3 right-3 rounded-full bg-accent-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                          {event.badge}
                        </span>
                      )}

                      {/* Date Badge over image */}
                      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-sm backdrop-blur-xs">
                        <CalendarDays className="size-3.5 text-primary-600" />
                        <span>{formatDate(event.event_date, "d MMMM yyyy")}</span>
                      </div>
                    </div>

                    {/* Event Content */}
                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div>
                        <h3 className="text-lg font-bold tracking-tight text-slate-900 transition-colors group-hover:text-primary-700">
                          {event.event_name}
                        </h3>
                        {event.description && (
                          <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
                            {event.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
                        {event.venue ? (
                          <p className="flex items-center gap-1.5 font-medium text-slate-500">
                            <MapPin className="size-4 shrink-0 text-primary-600" />
                            <span className="max-w-[180px] truncate">{event.venue}</span>
                          </p>
                        ) : <div />}

                        <span className="inline-flex items-center gap-1 font-semibold text-primary-700 transition-transform group-hover:translate-x-1">
                          View Details <ArrowRight className="size-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative flex flex-col items-center gap-4 overflow-hidden rounded-2xl border border-primary-800/40 bg-gradient-to-br from-primary-950 via-primary-900 to-primary-950 p-10 text-center text-white shadow-2xl sm:p-14">
          <div className="pointer-events-none absolute -right-14 -top-14 size-48 rounded-full bg-primary-500/30 blur-3xl"/>
          <div className="pointer-events-none absolute -bottom-14 -left-14 size-48 rounded-full bg-accent-500/20 blur-3xl"/>
          <h2 className="relative text-2xl font-bold sm:text-3xl lg:text-4xl">Ready to be part of Angel X?</h2>
          <p className="relative max-w-xl text-base text-white/80 sm:text-lg">
            Whether you're building the next great startup or looking for your next investment, TRACE Angel X is
            where it starts.
          </p>
          <div className="relative mt-3 flex flex-wrap justify-center gap-4">
            <Link to="/signup/startup">
              <Button size="lg" className="border-none bg-accent-500 font-semibold text-white shadow-md hover:bg-accent-600">
                Join as a Startup
              </Button>
            </Link>
            <Link to="/signup/investor">
              <Button size="lg" variant="outline" className="border-white/50 font-semibold text-white hover:bg-white/10">
                Join as an Investor
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>);
};
