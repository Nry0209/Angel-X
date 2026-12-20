import { useEffect, useState } from "react";
import { Building2, CalendarDays, ClipboardCheck, Handshake, Layers, MessageCircleQuestion, Users, } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/Card";
import { PageLoader } from "@/components/Spinner";
import { getDashboardStats } from "@/api/admin";
export const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    useEffect(() => {
        getDashboardStats().then((res) => setStats(res.data));
    }, []);
    if (!stats)
        return <PageLoader />;
    return (<div>
      <PageHeader title="TRACE Admin Dashboard" subtitle="An overview of the entire Angel X ecosystem."/>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Startups" value={stats.totalStartups} icon={<Building2 className="size-5"/>}/>
        <StatCard label="Total Investors" value={stats.totalInvestors} icon={<Users className="size-5"/>}/>
        <StatCard label="Pending Applications" value={stats.pendingApplications} icon={<ClipboardCheck className="size-5"/>}/>
        <StatCard label="Active Cohort" value={stats.activeCohort?.cohort_name || "None"} icon={<Layers className="size-5"/>}/>
        <StatCard label="2026 Round 1 Selected" value={stats.roundOneSelected} icon={<ClipboardCheck className="size-5"/>}/>
        <StatCard label="2026 Round 2 Selected" value={stats.roundTwoSelected} icon={<ClipboardCheck className="size-5"/>}/>
        <StatCard label="2026 Mini Pitch Participants" value={stats.miniPitchParticipants} icon={<Layers className="size-5"/>}/>
        <StatCard label="2026 Final Investor Pitch Finalists" value={stats.finalInvestorPitchParticipants} icon={<Handshake className="size-5"/>}/>
        <StatCard label="Upcoming Events" value={stats.upcomingEvents} icon={<CalendarDays className="size-5"/>}/>
        <StatCard label="Pending Inquiries" value={stats.pendingInquiries} icon={<MessageCircleQuestion className="size-5"/>}/>
        <StatCard label="Pending Connection Requests" value={stats.pendingConnections} icon={<Handshake className="size-5"/>}/>
      </div>
    </div>);
};
