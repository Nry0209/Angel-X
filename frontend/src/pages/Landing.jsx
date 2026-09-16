import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, Building2, CalendarDays, CheckCircle2, LineChart, MapPin, Rocket, Search, ShieldCheck, Sparkles, UserCheck, Users, } from "lucide-react";
import { HeroCarousel } from "@/components/HeroCarousel";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { getPublicEvents } from "@/api/events";
import { formatDate } from "@/lib/format";
const steps = [
    { icon: UserCheck, title: "Register", text: "Startups and investors submit their application through TRACE Angel X." },
    { icon: ShieldCheck, title: "Get Verified", text: "TRACE reviews every application to keep the ecosystem trusted and curated." },
    { icon: Users, title: "Connect", text: "Approved members access the network, events and introduction requests." },
    { icon: LineChart, title: "Grow", text: "Startups build investment readiness while investors track real opportunities." },
];
export const Landing = () => {
    const [events, setEvents] = useState(null);
    useEffect(() => {
        getPublicEvents()
            .then((res) => setEvents(res.data))
            .catch(() => setEvents([]));
    }, []);
    return (<div>
      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-50 px-3 py-1 text-xs font-medium text-accent-700">
              <Sparkles className="size-3.5"/> An initiative of TRACE Sri Lanka
            </span>
            <h1 className="mt-5 bg-gradient-to-r from-accent-500 via-primary-500 to-primary-700 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">
              TRACE Angel X
            </h1>
            <p className="mt-2 text-xl font-semibold text-primary-800 sm:text-2xl">Where Investment Meets Innovation</p>
            <p className="mt-4 max-w-lg text-base text-slate-600">
              Connecting investment-ready startups with angel investors, industry expertise and growth
              opportunities.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup/startup">
                <Button size="lg">
                  Join as a Startup <ArrowRight className="size-4"/>
                </Button>
              </Link>
              <Link to="/signup/investor">
                <Button size="lg" variant="secondary">
                  Join as an Investor <ArrowRight className="size-4"/>
                </Button>
              </Link>
            </div>
          </div>

          <HeroCarousel />
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-3">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">About Angel X</h2>
            <p className="mt-4 text-sm text-slate-600">
              TRACE Angel X is an investment-focused initiative of TRACE Sri Lanka that curates investment-ready
              startups and connects them with vetted angel investors and corporate capital. Every cohort runs
              through a structured, TRACE-managed program — from readiness building to closed-door pitch sessions —
              so that both founders and investors engage with confidence.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-2">
            {[
            { icon: Building2, label: "Curated startups", text: "Reviewed and approved by TRACE before joining any cohort." },
            { icon: Award, label: "Vetted investors", text: "A trusted network of angel and corporate investors." },
            { icon: Rocket, label: "Annual cohorts", text: "A recurring program running 2026, 2027, 2028 and beyond." },
        ].map((item) => (<Card key={item.label} className="p-5">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
                  <item.icon className="size-5"/>
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-900">{item.label}</p>
                <p className="mt-1 text-sm text-slate-500">{item.text}</p>
              </Card>))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-slate-50 py-20">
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
          <Card id="startups" className="flex flex-col p-8">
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

          <Card id="investors" className="flex flex-col p-8">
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
      <section id="events" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">Upcoming TRACE Angel X Events</h2>
          </div>

          <div className="mt-10">
            {events === null && <PageLoader />}
            {events && events.length === 0 && (<EmptyState icon={<CalendarDays className="size-6"/>} title="No upcoming events yet" description="TRACE Angel X events will be listed here as they are scheduled."/>)}
            {events && events.length > 0 && (<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {events.map((event) => (<Card key={event._id} hoverable className="p-5">
                    <p className="text-xs font-medium uppercase tracking-wide text-primary-700">
                      {event.event_type?.replace(/_/g, " ") || "TRACE Angel X"}
                    </p>
                    <h3 className="mt-1 text-base font-semibold text-slate-900">{event.event_name}</h3>
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                      <CalendarDays className="size-4"/> {formatDate(event.event_date, "d MMMM yyyy")}
                    </p>
                    {event.venue && (<p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                        <MapPin className="size-4"/> {event.venue}
                      </p>)}
                  </Card>))}
              </div>)}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <Card className="relative flex flex-col items-center gap-4 overflow-hidden bg-primary-950 p-10 text-center text-white">
          <div className="pointer-events-none absolute -right-14 -top-14 size-48 rounded-full bg-primary-500/40 blur-3xl"/>
          <div className="pointer-events-none absolute -bottom-14 -left-14 size-48 rounded-full bg-accent-500/30 blur-3xl"/>
          <h2 className="relative text-2xl font-bold sm:text-3xl">Ready to be part of Angel X?</h2>
          <p className="relative max-w-xl text-white/70">
            Whether you're building the next great startup or looking for your next investment, TRACE Angel X is
            where it starts.
          </p>
          <div className="relative mt-2 flex flex-wrap justify-center gap-3">
            <Link to="/signup/startup">
              <Button variant="secondary">Join as a Startup</Button>
            </Link>
            <Link to="/signup/investor">
              <Button variant="outline" className="border-white/40 text-white hover:bg-white/10">
                Join as an Investor
              </Button>
            </Link>
          </div>
        </Card>
      </section>
    </div>);
};
