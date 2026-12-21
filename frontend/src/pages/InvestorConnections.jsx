import { Link } from "react-router-dom";
import { useFetch } from "@/hooks/useFetch";
import { StatCard } from "@/components/Card";
import { Handshake } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { formatDate } from "@/lib/format";
import { getMyConnections } from "@/api/connections";
import { useAuthStore } from "@/store/authStore";
export const InvestorConnections = () => {
    const userId = useAuthStore((s) => s.user?.id);
    const { data, loading, error } = useFetch(getMyConnections);
    if (loading) return <PageLoader />;
    if (error) return <p role="alert">{error}</p>;
    const connections = data.data;
    const pending = connections.filter(c => ["PENDING", "UNDER_REVIEW", "STARTUP_CONSENT_PENDING"].includes(c.status));
    return (<div>
      <PageHeader title="Connection Requests" subtitle="Follow your introduction requests through TRACE."
        action={<Link className="rounded-xl bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-800" to="/investor/startups">Browse startups</Link>}/>
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label="Total requests" value={connections.length}/>
        <StatCard label="Awaiting review or consent" value={pending.length}/>
        <StatCard label="Accepted" value={connections.filter(c => c.status === "ACCEPTED").length}/>
      </div>

      {connections.length === 0 ? (<EmptyState icon={<Handshake className="size-6"/>} title="No connection requests yet" description="Open a startup in the network to request an introduction through TRACE."/>) : (<Table>
          <Thead>
            <Th>Direction</Th>
            <Th>With</Th>
            <Th>Reason</Th>
            <Th>Date</Th>
            <Th>Status</Th>
          </Thead>
          <Tbody>
            {connections.map((c) => {
                const isRequester = c.requester?._id === userId;
                const other = isRequester ? c.target : c.requester;
                const cohortTarget = isRequester ? c.cohort_application : null;
                return (<Tr key={c._id}>
                  <Td>{isRequester ? "Sent" : "Received"}</Td>
                  <Td>
                    {cohortTarget
                      ? `${cohortTarget.business_name} (Angel X Cohort ${cohortTarget.cohort_year})`
                      : other?.email || "TRACE startup"}
                  </Td>
                  <Td className="max-w-[220px] truncate">{c.reason}</Td>
                  <Td>{formatDate(c.createdAt)}</Td>
                  <Td>
                    <StatusBadge status={c.status}/>
                  </Td>
                </Tr>);
            })}
          </Tbody>
        </Table>)}
    </div>);
};
