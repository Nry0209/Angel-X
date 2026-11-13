import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { LogIn, Menu, X } from "lucide-react";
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
    const location = useLocation();
    const navigate = useNavigate();

    const handleNavClick = (e, to) => {
        setOpen(false);

        if (to === "/") {
            if (location.pathname === "/") {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
                window.history.pushState(null, "", "/");
            }
            return;
        }

        if (to.startsWith("/#")) {
            const id = to.replace("/#", "");
            if (location.pathname === "/") {
                e.preventDefault();
                const element = document.getElementById(id);
                if (element) {
                    element.scrollIntoView({ behavior: "smooth" });
                    window.history.pushState(null, "", to);
                }
            } else {
                navigate(to);
            }
        }
    };

    const handleLogoClick = (e) => {
        if (location.pathname === "/") {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
            window.history.pushState(null, "", "/");
        }
    };

    return (
        <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link to="/" onClick={handleLogoClick} className="flex items-center">
              <img
                src="/logo.png"
                alt="TRACE Angel X"
                className="h-11 w-auto object-contain transition-transform hover:scale-105 sm:h-12"
              />
            </Link>

            {/* Right side: Navigation links placed right next to Login */}
            <div className="hidden items-center gap-7 lg:flex">
              <nav className="flex items-center gap-7">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.label}
                    to={link.to}
                    onClick={(e) => handleNavClick(e, link.to)}
                    className="text-sm font-medium text-slate-600 transition-colors hover:text-primary-700"
                  >
                    {link.label}
                  </NavLink>
                ))}
              </nav>

              <div className="h-5 w-px bg-slate-200" aria-hidden="true" />

              <Link to="/login">
                <Button size="sm" className="gap-2 px-5 font-semibold shadow-xs">
                  <LogIn className="size-4" />
                  <span>Login</span>
                </Button>
              </Link>
            </div>

            <button onClick={() => setOpen((o) => !o)} className="flex size-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Toggle menu">
              {open ? <X className="size-5"/> : <Menu className="size-5"/>}
            </button>
          </div>

          <div className={cn("border-t border-slate-100 bg-white lg:hidden", open ? "block" : "hidden")}>
            <div className="flex flex-col gap-1 px-4 py-3">
              {navLinks.map((link) => (
                <NavLink
                  key={link.label}
                  to={link.to}
                  onClick={(e) => handleNavClick(e, link.to)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-2 border-t border-slate-100 pt-3">
                <Link to="/login" onClick={() => setOpen(false)}>
                  <Button fullWidth className="gap-2">
                    <LogIn className="size-4" />
                    <span>Login</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </header>
    );
};
