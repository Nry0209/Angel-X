import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/Button";
import { cn } from "@/lib/cn";
const navLinks = [
    { label: "Home", to: "/" },
    { label: "About Angel X", to: "/#about" },
    { label: "Startups", to: "/#startups" },
    { label: "Investors", to: "/#investors" },
    { label: "Events", to: "/#events" },
    { label: "How It Works", to: "/#how-it-works" },
];
export const PublicHeader = () => {
    const [open, setOpen] = useState(false);
    return (<header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary-800 text-sm font-bold text-white">
            AX
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-slate-900">TRACE Angel X</p>
            <p className="text-[11px] text-slate-500">by TRACE Sri Lanka</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (<NavLink key={link.label} to={link.to} className="text-sm font-medium text-slate-600 transition-colors hover:text-primary-700">
              {link.label}
            </NavLink>))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/login" className="text-sm font-medium text-slate-700 hover:text-primary-700">
            Login
          </Link>
          <Link to="/signup/startup">
            <Button variant="secondary" size="sm">
              Join as Startup
            </Button>
          </Link>
          <Link to="/signup/investor">
            <Button size="sm">Join as Investor</Button>
          </Link>
        </div>

        <button onClick={() => setOpen((o) => !o)} className="flex size-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Toggle menu">
          {open ? <X className="size-5"/> : <Menu className="size-5"/>}
        </button>
      </div>

      <div className={cn("border-t border-slate-100 bg-white lg:hidden", open ? "block" : "hidden")}>
        <div className="flex flex-col gap-1 px-4 py-3">
          {navLinks.map((link) => (<NavLink key={link.label} to={link.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
              {link.label}
            </NavLink>))}
          <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
            <Link to="/login" onClick={() => setOpen(false)}>
              <Button variant="secondary" fullWidth>
                Login
              </Button>
            </Link>
            <Link to="/signup/startup" onClick={() => setOpen(false)}>
              <Button variant="outline" fullWidth>
                Join as Startup
              </Button>
            </Link>
            <Link to="/signup/investor" onClick={() => setOpen(false)}>
              <Button fullWidth>Join as Investor</Button>
            </Link>
          </div>
        </div>
      </div>
    </header>);
};
