import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Check, ClipboardCheck, Eye, X } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Tabs } from "@/components/Tabs";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { Modal } from "@/components/Modal";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { formatDate } from "@/lib/format";
import { getErrorMessage } from "@/lib/api";
import { approveApplication, getPendingApplications, rejectApplication } from "@/api/admin";
import { getAllStartups } from "@/api/startups";
import { getAllInvestors } from "@/api/investors";
export const AdminApplications = () => {
    const [tab, setTab] = useState("STARTUP");
    const [users, setUsers] = useState([]);
    const [startups, setStartups] = useState([]);
    const [investors, setInvestors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewUser, setViewUser] = useState(null);
    const [confirmAction, setConfirmAction] = useState(null);
    const [processing, setProcessing] = useState(false);
    const load = () => {
        setLoading(true);
        Promise.all([getPendingApplications(), getAllStartups(), getAllInvestors()])
            .then(([usersRes, startupsRes, investorsRes]) => {
            setUsers(usersRes.data);
            setStartups(startupsRes.data);
            setInvestors(investorsRes.data);
        })
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        load();
    }, []);
    const filtered = users.filter((u) => u.role === tab);
    const detailFor = (user) => {
        if (user.role === "STARTUP") {
            return startups.find((s) => (typeof s.user === "string" ? s.user : s.user._id) === user._id);
        }
        return investors.find((i) => (typeof i.user === "string" ? i.user : i.user._id) === user._id);
    };
    const handleConfirm = async () => {
        if (!confirmAction)
            return;
        setProcessing(true);
        try {
            if (confirmAction.action === "approve") {
                await approveApplication(confirmAction.user._id);
                toast.success("Application approved");
            }
            else {
                await rejectApplication(confirmAction.user._id);
                toast.success("Application rejected");
            }
            setConfirmAction(null);
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Action failed"));
        }
        finally {
            setProcessing(false);
        }
    };
    const viewDetail = viewUser ? detailFor(viewUser) : null;
    return (<div>
      <PageHeader title="Applications" subtitle="Review and approve startup and investor registrations."/>

      <Tabs value={tab} onChange={(v) => setTab(v)} tabs={[
            { label: "Startup Applications", value: "STARTUP", count: users.filter((u) => u.role === "STARTUP").length },
            { label: "Investor Applications", value: "INVESTOR", count: users.filter((u) => u.role === "INVESTOR").length },
        ]}/>

      <div className="mt-6">
        {loading ? (<PageLoader />) : filtered.length === 0 ? (<EmptyState icon={<ClipboardCheck className="size-6"/>} title="No pending applications"/>) : (<Table>
            <Thead>
              <Th>Applicant</Th>
              <Th>Type</Th>
              <Th>Date</Th>
              <Th>Status</Th>
              <Th>Action</Th>
            </Thead>
            <Tbody>
              {filtered.map((user) => {
                const detail = detailFor(user);
                const name = detail
                    ? "startup_name" in detail
                        ? detail.startup_name
                        : detail.full_name
                    : user.email;
                return (<Tr key={user._id}>
                    <Td className="font-medium text-slate-800">{name}</Td>
                    <Td>{user.role}</Td>
                    <Td>{formatDate(user.createdAt)}</Td>
                    <Td>
                      <StatusBadge status={user.account_status}/>
                    </Td>
                    <Td>
                      <div className="flex gap-2">
                        <button onClick={() => setViewUser(user)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100">
                          <Eye className="size-3.5"/> View
                        </button>
                        <button onClick={() => setConfirmAction({ user, action: "approve" })} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-success-700 hover:bg-success-50">
                          <Check className="size-3.5"/> Approve
                        </button>
                        <button onClick={() => setConfirmAction({ user, action: "reject" })} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-danger-600 hover:bg-danger-50">
                          <X className="size-3.5"/> Reject
                        </button>
                      </div>
                    </Td>
                  </Tr>);
            })}
            </Tbody>
          </Table>)}
      </div>

      <Modal open={Boolean(viewUser)} onClose={() => setViewUser(null)} title="Application Details" size="lg">
        {viewUser && viewDetail && (<div className="space-y-3 text-sm">
            <Row label="Email" value={viewUser.email}/>
            {"startup_name" in viewDetail ? (<>
                <Row label="Startup Name" value={viewDetail.startup_name}/>
                <Row label="Founder" value={viewDetail.founder_name}/>
                <Row label="Industry" value={viewDetail.industry}/>
                <Row label="Description" value={viewDetail.description}/>
                <Row label="Problem" value={viewDetail.problem}/>
                <Row label="Solution" value={viewDetail.solution}/>
              </>) : (<>
                <Row label="Full Name" value={viewDetail.full_name}/>
                <Row label="Organization" value={viewDetail.organization}/>
                <Row label="Designation" value={viewDetail.designation}/>
                <Row label="Bio" value={viewDetail.bio}/>
                <Row label="Preferred Sectors" value={viewDetail.preferred_sectors?.join(", ")}/>
              </>)}
          </div>)}
      </Modal>

      <ConfirmDialog open={Boolean(confirmAction)} onClose={() => setConfirmAction(null)} onConfirm={handleConfirm} loading={processing} danger={confirmAction?.action === "reject"} title={confirmAction?.action === "approve" ? "Approve Application" : "Reject Application"} description={`Are you sure you want to ${confirmAction?.action} this application? The applicant will be notified by email.`} confirmLabel={confirmAction?.action === "approve" ? "Approve" : "Reject"}/>
    </div>);
};
const Row = ({ label, value }) => (<div className="grid grid-cols-3 gap-3 border-b border-slate-50 pb-2">
    <span className="text-slate-400">{label}</span>
    <span className="col-span-2 text-slate-700">{value || "—"}</span>
  </div>);
