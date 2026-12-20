import { useEffect, useState } from "react";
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
    const [connections, setConnections] = useState(null);
    useEffect(() => {
        getMyConnections().then((res) => setConnections(res.data));
    }, []);
    if (!connections)
        return <PageLoader />;
    return (<div>
      <PageHeader title="Connection Requests" subtitle="Introduction requests you've sent or received through TRACE."/>

      {connections.length === 0 ? (<EmptyState icon={<Handshake className="size-6"/>} title="No connection requests yet"/>) : (<Table>
          <Thead>
            <Th>Direction</Th>
            <Th>With</Th>
            <Th>Reason</Th>
            <Th>Date</Th>
            <Th>Status</Th>
          </Thead>
          <Tbody>
            {connections.map((c) => {
                const isRequester = c.requester._id === userId;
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
