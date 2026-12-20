import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Handshake } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { StatusBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { formatDate } from "@/lib/format";
import { getErrorMessage } from "@/lib/api";
import { getMyConnections, recordStartupConsent } from "@/api/connections";
import { useAuthStore } from "@/store/authStore";

export const StartupIntroductions = () => {
    const userId = useAuthStore((state) => state.user?.id);
    const [connections, setConnections] = useState(null);
    const [savingId, setSavingId] = useState(null);
    const load = () => getMyConnections().then((response) => setConnections(response.data));

    useEffect(() => {
        load().catch((error) => toast.error(getErrorMessage(error, "Unable to load introduction requests")));
    }, []);

    const decide = async (id, consent) => {
        setSavingId(id);
        try {
            await recordStartupConsent(id, consent);
            toast.success(consent ? "Consent recorded; TRACE will coordinate the introduction" : "Declined; contact details remain private");
            await load();
        } catch (error) {
            toast.error(getErrorMessage(error, "Unable to record consent"));
        } finally {
            setSavingId(null);
        }
    };

    if (!connections) return <PageLoader/>;
    const requests = connections.filter((item) =>
        String(item.target?._id) === String(userId) || item.status === "ACCEPTED"
    );

    return (
      <div>
        <PageHeader title="Investor Interest & Introductions" subtitle="TRACE reviews investor interest and coordinates consent before sharing identities or contact details."/>
        {requests.length === 0 ? (
          <EmptyState icon={<Handshake className="size-6"/>} title="No introduction activity yet"/>
        ) : (
          <div className="space-y-4">
            {requests.map((item) => (
              <Card key={item._id}>
                <CardHeader
                  title={item.requester?.email || "An investor"}
                  subtitle={`${item.source === "TRACE_NETWORK" ? "TRACE Startup Network" : "Angel X Curated"} · ${formatDate(item.createdAt)}`}
                  action={<StatusBadge status={item.status}/>}
                />
                <CardBody className="space-y-3">
                  {item.reason && <p className="text-sm text-slate-600">{item.reason}</p>}
                  {item.status === "STARTUP_CONSENT_PENDING" && (
                    <>
                      <p className="text-sm text-slate-600">TRACE reviewed this interest. If you consent, TRACE may facilitate the introduction and share your approved contact details with this investor.</p>
                      <div className="flex flex-wrap gap-2">
                        <Button loading={savingId === item._id} onClick={() => decide(item._id, true)}>Consent to Introduction</Button>
                        <Button variant="secondary" disabled={savingId === item._id} onClick={() => decide(item._id, false)}>Decline</Button>
                      </div>
                    </>
                  )}
                  {item.status === "ACCEPTED" && (
                    <p className="text-sm text-slate-600">
                      TRACE has approved the introduction. Investor contact: {item.requester?.email || "Unavailable"}.
                    </p>
                  )}
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
};
