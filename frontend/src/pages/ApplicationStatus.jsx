import { Clock, ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";
import { Card } from "@/components/Card";
import { Button } from "@/components/Button";
import { useAuthStore } from "@/store/authStore";
const statusConfig = {
    PENDING: {
        icon: Clock,
        iconClass: "bg-warning-50 text-warning-700",
        badge: "🟡 Pending TRACE Review",
        title: "Application Status",
        message: "Your registration has been submitted successfully. TRACE will review your information and notify you once a decision has been made.",
    },
    APPROVED: {
        icon: ShieldCheck,
        iconClass: "bg-success-50 text-success-700",
        badge: "🟢 Approved",
        title: "Application Status",
        message: "Your TRACE Angel X account has been approved.",
    },
    REJECTED: {
        icon: ShieldX,
        iconClass: "bg-danger-50 text-danger-700",
        badge: "🔴 Application Rejected",
        title: "Application Status",
        message: "Your access to the TRACE Angel X platform has been disabled.",
    },
    SUSPENDED: {
        icon: ShieldAlert,
        iconClass: "bg-danger-50 text-danger-700",
        badge: "🔴 Account Suspended",
        title: "Application Status",
        message: "Your account has been suspended. Please contact TRACE for more information.",
    },
};
export const ApplicationStatus = () => {
    const { user, logout } = useAuthStore();
    const status = user?.account_status || "PENDING";
    const config = statusConfig[status];
    return (<Card className="w-full max-w-lg p-10 text-center">
      <div className={`mx-auto flex size-14 items-center justify-center rounded-full ${config.iconClass}`}>
        <config.icon className="size-7"/>
      </div>
      <p className="mt-5 text-sm font-medium text-slate-500">{config.badge}</p>
      <h1 className="mt-2 text-2xl font-bold text-slate-900">{config.title}</h1>
      <p className="mt-3 text-sm text-slate-500">{config.message}</p>
      {user?.email && <p className="mt-4 text-xs text-slate-400">Signed in as {user.email}</p>}
      <Button variant="secondary" fullWidth className="mt-6" onClick={logout}>
        Logout
      </Button>
    </Card>);
};
