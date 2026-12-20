import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, X } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardBody, CardHeader } from "@/components/Card";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { PageLoader } from "@/components/Spinner";
import { getMyProfile, updateInvestorProfile } from "@/api/profile";
import { getErrorMessage } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
const toList = (value) => value.split(",").map((v) => v.trim()).filter(Boolean);
export const InvestorProfile = () => {
    const [investor, setInvestor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({});
    useEffect(() => {
        getMyProfile().then((res) => {
            const inv = res.data;
            setInvestor(inv);
            setForm({
                ...inv,
                _sectors: inv.preferred_sectors?.join(", "),
                _stages: inv.investment_stages?.join(", "),
                _expertise: inv.areas_of_expertise?.join(", "),
                _countries: inv.geographic_interests?.join(", "),
                _contributions: inv.strategic_contributions?.join(", "),
            });
            setLoading(false);
        });
    }, []);
    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));
    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                full_name: form.full_name,
                organization: form.organization,
                designation: form.designation,
                phone: form.phone,
                linkedin_url: form.linkedin_url,
                location: form.location,
                bio: form.bio,
                investment_experience: form.investment_experience,
                investment_range_min: form.investment_range_min,
                investment_range_max: form.investment_range_max,
                investment_capacity: form.investment_capacity,
                minimum_deal_amount: form.minimum_deal_amount,
                preferred_sectors: toList(form._sectors || ""),
                investment_stages: toList(form._stages || ""),
                areas_of_expertise: toList(form._expertise || ""),
                geographic_interests: toList(form._countries || ""),
                strategic_contributions: toList(form._contributions || ""),
            };
            const res = await updateInvestorProfile(payload);
            setInvestor(res.data);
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
    if (!investor)
        return null;
    if (editing) {
        return (<div>
        <PageHeader title="Edit Profile" action={<Button variant="secondary" onClick={() => setEditing(false)}>
              <X className="size-4"/> Cancel
            </Button>}/>
        <form onSubmit={handleSave} className="space-y-6">
          <Card>
            <CardHeader title="Personal / Professional Information"/>
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <Input label="Full Name" required value={form.full_name || ""} onChange={(e) => update("full_name", e.target.value)}/>
              <Input label="Organization" value={form.organization || ""} onChange={(e) => update("organization", e.target.value)}/>
              <Input label="Designation" value={form.designation || ""} onChange={(e) => update("designation", e.target.value)}/>
              <Input label="Phone" value={form.phone || ""} onChange={(e) => update("phone", e.target.value)}/>
              <Input label="LinkedIn" type="url" required value={form.linkedin_url || ""} onChange={(e) => update("linkedin_url", e.target.value)}/>
              <Input label="Location" value={form.location || ""} onChange={(e) => update("location", e.target.value)}/>
              <Textarea label="Short Bio" className="sm:col-span-2" value={form.bio || ""} onChange={(e) => update("bio", e.target.value)}/>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Investor Profile"/>
            <CardBody className="grid gap-4 sm:grid-cols-2">
              <Input label="Areas of Interest / Preferred Sectors" hint="Comma-separated" value={form._sectors || ""} onChange={(e) => update("_sectors", e.target.value)}/>
              <Input label="Preferred Investment Stage" hint="Comma-separated" value={form._stages || ""} onChange={(e) => update("_stages", e.target.value)}/>
              <Input label="Investment Range Min (LKR)" type="number" min="0" value={form.investment_range_min ?? ""} onChange={(e) => update("investment_range_min", Number(e.target.value))}/>
              <Input label="Investment Range Max (LKR)" type="number" min="0" value={form.investment_range_max ?? ""} onChange={(e) => update("investment_range_max", Number(e.target.value))}/>
              <Input label="Available Investment Capacity (LKR)" type="number" min="3000000" required value={form.investment_capacity ?? ""} onChange={(e) => update("investment_capacity", Number(e.target.value))}/>
              <Input label="Minimum Deal Amount (LKR)" type="number" min="0" value={form.minimum_deal_amount ?? ""} onChange={(e) => update("minimum_deal_amount", Number(e.target.value))}/>
              <Input label="Areas of Expertise" hint="Comma-separated" className="sm:col-span-2" value={form._expertise || ""} onChange={(e) => update("_expertise", e.target.value)}/>
              <Input label="Preferred Countries / Geographies" hint="Comma-separated" value={form._countries || ""} onChange={(e) => update("_countries", e.target.value)}/>
              <Input label="Strategic Support You Can Offer" hint="Comma-separated" value={form._contributions || ""} onChange={(e) => update("_contributions", e.target.value)}/>
              <Textarea label="Previous Investment Experience" className="sm:col-span-2" value={form.investment_experience || ""} onChange={(e) => update("investment_experience", e.target.value)}/>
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
          <CardHeader title="Personal / Professional Information"/>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name" value={investor.full_name}/>
            <Field label="Organization" value={investor.organization}/>
            <Field label="Designation" value={investor.designation}/>
            <Field label="Location" value={investor.location}/>
            <div className="sm:col-span-2">
              <Field label="Bio" value={investor.bio}/>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Investor Profile"/>
          <CardBody className="space-y-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Preferred Sectors</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {investor.preferred_sectors?.length ? (investor.preferred_sectors.map((s) => <Badge key={s} tone="primary">{s}</Badge>)) : (<span className="text-sm text-slate-400">—</span>)}
              </div>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Preferred Investment Stage</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {investor.investment_stages?.length ? (investor.investment_stages.map((s) => <Badge key={s}>{s}</Badge>)) : (<span className="text-sm text-slate-400">—</span>)}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Investment Range" value={investor.investment_range_min || investor.investment_range_max
            ? `${formatCurrency(investor.investment_range_min)} – ${formatCurrency(investor.investment_range_max)}`
            : undefined}/>
              <Field label="Investment Capacity" value={investor.investment_capacity ? formatCurrency(investor.investment_capacity) : undefined}/>
              <Field label="Minimum Deal Amount" value={investor.minimum_deal_amount ? formatCurrency(investor.minimum_deal_amount) : undefined}/>
              <Field label="Areas of Expertise" value={investor.areas_of_expertise?.join(", ")}/>
              <Field label="Preferred Geographies" value={investor.geographic_interests?.join(", ")}/>
              <Field label="Strategic Contributions" value={investor.strategic_contributions?.join(", ")}/>
            </div>
            <Field label="Previous Investment Experience" value={investor.investment_experience}/>
          </CardBody>
        </Card>
      </div>
    </div>);
};
const Field = ({ label, value }) => (<div>
    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
    <p className="mt-1 text-sm text-slate-800">{value || "—"}</p>
  </div>);
