import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Tabs } from "@/components/Tabs";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { EventCard } from "@/components/EventCard";
import { getEvents, getMyEvents } from "@/api/events";
import { getErrorMessage } from "@/lib/api";
export const EventsListPage = () => {
    const [tab, setTab] = useState("upcoming");
    const [upcoming, setUpcoming] = useState([]);
    const [past, setPast] = useState([]);
    const [mine, setMine] = useState([]);
    const [loading, setLoading] = useState(true);
    const loadAll = () => {
        setLoading(true);
        Promise.all([getEvents("UPCOMING"), getEvents("COMPLETED"), getMyEvents()])
            .then(([upcomingRes, pastRes, mineRes]) => {
            setUpcoming(upcomingRes.data);
            setPast(pastRes.data);
            setMine(mineRes.data);
        })
            .catch(error => toast.error(getErrorMessage(error, "Failed to load events")))
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        loadAll();
    }, []);
    const lists = { upcoming, past, mine };
    const activeList = lists[tab];
    return (<div>
      <PageHeader title="Events & Sessions" subtitle="TRACE Angel X sessions, pitches and networking events."/>

      <Tabs value={tab} onChange={(v) => setTab(v)} tabs={[
            { label: "Upcoming", value: "upcoming", count: upcoming.length },
            { label: "Past Events", value: "past", count: past.length },
            { label: "My Events", value: "mine", count: mine.length },
        ]}/>

      <div className="mt-6">
        {loading ? (<PageLoader />) : activeList.length === 0 ? (<EmptyState icon={<CalendarDays className="size-6"/>} title="No events here yet"/>) : (<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeList.map((event) => (<EventCard key={event._id} event={event} onRegister={loadAll}/>))}
          </div>)}
      </div>
    </div>);
};
