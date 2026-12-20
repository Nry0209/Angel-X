import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Building2, Eye, Pencil, ShieldOff, ShieldCheck as ShieldCheckIcon } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { SearchInput } from "@/components/SearchInput";
import { Select } from "@/components/Select";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/Table";
import { StatusBadge, StageBadge } from "@/components/Badge";
import { EmptyState } from "@/components/EmptyState";
import { PageLoader } from "@/components/Spinner";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/Button";
import { Checkbox } from "@/components/Checkbox";
import { StageSelector } from "@/components/StageSelector";
import { getAllStartups, updateStartupAdmin } from "@/api/startups";
import { getAdminCohorts, addStartupToCohort } from "@/api/cohorts";
import { getCohortApplications, getDashboardStats, setUserStatus } from "@/api/admin";
import { getErrorMessage } from "@/lib/api";

const importedApplicationFields = [
    ["Submission Email", "submission_email"],
    ["Entrepreneurship Journey", "journey_status"],
    ["Lead Entrepreneur", "lead_name"],
    ["Role in Company", "job_title"],
    ["Contact Email", "contact_email"],
    ["Contact Number", "phone"],
    ["Registered Business Name", "business_name"],
    ["Website / Social Link", "website_or_social"],
    ["Elevator Pitch", "elevator_pitch"],
    ["Demo Video", "demo_video_url"],
    ["Investment Sought (LKR)", "investment_sought_lkr"],
    ["Equity Offered (%)", "equity_offered_percent"],
    ["Gross Sales Revenue (YTD) - Field 1", "gross_sales_revenue_ytd_a"],
    ["Gross Sales Revenue (YTD) - Field 2", "gross_sales_revenue_ytd_b"],
    ["Use of Funds & Strategic Vision", "use_of_funds_and_vision"],
];

const selectionStageLabels = {
    ROUND_1: "Round 1",
    ROUND_2: "Round 2",
    MINI_PITCH: "Mini Pitch",
    ANGEL_X_FINALIST: "Angel X Finalist (Final Investor Pitch)",
};

const getSelectionCompanyKey = (application) => {
    const normalizedName = String(application.business_name || "")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
    return normalizedName || `application:${application._id}`;
};

