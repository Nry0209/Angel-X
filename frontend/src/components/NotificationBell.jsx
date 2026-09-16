import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { getMyNotifications, markAllNotificationsRead, markNotificationRead } from "@/api/notifications";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/cn";
import { Link } from "react-router-dom";
export const NotificationBell = ({ basePath }) => {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const ref = useRef(null);
    const unreadCount = notifications.filter((n) => !n.is_read).length;
    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const res = await getMyNotifications();
            setNotifications(res.data);
        }
        catch {
            // silently ignore - bell is non-critical
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchNotifications, 60000);
        return () => clearInterval(interval);
    }, []);
    useEffect(() => {
        const onClickOutside = (e) => {
            if (ref.current && !ref.current.contains(e.target))
                setOpen(false);
        };
        document.addEventListener("mousedown", onClickOutside);
        return () => document.removeEventListener("mousedown", onClickOutside);
    }, []);
    const handleMarkRead = async (id) => {
        setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, is_read: true } : n)));
        try {
            await markNotificationRead(id);
        }
        catch {
            fetchNotifications();
        }
    };
    const handleMarkAll = async () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
        try {
            await markAllNotificationsRead();
        }
        catch {
            fetchNotifications();
        }
    };
    return (<div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="relative flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700" aria-label="Notifications">
        <Bell className="size-5"/>
        {unreadCount > 0 && (<span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-danger-600 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>)}
      </button>

      {open && (<div className="absolute right-0 z-40 mt-2 w-80 max-w-[90vw] rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-semibold text-slate-800">Notifications</p>
            {unreadCount > 0 && (<button onClick={handleMarkAll} className="flex items-center gap-1 text-xs font-medium text-primary-700 hover:text-primary-800">
                <CheckCheck className="size-3.5"/> Mark all as read
              </button>)}
          </div>
          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {!loading && notifications.length === 0 && (<p className="px-4 py-8 text-center text-sm text-slate-400">You're all caught up.</p>)}
            {notifications.slice(0, 8).map((n) => (<button key={n._id} onClick={() => handleMarkRead(n._id)} className={cn("block w-full border-b border-slate-50 px-4 py-3 text-left transition-colors hover:bg-slate-50", !n.is_read && "bg-primary-50/40")}>
                <div className="flex items-start gap-2">
                  {!n.is_read && <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary-600"/>}
                  <div className={cn(!n.is_read ? "" : "pl-3.5")}>
                    <p className="text-sm font-medium text-slate-800">{n.title}</p>
                    {n.message && <p className="mt-0.5 text-xs text-slate-500">{n.message}</p>}
                    <p className="mt-1 text-[11px] text-slate-400">{timeAgo(n.createdAt)}</p>
                  </div>
                </div>
              </button>))}
          </div>
          <div className="border-t border-slate-100 p-2">
            <Link to={`${basePath}/notifications`} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-center text-sm font-medium text-primary-700 hover:bg-primary-50">
              View all notifications
            </Link>
          </div>
        </div>)}
    </div>);
};
