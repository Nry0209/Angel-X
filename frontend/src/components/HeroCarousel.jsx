import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Lightbulb, Presentation, Rocket, TrendingUp, Users2 } from "lucide-react";
import { cn } from "@/lib/cn";
const slides = [
    {
        icon: Lightbulb,
        title: "Startup Innovation",
        text: "Curated, investment-ready startups building solutions for real markets.",
    },
    {
        icon: Presentation,
        title: "Pitching Excellence",
        text: "Startups get investment-ready through structured coaching and mock pitch sessions.",
    },
    {
        icon: Users2,
        title: "Angel Investors",
        text: "A trusted network of angel investors and corporate capital, vetted by TRACE.",
    },
    {
        icon: TrendingUp,
        title: "Business Growth",
        text: "From first cheque to scale — supporting founders well beyond the pitch.",
    },
    {
        icon: Rocket,
        title: "Investment Meets Innovation",
        text: "TRACE Angel X connects Sri Lanka's most promising ventures with the capital to grow.",
    },
];
export const HeroCarousel = () => {
    const [index, setIndex] = useState(0);
    useEffect(() => {
        const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), 5000);
        return () => clearInterval(timer);
    }, []);
    const slide = slides[index];
    return (<div className="relative overflow-hidden rounded-2xl bg-primary-950 text-white">
      {/* Poster-style glow blobs */}
      <div className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary-500/40 blur-3xl"/>
      <div className="pointer-events-none absolute -bottom-16 -left-16 size-56 rounded-full bg-accent-500/30 blur-3xl"/>

      <div className="relative flex min-h-[280px] flex-col items-center justify-center gap-4 px-8 py-14 text-center sm:min-h-[320px]">
        <div className="flex size-14 items-center justify-center rounded-2xl border border-accent-300/30 bg-white/5">
          <slide.icon className="size-7 text-accent-200"/>
        </div>
        <h3 className="bg-gradient-to-r from-accent-300 via-accent-200 to-primary-200 bg-clip-text text-xl font-semibold text-transparent sm:text-2xl">
          {slide.title}
        </h3>
        <span className="h-px w-16 bg-gradient-to-r from-accent-400 to-primary-300"/>
        <p className="max-w-md text-sm text-white/70 sm:text-base">{slide.text}</p>
      </div>

      <button onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)} className="absolute left-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Previous slide">
        <ChevronLeft className="size-5"/>
      </button>
      <button onClick={() => setIndex((i) => (i + 1) % slides.length)} className="absolute right-3 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label="Next slide">
        <ChevronRight className="size-5"/>
      </button>

      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
        {slides.map((_, i) => (<button key={i} onClick={() => setIndex(i)} className={cn("h-1.5 rounded-full transition-all", i === index ? "w-6 bg-accent-300" : "w-1.5 bg-white/30")} aria-label={`Go to slide ${i + 1}`}/>))}
      </div>
    </div>);
};
