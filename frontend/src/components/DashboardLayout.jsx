import { useState, useRef, useEffect } from "react";
import { NavLink, Outlet, Link, useLocation } from "react-router-dom";
import { LogOut, Menu, Settings, User, X } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { NotificationBell } from "@/components/NotificationBell";
import { useAuthStore } from "@/store/authStore";
import { cn } from "@/lib/cn";

export const DashboardLayout = ({ navItems, roleLabel, basePath, title }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const hasProfile = basePath === "/startup" || basePath === "/investor";
  const isStartupDashboard =
    basePath === "/startup" &&
    (location.pathname === "/startup" || location.pathname === "/startup/");
  const isDarkHeader = isStartupDashboard;

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Admin Portal Layout with Sidebar (as requested: "admin eke side bar ek add krnna admin page eke mkut wenas kanrna epa kalin wage krnna")
  if (basePath === "/admin") {
    return (
      <div className="flex min-h-screen bg-slate-50 text-slate-900">
        <Sidebar
          items={navItems}
          roleLabel={roleLabel}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="size-5" />
              </button>
              {title && (
                <h1 className="text-base font-semibold text-slate-900">
                  {title}
                </h1>
              )}
            </div>

            <div className="flex items-center gap-3">
              <NotificationBell basePath={basePath} isDark={false} />
              <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex">
                <div className="flex size-8 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-800">
                  {user?.email?.charAt(0).toUpperCase()}
                </div>
                <div className="leading-tight">
                  <p className="max-w-[160px] truncate text-sm font-medium text-slate-800">
                    {user?.email}
                  </p>
                  <p className="text-[11px] text-slate-400">{roleLabel}</p>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "min-h-screen flex flex-col bg-white",
        isStartupDashboard
          ? "bg-slate-950 text-slate-100"
          : "bg-white text-slate-900"
      )}
    >
      {/* Responsive Header: Transparent floating on hero dashboard, White on all tabs */}
      <header
        className={cn(
          "z-40 transition-colors duration-150",
          isDarkHeader
            ? "absolute top-0 left-0 right-0 bg-transparent border-b border-white/15 text-white shadow-none"
            : "sticky top-0 border-b border-slate-200/90 bg-white/95 backdrop-blur-md shadow-xs text-slate-900"
        )}
      >
        <div className="flex h-16 sm:h-18 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Brand Logo & Role Badge */}
          <div className="flex items-center gap-3 shrink-0">
            <Link to={basePath || "/"} className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="TRACE Angel X"
                className={cn(
                  "h-10 sm:h-11 w-auto object-contain transition-transform hover:scale-105",
                  isDarkHeader && "brightness-110"
                )}
              />
            </Link>
            {roleLabel && (
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm",
                  isDarkHeader
                    ? "bg-white/10 border border-white/15 text-purple-200"
                    : "bg-primary-50 border border-primary-200 text-primary-700"
                )}
              >
                {roleLabel}
              </span>
            )}
            {title && (
              <span
                className={cn(
                  "hidden text-sm font-medium sm:inline xl:hidden",
                  isDarkHeader ? "text-slate-400" : "text-slate-500"
                )}
              >
                / {title}
              </span>
            )}
          </div>

          {/* Right Group: Nav Tabs placed right next to Notification Bell & Profile Avatar */}
          <div className="flex items-center gap-3 sm:gap-5">
            {navItems && navItems.length > 0 && (
              <nav className="hidden lg:flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                {navItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        "inline-flex shrink-0 items-center rounded-full px-3.5 py-1.5 text-xs sm:text-sm transition-all duration-150",
                        isDarkHeader
                          ? isActive
                            ? "bg-white/20 text-white font-semibold backdrop-blur-md border border-white/25 shadow-xs"
                            : "text-white/80 hover:text-white hover:bg-white/10 font-medium"
                          : isActive
                            ? "bg-primary-50 text-primary-800 font-semibold border border-primary-200/80 shadow-xs"
                            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium"
                      )
                    }
                  >
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            )}

            {/* Subtle Divider between Tabs & Action Icons */}
            <div
              className={cn(
                "hidden h-5 w-px lg:block",
                isDarkHeader ? "bg-white/20" : "bg-slate-200"
              )}
              aria-hidden="true"
            />

            {/* Notification Bell & Compact Profile Avatar */}
            <div className="flex items-center gap-2.5 shrink-0">
              <NotificationBell basePath={basePath} isDark={isDarkHeader} />

              {/* Small Circular Profile Avatar Button */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-primary-800 text-sm font-bold text-white shadow-xs border border-white/25 transition-transform hover:scale-105 focus:outline-hidden ring-2 ring-transparent hover:ring-primary-400/50"
                  aria-label="User profile menu"
                  title={user?.email || "User profile"}
                >
                  {user?.email?.charAt(0).toUpperCase()}
                </button>

                {/* Profile Dropdown Menu */}
                {profileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 origin-top-right rounded-2xl border border-slate-200/90 bg-white p-2 shadow-2xl ring-1 ring-black/5 z-50 animate-in fade-in zoom-in-95 duration-100 text-slate-900">
                    {/* User Profile Header Card */}
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 border border-slate-100">
                      <div className="flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-primary-800 text-base font-bold text-white shadow-sm">
                        {user?.email?.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1 leading-tight">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {user?.email}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-800">
                            {roleLabel}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                            <span className="size-1.5 rounded-full bg-emerald-500" />
                            Approved
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Navigation Links */}
                    <div className="mt-2 space-y-0.5">
                      {hasProfile && (
                        <Link
                          to={`${basePath}/profile`}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 transition-colors hover:bg-primary-50 hover:text-primary-800"
                        >
                          <User className="size-4 text-primary-600" />
                          <span>View Profile Details</span>
                        </Link>
                      )}
                      <Link
                        to={`${basePath}/settings`}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
                      >
                        <Settings className="size-4 text-slate-500" />
                        <span>Account Settings</span>
                      </Link>
                    </div>

                    {/* Logout Button */}
                    <div className="mt-1 border-t border-slate-100 pt-1">
                      <button
                        onClick={() => {
                          setProfileOpen(false);
                          logout();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-danger-600 transition-colors hover:bg-danger-50"
                      >
                        <LogOut className="size-4" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className={cn(
                "flex size-9 items-center justify-center rounded-lg lg:hidden transition-colors",
                isDarkHeader
                  ? "text-white/80 hover:bg-white/10 hover:text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-2xl flex flex-col text-slate-900">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-5">
              <div className="flex items-center gap-2">
                <img
                  src="/logo.png"
                  alt="TRACE Angel X"
                  className="h-8 w-auto object-contain"
                />
                {roleLabel && (
                  <span className="rounded-md bg-primary-50 px-2 py-0.5 text-[10px] font-bold uppercase text-primary-700">
                    {roleLabel}
                  </span>
                )}
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="size-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
              {hasProfile && (
                <NavLink
                  to={`${basePath}/profile`}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary-50 text-primary-800 font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    )
                  }
                >
                  <User className="size-4 shrink-0 text-primary-600" />
                  My Profile Details
                </NavLink>
              )}
              {navItems?.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary-50 text-primary-800 font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    )
                  }
                >
                  <item.icon className="size-4 shrink-0 text-primary-600" />
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="border-t border-slate-100 p-4">
              <div className="mb-3 flex items-center gap-2 px-1">
                <div className="flex size-8 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-800">
                  {user?.email?.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-xs font-semibold text-slate-800">
                    {user?.email}
                  </p>
                  <p className="text-[10px] text-slate-400">{roleLabel}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-danger-50 hover:text-danger-600 hover:border-danger-200"
              >
                <LogOut className="size-3.5" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <main
        className={cn(
          "flex-1 w-full bg-white",
          isStartupDashboard
            ? ""
            : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6"
        )}
      >
        <Outlet />
      </main>
    </div>
  );
};
