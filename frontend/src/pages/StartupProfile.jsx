import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, X } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { StageBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { Select } from "@/components/Select";
import { PageLoader } from "@/components/Spinner";
import { StageSelector } from "@/components/StageSelector";
import { getMyProfile, updateStartupProfile } from "@/api/profile";
import { getErrorMessage } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
export const StartupProfile = () => {
    const [startup, setStartup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({});
    useEffect(() => {
        getMyProfile()
            .then((res) => {
            setStartup(res.data);
            setForm(res.data);
        })
            .finally(() => setLoading(false));
    }, []);
    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));
    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await updateStartupProfile(form);
            setStartup(res.data);
            setEditing(false);
            toast.success("Profile updated successfully");
        }
        catch (err) {
            toast.error(getErrorMessage(err, "Failed to update profile"));
        }
        finally {
            setSaving(false);
        }
    };
    if (loading)
        return <PageLoader />;
    if (!startup)
        return null;
    if (editing) {
        return (<div>
        <PageHeader title="Edit Profile" action={<Button variant="secondary" onClick={() => setEditing(false)}>
              <X className="size-4"/> Cancel
            </Button>}/>
        <form onSubmit={handleSave} className="space-y-6">
          <Card>
            <CardHeader title="Overview"/>
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <Input label="Startup Name" required value={form.startup_name || ""} onChange={(e) => update("startup_name", e.target.value)}/>
              <Input label="Founder Name" value={form.founder_name || ""} onChange={(e) => update("founder_name", e.target.value)}/>
              <Input label="Industry" value={form.industry || ""} onChange={(e) => update("industry", e.target.value)}/>
              <Input label="Location" value={form.location || ""} onChange={(e) => update("location", e.target.value)}/>
              <Input label="Website" value={form.website || ""} onChange={(e) => update("website", e.target.value)}/>
              <Input label="LinkedIn" value={form.linkedin_url || ""} onChange={(e) => update("linkedin_url", e.target.value)}/>
              <Input label="Official Email" value={form.official_email || ""} onChange={(e) => update("official_email", e.target.value)}/>
              <Input label="Phone" value={form.phone || ""} onChange={(e) => update("phone", e.target.value)}/>
              <Textarea label="Short Description" className="sm:col-span-2" value={form.description || ""} onChange={(e) => update("description", e.target.value)}/>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Business"/>
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <Textarea label="Problem" value={form.problem || ""} onChange={(e) => update("problem", e.target.value)}/>
              <Textarea label="Solution" value={form.solution || ""} onChange={(e) => update("solution", e.target.value)}/>
              <Textarea label="Target Market" value={form.target_market || ""} onChange={(e) => update("target_market", e.target.value)}/>
              <Textarea label="Business Model" value={form.business_model || ""} onChange={(e) => update("business_model", e.target.value)}/>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Startup Stage"/>
            <CardBody>
              <StageSelector value={form.startup_stage} onChange={(v) => update("startup_stage", v)}/>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Investment"/>
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <Select label="Seeking Investment?" value={form.investment_seeking ? "yes" : "no"} onChange={(e) => update("investment_seeking", e.target.value === "yes")} options={[
                { label: "Yes", value: "yes" },
                { label: "No", value: "no" },
            ]}/>
              <Input label="Funding Stage" value={form.funding_stage || ""} onChange={(e) => update("funding_stage", e.target.value)}/>
              <Input label="Investment Amount Seeking (USD)" type="number" value={form.investment_amount ?? ""} onChange={(e) => update("investment_amount", Number(e.target.value))}/>
              <Input label="Previous Investment Received (USD)" type="number" value={form.previous_investment ?? ""} onChange={(e) => update("previous_investment", Number(e.target.value))}/>
            </CardBody>
          </Card>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </div>);
    }
    return (<div>
      <PageHeader title="My Profile" action={<Button onClick={() => setEditing(true)}>
            <Pencil className="size-4"/> Edit Profile
          </Button>}/>

      <div className="space-y-6">
        <Card>
          <CardHeader title="Overview"/>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Field label="Startup Name" value={startup.startup_name}/>
            <Field label="Industry" value={startup.industry}/>
            <Field label="Location" value={startup.location}/>
            <Field label="Founder" value={startup.founder_name}/>
            <Field label="Website" value={startup.website}/>
            <Field label="LinkedIn" value={startup.linkedin_url}/>
            <div className="sm:col-span-2">
              <Field label="Description" value={startup.description}/>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Business"/>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Field label="Problem" value={startup.problem}/>
            <Field label="Solution" value={startup.solution}/>
            <Field label="Target Market" value={startup.target_market}/>
            <Field label="Business Model" value={startup.business_model}/>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Startup Stage"/>
          <CardBody>
            <StageBadge stage={startup.startup_stage}/>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Investment"/>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Field label="Seeking Investment" value={startup.investment_seeking ? "Yes" : "No"}/>
            <Field label="Funding Stage" value={startup.funding_stage}/>
            <Field label="Investment Sought" value={startup.investment_amount ? formatCurrency(startup.investment_amount) : undefined}/>
            <Field label="Previous Investment" value={startup.previous_investment ? formatCurrency(startup.previous_investment) : undefined}/>
          </CardBody>
        </Card>
      </div>
    </div>);
};
const Field = ({ label, value }) => (<div>
    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
    <p className="mt-1 text-sm text-slate-800">{value || "—"}</p>
  </div>);