export const AdminStartups = () => {
    const [startups, setStartups] = useState([]);
    const [intakeApplications, setIntakeApplications] = useState([]);
    const [cohorts, setCohorts] = useState([]);
    const [selectionCounts, setSelectionCounts] = useState({});
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [industry, setIndustry] = useState("");
    const [stage, setStage] = useState("");
    const [selectionStage, setSelectionStage] = useState("");
    const [cohortYear, setCohortYear] = useState("");
    const [intakeDetail, setIntakeDetail] = useState(null);
    const [editTarget, setEditTarget] = useState(null);
    const [form, setForm] = useState({});
    const [saving, setSaving] = useState(false);
    const [assignCohortId, setAssignCohortId] = useState("");
    const load = () => {
        setLoading(true);
        Promise.all([getAllStartups(), getAdminCohorts(), getCohortApplications(), getDashboardStats()])
            .then(([startupsRes, cohortsRes, intakeRes, dashboardRes]) => {
            setStartups(startupsRes.data);
            setCohorts(cohortsRes.data);
            setIntakeApplications(intakeRes.data);
            setSelectionCounts(dashboardRes.data);
        })
            .finally(() => setLoading(false));
    };
    useEffect(() => {
        load();
    }, []);
    const industries = useMemo(() => Array.from(new Set(startups.map((s) => s.industry).filter(Boolean))), [startups]);
    const cohortYears = useMemo(() => Array.from(new Set(
        [
            ...cohorts.map((cohort) => Number(cohort.year)),
            ...intakeApplications.map((application) => Number(application.cohort_year)),
        ].filter(Number.isInteger)
    )).sort((left, right) => right - left), [cohorts, intakeApplications]);
    const selectionStageCounts = useMemo(() => {
        const stagesByCompany = new Map();
        intakeApplications
            .filter((application) => !cohortYear || String(application.cohort_year) === cohortYear)
            .forEach((application) => {
                const stages = Array.isArray(application.selection_stages) ? application.selection_stages : [];
                const companyKey = getSelectionCompanyKey(application);
                const companyStages = stagesByCompany.get(companyKey) || new Set();
                stages.forEach((selection) => companyStages.add(selection));
                stagesByCompany.set(companyKey, companyStages);
            });
        const counts = {
            ROUND_1: 0,
            ROUND_2: 0,
            MINI_PITCH: 0,
            ANGEL_X_FINALIST: 0,
            UNCLASSIFIED: 0,
        };
        for (const stages of stagesByCompany.values()) {
            Object.keys(counts)
                .filter((selection) => selection !== "UNCLASSIFIED" && stages.has(selection))
                .forEach((selection) => { counts[selection] += 1; });
            if (stages.size === 0) counts.UNCLASSIFIED += 1;
        }
        const include2026 = !cohortYear || cohortYear === "2026";
        counts.ROUND_1 = include2026 ? Number(selectionCounts.roundOneSelected || 0) : 0;
        counts.ROUND_2 = include2026 ? Number(selectionCounts.roundTwoSelected || 0) : 0;
        counts.MINI_PITCH = include2026 ? Number(selectionCounts.miniPitchParticipants || 0) : 0;
        counts.ANGEL_X_FINALIST = include2026 ? Number(selectionCounts.finalInvestorPitchParticipants || 0) : 0;
        return counts;
    }, [cohortYear, intakeApplications, selectionCounts]);
    const filtered = startups.filter((s) => {
        const searchTerm = search.trim().toLowerCase();
        const userEmail = typeof s.user === "string" ? "" : s.user?.email || "";
        const matchesSearch = [s.startup_name, s.founder_name, s.official_email, userEmail, s.phone]
            .some((value) => String(value || "").toLowerCase().includes(searchTerm));
        const matchesIndustry = !industry || s.industry === industry;
        const matchesStage = !stage || s.startup_stage === stage;
        const startupCohortYear = typeof s.cohort === "string" ? null : s.cohort?.year;
        const matchesCohortYear = !cohortYear || String(startupCohortYear) === cohortYear;
        return !selectionStage && matchesSearch && matchesIndustry && matchesStage && matchesCohortYear;
    });
    const filteredIntakeApplications = intakeApplications.filter((application) => {
        const searchTerm = search.trim().toLowerCase();
        const matchesSearch = [
            application.business_name,
            application.lead_name,
            application.submission_email,
            application.contact_email,
            application.phone,
        ].some((value) => String(value || "").toLowerCase().includes(searchTerm));
        const matchesCohortYear = !cohortYear || String(application.cohort_year) === cohortYear;
        const selectionStages = Array.isArray(application.selection_stages) ? application.selection_stages : [];
        const matchesSelectionStage = !selectionStage ||
            (selectionStage === "UNCLASSIFIED"
                ? selectionStages.length === 0
                : selectionStages.includes(selectionStage));
        return matchesSearch && matchesCohortYear && matchesSelectionStage;
    });
    const openEdit = (startup) => {
        setEditTarget(startup);
        setForm(startup);
        setAssignCohortId(typeof startup.cohort === "string" ? startup.cohort : startup.cohort?._id || "");
    };
    const handleSave = async () => {
        if (!editTarget)
            return;
        setSaving(true);
        try {
            await updateStartupAdmin(editTarget._id, form);
            if (assignCohortId && assignCohortId !== (typeof editTarget.cohort === "string" ? editTarget.cohort : editTarget.cohort?._id)) {
                await addStartupToCohort(assignCohortId, editTarget._id);
            }
            toast.success("Startup updated");
            setEditTarget(null);
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to update startup"));
        }
        finally {
            setSaving(false);
        }
    };
    const handleAccessToggle = async (startup) => {
        const user = startup.user;
        if (typeof user === "string")
            return;
        const newStatus = user.account_status === "SUSPENDED" ? "APPROVED" : "SUSPENDED";
        try {
            await setUserStatus(user._id, newStatus);
            toast.success(`Startup ${newStatus === "SUSPENDED" ? "suspended" : "reactivated"}`);
            load();
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to update access"));
        }
    };
    return (<div>
      <PageHeader title="Startups" subtitle="Registered startups and imported applications across cohort years."/>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Search startups, applicants, email, or phone..." className="sm:max-w-xs"/>
        <Select value={cohortYear} onChange={(e) => setCohortYear(e.target.value)} placeholder="All cohort years" options={cohortYears.map((year) => ({ label: String(year), value: String(year) }))} className="sm:max-w-xs"/>
        <Select value={selectionStage} onChange={(e) => setSelectionStage(e.target.value)} placeholder="All selection stages" options={[
            { label: `Round 1 (${selectionStageCounts.ROUND_1})`, value: "ROUND_1" },
            { label: `Round 2 (${selectionStageCounts.ROUND_2})`, value: "ROUND_2" },
            { label: `Mini Pitch (${selectionStageCounts.MINI_PITCH})`, value: "MINI_PITCH" },
            { label: `Final Investor Pitch (${selectionStageCounts.ANGEL_X_FINALIST})`, value: "ANGEL_X_FINALIST" },
            { label: `Not yet classified (${selectionStageCounts.UNCLASSIFIED})`, value: "UNCLASSIFIED" },
        ]} className="sm:max-w-xs"/>
        <Select value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="All industries" options={industries.map((i) => ({ label: i, value: i }))} className="sm:max-w-xs"/>
        <Select value={stage} onChange={(e) => setStage(e.target.value)} placeholder="All stages" options={[
            { label: "Idea", value: "IDEA" },
            { label: "POC Ready", value: "POC_READY" },
            { label: "MVP Ready", value: "MVP_READY" },
            { label: "Product Ready", value: "PRODUCT_READY" },
            { label: "Market Ready", value: "MARKET_READY" },
            { label: "Up & Running", value: "UP_AND_RUNNING" },
            { label: "Scaling", value: "SCALING" },
        ]} className="sm:max-w-xs"/>
      </div>
      <div className="-mt-3 mb-4 flex flex-wrap gap-2 text-xs text-slate-600">
        <span className="rounded-full bg-slate-100 px-3 py-1">Round 1: {selectionStageCounts.ROUND_1}</span>
        <span className="rounded-full bg-slate-100 px-3 py-1">Round 2: {selectionStageCounts.ROUND_2}</span>
        <span className="rounded-full bg-slate-100 px-3 py-1">Mini Pitch: {selectionStageCounts.MINI_PITCH}</span>
        <span className="rounded-full bg-slate-100 px-3 py-1">Final Investor Pitch: {selectionStageCounts.ANGEL_X_FINALIST}</span>
      </div>
      {(industry || stage) && <p className="-mt-3 mb-4 text-xs text-slate-500">Industry and stage filters apply to registered startup profiles; imported applications remain visible because those fields were not collected.</p>}
      {selectionStage && <p className="-mt-3 mb-4 text-xs text-slate-500">Selection-stage filters apply to imported cohort applications; registered startup profiles are hidden while a selection stage is selected.</p>}
      {!selectionStage && <p className="-mt-3 mb-4 text-xs text-slate-500">Selection counts reflect the selected cohort year. Applications may appear in multiple stages.</p>}

      {loading ? (<PageLoader />) : filtered.length === 0 && filteredIntakeApplications.length === 0 ? (<EmptyState icon={<Building2 className="size-6"/>} title="No startups or applications found"/>) : (<Table>
          <Thead>
            <Th>Startup / Applicant</Th>
            <Th>Email</Th>
            <Th>Phone</Th>
            <Th>Industry</Th>
            <Th>Stage / Journey</Th>
            <Th>Selection Stage</Th>
            <Th>Cohort Year</Th>
            <Th>Account</Th>
            <Th>Actions</Th>
          </Thead>
          <Tbody>
            {filtered.map((s) => {
                const user = typeof s.user === "string" ? null : s.user;
                return (<Tr key={s._id}>
                  <Td className="font-medium text-slate-800">{s.startup_name}</Td>
                  <Td>{s.official_email || user?.email || "—"}</Td>
                  <Td>{s.phone || "—"}</Td>
                  <Td>{s.industry || "—"}</Td>
                  <Td><StageBadge stage={s.startup_stage}/></Td>
                  <Td>—</Td>
                  <Td>{typeof s.cohort === "string" ? "—" : s.cohort?.year || "—"}</Td>
                  <Td>{user && <StatusBadge status={user.account_status}/>}</Td>
                  <Td>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(s)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50">
                        <Pencil className="size-3.5"/> Edit
                      </button>
                      {user && (<button onClick={() => handleAccessToggle(s)} className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100">
                          {user.account_status === "SUSPENDED" ? (<>
                              <ShieldCheckIcon className="size-3.5"/> Reactivate
                            </>) : (<>
                              <ShieldOff className="size-3.5"/> Suspend
                            </>)}
                        </button>)}
                    </div>
                  </Td>
                </Tr>);
            })}
            {filteredIntakeApplications.map((application) => (
                <Tr key={application._id}>
                  <Td className="font-medium text-slate-800">
                    {application.business_name || application.lead_name || "Unnamed application"}
                    {application.business_name && application.lead_name && <span className="mt-1 block text-xs font-normal text-slate-500">{application.lead_name}</span>}
                  </Td>
                  <Td>{application.contact_email || application.submission_email || "—"}</Td>
                  <Td>{application.phone || "—"}</Td>
                  <Td>—</Td>
                  <Td>{application.journey_status || "—"}</Td>
                  <Td>
                    {Array.isArray(application.selection_stages) && application.selection_stages.length > 0
                      ? application.selection_stages.map((selection) => selectionStageLabels[selection] || selection).join(", ")
                      : "Not yet classified"}
                  </Td>
                  <Td>{application.cohort_year}</Td>
                  <Td><span className="text-xs text-slate-500">No website account</span></Td>
                  <Td>
                    <button
                      type="button"
                      onClick={() => setIntakeDetail(application)}
                      className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                    >
                      <Eye className="size-3.5"/> View details
                    </button>
                  </Td>
                </Tr>
            ))}
          </Tbody>
        </Table>)}

      <Modal open={Boolean(intakeDetail)} onClose={() => setIntakeDetail(null)} title="Imported Cohort Application" size="lg">
        {intakeDetail && (
          <div className="space-y-3 text-sm">
            {importedApplicationFields.map(([label, key]) => (
              <div key={key} className="grid grid-cols-3 gap-3 border-b border-slate-50 pb-2">
                <span className="text-slate-400">{label}</span>
                <span className="col-span-2 break-words whitespace-pre-wrap text-slate-700">{intakeDetail[key] || "—"}</span>
              </div>
            ))}
            <div className="grid grid-cols-3 gap-3 border-b border-slate-50 pb-2">
              <span className="text-slate-400">Selection Stage</span>
              <span className="col-span-2 break-words text-slate-700">
                {Array.isArray(intakeDetail.selection_stages) && intakeDetail.selection_stages.length > 0
                  ? intakeDetail.selection_stages.map((selection) => selectionStageLabels[selection] || selection).join(", ")
                  : "Not yet classified"}
              </span>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={Boolean(editTarget)} onClose={() => setEditTarget(null)} title="Edit Startup" size="lg">
        {editTarget && (<div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Startup Name" value={form.startup_name || ""} onChange={(e) => setForm((f) => ({ ...f, startup_name: e.target.value }))}/>
              <Input label="Industry" value={form.industry || ""} onChange={(e) => setForm((f) => ({ ...f, industry: e.target.value }))}/>
            </div>
            <Textarea label="Description" value={form.description || ""} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}/>
            <div>
              <p className="mb-2 text-sm font-medium text-slate-700">Startup Stage</p>
              <StageSelector value={form.startup_stage} onChange={(v) => setForm((f) => ({ ...f, startup_stage: v }))}/>
            </div>
            <Select label="Assign to Cohort" value={assignCohortId} onChange={(e) => setAssignCohortId(e.target.value)} placeholder="Not assigned" options={cohorts.map((c) => ({ label: `${c.cohort_name} (${c.year})`, value: c._id }))}/>
            <Input
              label="Programme Sources"
              value={(form.programme_sources || []).join(", ")}
              onChange={(e) => setForm((f) => ({ ...f, programme_sources: e.target.value.split(",").map((source) => source.trim()).filter(Boolean) }))}
              hint="Comma-separated, e.g. ANGEL_X, TRACE_NETWORK"
            />
            <div className="rounded-lg border border-slate-200 p-4">
              <p className="text-sm font-semibold text-slate-800">Investor Directory</p>
              <p className="mt-1 text-xs text-slate-500">
                Startup consent: {form.investor_visibility_consent ? "Given" : "Not given"} · Evaluation: {(form.evaluation_status || "APPLICATION_RECEIVED").replace(/_/g, " ")}
              </p>
              <Select
                className="mt-3"
                label="Directory Visibility"
                value={form.investor_directory_visibility || "HIDDEN"}
                onChange={(e) => setForm((f) => ({ ...f, investor_directory_visibility: e.target.value }))}
                options={[
                  { label: "Hidden", value: "HIDDEN" },
                  ...(form.investor_visibility_consent ? [
                    { label: "TRACE Startup Network", value: "TRACE_NETWORK" },
                    { label: "Angel X Curated", value: "ANGEL_X_CURATED" },
                    { label: "Both directories", value: "BOTH" },
                  ] : []),
                ]}
              />
              {!form.investor_visibility_consent && <p className="mt-2 text-xs text-warning-700">The startup must provide consent from its own profile before TRACE can enable directory visibility.</p>}
              <div className="mt-3 space-y-2">
                <Checkbox label="Approve equity visibility" checked={Boolean(form.equity_visibility_approved)} onChange={(e) => setForm((f) => ({ ...f, equity_visibility_approved: e.target.checked }))}/>
                <Checkbox label="Approve investment amount visibility" checked={Boolean(form.investment_amount_visibility_approved)} onChange={(e) => setForm((f) => ({ ...f, investment_amount_visibility_approved: e.target.checked }))}/>
                <Checkbox label="Approve pitch material visibility" checked={Boolean(form.pitch_visibility_approved)} onChange={(e) => setForm((f) => ({ ...f, pitch_visibility_approved: e.target.checked }))}/>
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <Button variant="secondary" onClick={() => setEditTarget(null)}>
                Cancel
              </Button>
              <Button onClick={handleSave} loading={saving}>
                Save Changes
              </Button>
            </div>
          </div>)}
      </Modal>
    </div>);
};
