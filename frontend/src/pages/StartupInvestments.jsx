import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/Card";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { formatCurrency, formatDate } from "@/lib/format";
import { getMyInvestments } from "@/api/investments";
export const StartupInvestments = () => {
    const [investments, setInvestments] = useState(null);
    useEffect(() => {
        getMyInvestments().then((res) => setInvestments(res.data));
    }, []);
    if (!investments)
        return <PageLoader />;
    const total = investments.reduce((sum, i) => sum + (i.amount || 0), 0);
    const active = investments.filter((i) => i.investment_stage === "ACTIVE").length;
    const completed = investments.filter((i) => i.investment_stage === "COMPLETED").length;
    return (<div>
      <PageHeader title="My Investments" subtitle="Investment records linked to your startup by TRACE."/>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Investment" value={formatCurrency(total)}/>
        <StatCard label="Active Investments" value={active}/>
        <StatCard label="Completed Investments" value={completed}/>
      </div>

      {investments.length === 0 ? (<EmptyState icon={<Wallet className="size-6"/>} title="No investment records yet"/>) : (<Table>
          <Thead>
            <Th>Investor</Th>
            <Th>Investment Date</Th>
            <Th>Stage</Th>
            <Th>Amount</Th>
            <Th>Status</Th>
          </Thead>
          <Tbody>
            {investments.map((inv) => (<Tr key={inv._id}>
                <Td>{typeof inv.investor === "string" ? inv.investor : inv.investor.full_name}</Td>
                <Td>{formatDate(inv.investment_date)}</Td>
                <Td>{inv.investment_stage}</Td>
                <Td>{formatCurrency(inv.amount)}</Td>
                <Td>
                  <StatusBadge status={inv.investment_stage}/>
                </Td>
              </Tr>))}
          </Tbody>
        </Table>)}
    </div>);
};
