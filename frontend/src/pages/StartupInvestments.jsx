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
    const totals = investments.reduce((sum, investment) => {
        const currency = investment.currency || "LKR";
        const amount = investment.amount_invested || investment.amount || 0;
        if (currency === "USD") sum.USD += amount;
        else sum.LKR += amount;
        return sum;
    }, { LKR: 0, USD: 0 });
    const active = investments.filter((i) => ["COMMITTED", "PARTIALLY_INVESTED"].includes(i.investment_status) || i.investment_stage === "ACTIVE").length;
    const completed = investments.filter((i) => i.investment_status === "COMPLETED" || i.investment_stage === "COMPLETED").length;
    return (<div>
      <PageHeader title="My Investments" subtitle="Investment records linked to your startup by TRACE."/>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Invested (LKR)" value={formatCurrency(totals.LKR, "LKR")}/>
        <StatCard label="Invested (USD)" value={formatCurrency(totals.USD, "USD")}/>
        <StatCard label="Active Investments" value={active}/>
        <StatCard label="Completed Investments" value={completed}/>
      </div>

      {investments.length === 0 ? (<EmptyState icon={<Wallet className="size-6"/>} title="No investment records yet"/>) : (<Table>
          <Thead>
            <Th>Investor</Th>
            <Th>Investor Type</Th>
            <Th>Investment Date</Th>
            <Th>Stage</Th>
            <Th>Amount</Th>
            <Th>Status</Th>
          </Thead>
          <Tbody>
            {investments.map((inv) => (<Tr key={inv._id}>
                <Td>{inv.investment_type === "TRACE" ? "TRACE" : typeof inv.investor === "string" ? inv.investor : inv.investor?.full_name || "—"}</Td>
                <Td>{inv.investment_type || "ANGEL"}</Td>
                <Td>{formatDate(inv.investment_date)}</Td>
                <Td>{inv.investment_stage}</Td>
                <Td>{formatCurrency(inv.amount_invested || inv.amount, inv.currency || "LKR")}</Td>
                <Td>
                  <StatusBadge status={inv.investment_status || inv.investment_stage}/>
                </Td>
              </Tr>))}
          </Tbody>
        </Table>)}
    </div>);
};
