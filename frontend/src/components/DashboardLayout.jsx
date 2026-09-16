import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { NotificationBell } from "@/components/NotificationBell";
import { useAuthStore } from "@/store/authStore";
export const DashboardLayout = ({ navItems, roleLabel, basePath, title }) => {
    const [mobileOpen, setMobileOpen] = useState(false);
    const user = useAuthStore((s) => s.user);
    return (<div className="flex min-h-screen bg-slate-50">
      <Sidebar items={navItems} roleLabel={roleLabel} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)}/>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
              <Menu className="size-5"/>
            </button>
            {title && <h1 className="text-base font-semibold text-slate-900">{title}</h1>}
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell basePath={basePath}/>
            <div className="hidden items-center gap-2 border-l border-slate-100 pl-3 sm:flex">
              <div className="flex size-8 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-800">
                {user?.email?.charAt(0).toUpperCase()}
              </div>
              <div className="leading-tight">
                <p className="max-w-[160px] truncate text-sm font-medium text-slate-800">{user?.email}</p>
                <p className="text-[11px] text-slate-400">{roleLabel}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>);
};
