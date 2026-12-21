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
import { Checkbox } from "@/components/Checkbox";
import { PageLoader } from "@/components/Spinner";
import { StageSelector } from "@/components/StageSelector";
import { ProtectedImage } from "@/components/ProtectedImage";
import { getMyProfile, updateStartupProfile } from "@/api/profile";
import { getErrorMessage } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import { applyCountryCallingCode, countryOptions, industryDomains } from "@/data/registrationOptions";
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
            const res = await updateStartupProfile({
                ...form,
                co_founders: typeof form.co_founders === "string"
                    ? form.co_founders.split(",").map((name) => name.trim()).filter(Boolean)
                    : form.co_founders,
            });
            setStartup({ ...res.data, user: startup.user });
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
              <Input
                label="Startup / Business Name"
                required
                hint="Enter the name your startup or business is commonly known by. If you have not established a separate brand, enter the name you currently use for your venture."
                value={form.startup_name || ""}
                onChange={(e) => update("startup_name", e.target.value)}
              />
              <Input label="Registered Business / Company Name" value={form.registered_business_name || ""} onChange={(e) => update("registered_business_name", e.target.value)}/>
              <Input label="Founder Name" value={form.founder_name || ""} onChange={(e) => update("founder_name", e.target.value)}/>
              <Input label="Founder Profession / Designation" value={form.founder_designation || ""} onChange={(e) => update("founder_designation", e.target.value)}/>
              <Input label="Co-founder Names" value={Array.isArray(form.co_founders) ? form.co_founders.join(", ") : form.co_founders || ""} onChange={(e) => update("co_founders", e.target.value)}/>
              <Input label="Company Registration Number" value={form.company_registration_number || ""} onChange={(e) => update("company_registration_number", e.target.value)}/>
              <div>
                <Input label="Startup Domain" list="startup-profile-domains" required value={form.industry || ""} onChange={(e) => update("industry", e.target.value)}/>
                <datalist id="startup-profile-domains">{industryDomains.map((domain) => <option key={domain} value={domain}/>)}</datalist>
              </div>
              {form.industry === "Other" && <Input label="Other Startup Domain" required value={form.industry_other || ""} onChange={(e) => update("industry_other", e.target.value)}/>}
              <div>
                <Input label="Country" list="startup-profile-countries" required value={form.country || ""} onChange={(e) => {
                  update("country", e.target.value);
                  update("phone", applyCountryCallingCode(e.target.value, form.phone));
                }}/>
                <datalist id="startup-profile-countries">{countryOptions.map((country) => <option key={country} value={country}/>)}</datalist>
              </div>
              <Input label="City" value={form.city || ""} onChange={(e) => update("city", e.target.value)}/>
              <Input label="Phone" value={form.phone || ""} onChange={(e) => update("phone", e.target.value)}/>
              <Input label="Website (Optional)" type="url" placeholder="https://" hint="Leave blank if you do not have a website or official social page." value={form.website || ""} onChange={(e) => update("website", e.target.value)}/>
              <Input label="LinkedIn" value={form.linkedin_url || ""} onChange={(e) => update("linkedin_url", e.target.value)}/>
              <Input label="Official Email" value={form.official_email || ""} onChange={(e) => update("official_email", e.target.value)}/>
              <Input
                label="Product / Service Name"
                hint="Enter the specific product, service or solution for which you are seeking investment. If it has the same name as your startup, you can enter the same name."
                value={form.product_service_name || ""}
                onChange={(e) => update("product_service_name", e.target.value)}
              />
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
              <Textarea label="Product / Service Description" value={form.product_service || ""} onChange={(e) => update("product_service", e.target.value)}/>
              <Textarea label="Competitors" value={form.competitors || ""} onChange={(e) => update("competitors", e.target.value)}/>
              <Textarea label="Current Achievements" value={form.current_achievements || ""} onChange={(e) => update("current_achievements", e.target.value)}/>
              <Textarea label="Detailed Business Description" value={form.detailed_business_description || ""} onChange={(e) => update("detailed_business_description", e.target.value)}/>
              <Textarea label="Intellectual Property Status" value={form.intellectual_property_status || ""} onChange={(e) => update("intellectual_property_status", e.target.value)}/>
              <Textarea label="Current Challenges" value={form.current_challenges || ""} onChange={(e) => update("current_challenges", e.target.value)}/>
              <Textarea label="Future Business Plans" value={form.future_business_plans || ""} onChange={(e) => update("future_business_plans", e.target.value)}/>
              <Input label="Product / Demo Link" type="url" value={form.demo_url || ""} onChange={(e) => update("demo_url", e.target.value)}/>
              <Input label="Business Plan URL" type="url" value={form.business_plan_url || ""} onChange={(e) => update("business_plan_url", e.target.value)}/>
              <Input label="Estimated Unit Cost (LKR)" type="number" min="0.01" step="any" value={form.estimated_unit_cost ?? ""} onChange={(e) => update("estimated_unit_cost", e.target.value === "" ? "" : Number(e.target.value))}/>
              <Input label="Expected Selling Price (LKR)" type="number" min="0.01" step="any" value={form.expected_selling_price ?? ""} onChange={(e) => update("expected_selling_price", e.target.value === "" ? "" : Number(e.target.value))}/>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Startup Stage"/>
            <CardBody>
              <StageSelector value={form.startup_stage} onChange={(v) => update("startup_stage", v)}/>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="TRACE Network Visibility"/>
            <CardBody className="space-y-4">
              <Select label="Readiness Category" value={form.readiness_category || ""} onChange={(e) => update("readiness_category", e.target.value)} options={[
                { label: "Not selected", value: "" },
                { label: "Business ready - investment to grow", value: "BUSINESS_READY" },
                { label: "Product/service ready - investment to launch", value: "PRODUCT_SERVICE_READY" },
              ]}/>
              <Checkbox
                label="I consent to TRACE sharing my marked profile information with authorised investors."
                checked={Boolean(form.investor_visibility_consent)}
                onChange={(e) => update("investor_visibility_consent", e.target.checked)}
              />
              {["BUSINESS_READY", "OPERATING_GROWTH_READY"].includes(form.readiness_category) && (
                <>
                  <Select label="How long has the business been operating?" value={form.business_operating_duration || ""} onChange={(e) => update("business_operating_duration", e.target.value)} options={[
                    { label: "Less than 6 months", value: "Less than 6 months" },
                    { label: "6-12 months", value: "6-12 months" },
                    { label: "1-2 years", value: "1-2 years" },
                    { label: "2-5 years", value: "2-5 years" },
                    { label: "More than 5 years", value: "More than 5 years" },
                  ]}/>
                  <Textarea label="Current Business Achievements / Traction" value={form.current_achievements || ""} onChange={(e) => update("current_achievements", e.target.value)}/>
                </>
              )}
              <p className="text-xs text-slate-500">Consent does not automatically publish your profile. TRACE also needs to enable a directory category.</p>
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
              <Input label="Investment Amount Seeking (LKR)" type="number" min="0" value={form.investment_amount ?? ""} onChange={(e) => update("investment_amount", e.target.value === "" ? "" : Number(e.target.value))}/>
              <Input label="Equity Offered (%)" type="number" min="0" max="100" step="0.01" value={form.equity_percentage ?? ""} onChange={(e) => update("equity_percentage", e.target.value === "" ? "" : Number(e.target.value))}/>
              <Checkbox label="Equity percentage is negotiable" checked={Boolean(form.equity_negotiable)} onChange={(e) => update("equity_negotiable", e.target.checked)}/>
              <Input label="Gross Sales Revenue Year-to-Date (LKR)" type="number" min="0" value={form.revenue_ytd ?? ""} onChange={(e) => update("revenue_ytd", e.target.value === "" ? "" : Number(e.target.value))}/>
              <Input label="Previous Investment Received (LKR)" type="number" min="0" value={form.previous_investment ?? ""} onChange={(e) => update("previous_investment", e.target.value === "" ? "" : Number(e.target.value))}/>
              <Textarea label="Intended Use of Investment" value={form.investment_use || ""} onChange={(e) => update("investment_use", e.target.value)}/>
              <Textarea label="Funding Requirements" value={form.funding_requirements || ""} onChange={(e) => update("funding_requirements", e.target.value)}/>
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
            <Field label="Registered Business Name" value={startup.registered_business_name}/>
            <Field label="Startup Domain" value={startup.industry === "Other" && startup.industry_other ? `Other: ${startup.industry_other}` : startup.industry}/>
            <Field label="Country" value={startup.country || startup.location}/>
            <Field label="City" value={startup.city}/>
            <Field label="Founder" value={startup.founder_name}/>
            <Field label="Founder Profession / Designation" value={startup.founder_designation}/>
            <Field label="Co-founders" value={startup.co_founders?.join(", ")}/>
            <Field label="Company Registration Number" value={startup.company_registration_number}/>
            <Field label="Website" value={startup.website}/>
            <Field label="LinkedIn" value={startup.linkedin_url}/>
            <Field label="Product / Service Name" value={startup.product_service_name}/>
            <div className="sm:col-span-2">
              <Field label="Description" value={startup.description}/>
            </div>
            {startup.logo_url && (
              <div className="sm:col-span-2">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Startup Logo</p>
                <div className="mt-2 flex size-24 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-2">
                  {startup.logo_url.startsWith("/startup-logos/") ? (
                    <img src={startup.logo_url} alt={`${startup.startup_name} logo`} className="max-h-full max-w-full object-contain"/>
                  ) : (
                    <ProtectedImage src={startup.logo_url} alt={`${startup.startup_name} logo`} className="max-h-full max-w-full object-contain"/>
                  )}
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Business"/>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Field label="Problem" value={startup.problem}/>
            <Field label="Solution" value={startup.solution}/>
            <Field label="Target Market" value={startup.target_market}/>
            <Field label="Business Model" value={startup.business_model}/>
            <Field label="Product / Service Description" value={startup.product_service}/>
            <Field label="Competitors" value={startup.competitors}/>
            <Field label="Current Achievements" value={startup.current_achievements}/>
            <Field label="Detailed Business Description" value={startup.detailed_business_description}/>
            <Field label="Intellectual Property Status" value={startup.intellectual_property_status}/>
            <Field label="Current Challenges" value={startup.current_challenges}/>
            <Field label="Future Business Plans" value={startup.future_business_plans}/>
            <Field label="Product / Demo Link" value={startup.demo_url}/>
            <Field label="Business Plan" value={startup.business_plan_url}/>
            <Field label="Estimated Unit Cost" value={startup.estimated_unit_cost ? formatCurrency(startup.estimated_unit_cost) : undefined}/>
            <Field label="Expected Selling Price" value={startup.expected_selling_price ? formatCurrency(startup.expected_selling_price) : undefined}/>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Startup Stage"/>
          <CardBody>
            <StageBadge stage={startup.startup_stage}/>
            <Field label="Readiness Category" value={startup.readiness_category?.replaceAll("_", " ")}/>
            {["BUSINESS_READY", "OPERATING_GROWTH_READY"].includes(startup.readiness_category) && (
              <>
                <Field label="Operating Duration" value={startup.business_operating_duration}/>
                <Field label="Current Business Achievements / Traction" value={startup.current_achievements}/>
              </>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Application & Visibility Status"/>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Field label="Application Status" value={startup.user?.account_status?.replaceAll("_", " ")}/>
            <Field label="Investor Directory" value={(startup.investor_directory_visibility || "HIDDEN").replaceAll("_", " ")}/>
            <Field label="NDA Signing" value={startup.nda_status === "SIGNED" ? "Signed" : "Pending - separate TRACE onboarding process"}/>
            <Field label="Investor Visibility Consent" value={startup.investor_visibility_consent ? "Given" : "Not given"}/>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Investment"/>
          <CardBody className="grid gap-4 sm:grid-cols-2">
            <Field label="Seeking Investment" value={startup.investment_seeking ? "Yes" : "No"}/>
            <Field label="Funding Stage" value={startup.funding_stage}/>
            <Field label="Investment Sought" value={startup.investment_amount ? formatCurrency(startup.investment_amount) : undefined}/>
            <Field label="Previous Investment" value={startup.previous_investment ? formatCurrency(startup.previous_investment) : undefined}/>
            <Field label="Gross Sales Revenue Year-to-Date" value={startup.revenue_ytd ? formatCurrency(startup.revenue_ytd) : undefined}/>
            <Field label="Equity Offered" value={startup.equity_percentage ? `${startup.equity_percentage}%${startup.equity_negotiable ? " (negotiable)" : ""}` : undefined}/>
            <Field label="Intended Use of Investment" value={startup.investment_use}/>
            <Field label="Funding Requirements" value={startup.funding_requirements}/>
          </CardBody>
        </Card>
      </div>
    </div>);
};
const Field = ({ label, value }) => (<div>
    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
    <p className="mt-1 text-sm text-slate-800">{value || "—"}</p>
  </div>);
