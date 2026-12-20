import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, Pencil, Upload, X } from "lucide-react";
import { Card } from "@/components/Card";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { Select } from "@/components/Select";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Alert";
import { Checkbox } from "@/components/Checkbox";
import { registerStartup } from "@/api/auth";
import { getErrorMessage } from "@/lib/api";
import { countryOptions, industryDomains, startupStageOptions } from "@/data/registrationOptions";

const initialForm = {
  email: "",
  password: "",
  confirmPassword: "",
  founder_name: "",
  founder_designation: "",
  phone: "",
  co_founders: "",
  startup_name: "",
  registered_business_name: "",
  company_registration_number: "",
  website: "",
  industry: "",
  industry_other: "",
  country: "",
  city: "",
  product_service_name: "",
  description: "",
  problem: "",
  product_service: "",
  readiness_category: "",
  startup_stage: "",
  investment_seeking: "yes",
  investment_amount: "",
  equity_percentage: "",
  equity_negotiable: false,
  investment_use: "",
  estimated_unit_cost: "",
  expected_selling_price: "",
  revenue_ytd: "",
  previous_investment: "",
};

const cleanPhone = (value) => value.replace(/[()\s.-]/g, "");
const phonePattern = /^\+[1-9]\d{7,14}$/;
const formatMoney = (value) => value
  ? `LKR ${Number(value).toLocaleString("en-LK")}`
  : "Not provided";

const ReviewGroup = ({ title, rows, onEdit }) => (
  <section className="rounded-xl border border-slate-200 p-4">
    <div className="mb-3 flex items-center justify-between gap-3">
      <h3 className="font-semibold text-slate-900">{title}</h3>
      <button type="button" onClick={onEdit} className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 hover:text-primary-900">
        <Pencil className="size-3.5"/> Edit
      </button>
    </div>
    <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs font-medium text-slate-400">{label}</dt>
          <dd className="mt-0.5 whitespace-pre-wrap break-words text-sm text-slate-700">{value || "Not provided"}</dd>
        </div>
      ))}
    </dl>
  </section>
);

export const StartupSignup = () => {
  const [form, setForm] = useState(initialForm);
  const [logo, setLogo] = useState(null);
  const [confirmations, setConfirmations] = useState({
    accuracy: false,
    terms_privacy: false,
    application_review_acknowledged: false,
    nda_acknowledged: false,
    investor_visibility_consent: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const logoPreview = useMemo(() => logo ? URL.createObjectURL(logo) : "", [logo]);
  useEffect(() => () => {
    if (logoPreview) URL.revokeObjectURL(logoPreview);
  }, [logoPreview]);

  const editSection = (sectionId) => {
    setReviewing(false);
    window.setTimeout(() => document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  const validateForm = () => {
    if (form.password.length < 8) return "Password must contain at least 8 characters.";
    if (form.password !== form.confirmPassword) return "Passwords do not match.";
    if (!phonePattern.test(cleanPhone(form.phone))) return "Enter a valid phone number including its country code.";
    if (!industryDomains.includes(form.industry)) return "Select a startup domain from the listed categories.";
    if (form.industry === "Other" && !form.industry_other.trim()) return "Specify the other startup domain.";
    if (form.investment_seeking === "yes") {
      if (!form.investment_amount || Number(form.investment_amount) <= 0) return "Enter a positive investment amount.";
      if (!form.investment_use.trim()) return "Describe the intended use of investment.";
    }
    if (form.equity_percentage !== "" &&
      (!Number.isFinite(Number(form.equity_percentage)) || Number(form.equity_percentage) < 0 || Number(form.equity_percentage) > 100)) {
      return "Equity offered must be between 0 and 100 percent.";
    }
    for (const field of ["estimated_unit_cost", "expected_selling_price", "revenue_ytd", "previous_investment"]) {
      if (form[field] !== "" && (!Number.isFinite(Number(form[field])) || Number(form[field]) < 0)) {
        return "Enter valid non-negative monetary values.";
      }
    }
    if (form.readiness_category === "PRODUCT_LAUNCH_READY") {
      for (const field of ["estimated_unit_cost", "expected_selling_price"]) {
        if (form[field] !== "" && Number(form[field]) <= 0) return "Estimated unit cost and selling price must be positive when provided.";
      }
    }
    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    if (!reviewing) {
      setReviewing(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setLoading(true);
    try {
      const payload = new FormData();
      const values = {
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        founder_name: form.founder_name.trim(),
        founder_designation: form.founder_designation,
        phone: cleanPhone(form.phone),
        co_founders: form.co_founders,
        startup_name: form.startup_name.trim(),
        registered_business_name: form.registered_business_name,
        company_registration_number: form.company_registration_number,
        website: form.website,
        industry: form.industry,
        industry_other: form.industry === "Other" ? form.industry_other : "",
        country: form.country,
        city: form.city,
        product_service_name: form.product_service_name.trim(),
        description: form.description.trim(),
        problem: form.problem.trim(),
        product_service: form.product_service.trim(),
        readiness_category: form.readiness_category,
        startup_stage: form.startup_stage,
        investment_seeking: String(form.investment_seeking === "yes"),
        investor_visibility_consent: String(confirmations.investor_visibility_consent),
        accuracy_confirmed: String(confirmations.accuracy),
        terms_privacy_confirmed: String(confirmations.terms_privacy),
        application_review_acknowledged: String(confirmations.application_review_acknowledged),
        nda_acknowledged: String(confirmations.nda_acknowledged),
      };
      if (form.investment_seeking === "yes") {
        values.investment_amount = form.investment_amount;
        values.equity_percentage = form.equity_percentage;
        values.equity_negotiable = String(form.equity_negotiable);
        values.investment_use = form.investment_use.trim();
      }
      if (form.readiness_category === "PRODUCT_LAUNCH_READY") {
        values.estimated_unit_cost = form.estimated_unit_cost;
        values.expected_selling_price = form.expected_selling_price;
      } else {
        values.revenue_ytd = form.revenue_ytd;
        values.previous_investment = form.previous_investment;
      }
      Object.entries(values).forEach(([key, value]) => payload.append(key, value));
      if (logo) payload.append("startup_logo", logo);
      await registerStartup(payload);
      setSubmitted(true);
    } catch (submitError) {
      setError(getErrorMessage(submitError, "Registration failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <Card className="w-full max-w-2xl p-8 text-center sm:p-10">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-warning-50 text-warning-700">
          <Clock className="size-7"/>
        </div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Application Submitted</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Thank you for applying to TRACE Angel X. Your startup application has been submitted successfully and is pending review. TRACE will notify you once it has been reviewed.
        </p>
        <Link to="/login" className="mt-6 block"><Button fullWidth>Go to Login</Button></Link>
      </Card>
    );
  }

  const reviewGroups = [
    {
      title: "Account & Founder Information",
      section: "account-founder-information",
      rows: [
        ["Account Email", form.email],
        ["Lead Founder", form.founder_name],
        ["Profession / Designation", form.founder_designation],
        ["Contact Number", form.phone],
        ["Co-founders", form.co_founders],
      ],
    },
    {
      title: "Startup & Product Information",
      section: "startup-product-information",
      rows: [
        ["Startup / Brand Name", form.startup_name],
        ["Registered Business Name", form.registered_business_name],
        ["Company Registration Number", form.company_registration_number],
        ["Product / Service Name", form.product_service_name],
        ["Startup Domain", form.industry === "Other" ? `Other: ${form.industry_other}` : form.industry],
        ["Startup Logo", logo?.name || "Not uploaded"],
        ["Website", form.website],
        ["Location", [form.city, form.country].filter(Boolean).join(", ")],
        ["Elevator Pitch", form.description],
        ["Problem", form.problem],
        ["Product / Service Description", form.product_service],
      ],
    },
    {
      title: "Business Readiness & Investment Requirements",
      section: "business-readiness",
      rows: [
        ["Readiness", form.readiness_category === "PRODUCT_LAUNCH_READY" ? "Product/service ready to launch" : "Operating and seeking growth"],
        ["Startup Stage", startupStageOptions.find((option) => option.value === form.startup_stage)?.label],
        ["Seeking Investment", form.investment_seeking === "yes" ? "Yes" : "No"],
        ["Investment Sought", form.investment_seeking === "yes" ? formatMoney(form.investment_amount) : "No"],
        ["Equity Offered", form.equity_percentage ? `${form.equity_percentage}%${form.equity_negotiable ? " (negotiable)" : ""}` : "Not provided"],
        ["Use of Funds", form.investment_use],
        ["Estimated Unit Cost", formatMoney(form.estimated_unit_cost)],
        ["Expected Selling Price", formatMoney(form.expected_selling_price)],
        ["Gross Sales Revenue YTD", formatMoney(form.revenue_ytd)],
        ["Previous Investment Received", formatMoney(form.previous_investment)],
      ],
    },
  ];

  return (
    <Card className="w-full max-w-4xl p-5 sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Join as a Startup</h1>
      <p className="mt-1 text-sm text-slate-500">Tell TRACE about your startup and the product or service you are seeking investment for.</p>
      {error && <Alert tone="danger" className="mt-5">{error}</Alert>}

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        {!reviewing ? (
          <>
            <section id="account-founder-information" className="scroll-mt-6 space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">1. Account & Founder Information</h2>
                <p className="text-sm text-slate-500">Create your account and provide the primary contact details for your startup.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Email Address" type="email" required autoComplete="email" value={form.email} onChange={(event) => update("email", event.target.value)}/>
                <Input label="Password" type="password" required minLength={8} autoComplete="new-password" hint="At least 8 characters" value={form.password} onChange={(event) => update("password", event.target.value)}/>
                <Input label="Confirm Password" type="password" required minLength={8} autoComplete="new-password" value={form.confirmPassword} onChange={(event) => update("confirmPassword", event.target.value)}/>
                <Input label="Full Name of Lead Founder / Entrepreneur" required autoComplete="name" value={form.founder_name} onChange={(event) => update("founder_name", event.target.value)}/>
                <Input label="Current Profession / Designation" value={form.founder_designation} onChange={(event) => update("founder_designation", event.target.value)}/>
                <Input label="Contact Number" type="tel" required autoComplete="tel" placeholder="+94 77 123 4567" value={form.phone} onChange={(event) => update("phone", event.target.value)}/>
                <Input label="Co-founder Names" hint="Enter names separated by commas" value={form.co_founders} onChange={(event) => update("co_founders", event.target.value)}/>
              </div>
            </section>

            <section id="startup-product-information" className="scroll-mt-6 space-y-4 border-t border-slate-100 pt-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">2. Startup & Product Information</h2>
                <p className="text-sm text-slate-500">Tell us about your company and the specific product or service for which you are seeking investment.</p>
              </div>
              <Input label="Startup / Brand Name" required hint="The name by which your startup is commonly known. It may differ from its legal business name." value={form.startup_name} onChange={(event) => update("startup_name", event.target.value)}/>
              <Input label="Registered Business / Company Name" hint="If not registered yet, leave this blank." value={form.registered_business_name} onChange={(event) => update("registered_business_name", event.target.value)}/>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Company Registration Number" value={form.company_registration_number} onChange={(event) => update("company_registration_number", event.target.value)}/>
                <Input label="Startup Website / Official Online Presence" type="url" placeholder="https://" value={form.website} onChange={(event) => update("website", event.target.value)}/>
              </div>
              <div>
                <Input label="Startup Domain" list="startup-domain-options" required hint="Choose one of the standardized domains. Type to search." value={form.industry} onChange={(event) => update("industry", event.target.value)}/>
                <datalist id="startup-domain-options">{industryDomains.map((domain) => <option key={domain} value={domain}/>)}</datalist>
              </div>
              {form.industry === "Other" && <Input label="Specify Other Startup Domain" required value={form.industry_other} onChange={(event) => update("industry_other", event.target.value)}/>}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Input label="Country" list="startup-country-options" required autoComplete="country-name" value={form.country} onChange={(event) => update("country", event.target.value)}/>
                  <datalist id="startup-country-options">{countryOptions.map((country) => <option key={country} value={country}/>)}</datalist>
                </div>
                <Input label="City" value={form.city} onChange={(event) => update("city", event.target.value)}/>
              </div>
              <Input label="Product / Service Name" required hint="Name the specific product, service, platform, or solution for which you are seeking investment." value={form.product_service_name} onChange={(event) => update("product_service_name", event.target.value)}/>
              <Textarea label="One-Line Elevator Pitch" required hint="Briefly explain what your product does, who it helps, and the value it provides." value={form.description} onChange={(event) => update("description", event.target.value)}/>
              <Textarea label="What problem does your product or service solve?" required value={form.problem} onChange={(event) => update("problem", event.target.value)}/>
              <Textarea label="Briefly describe your product or service and how it works" required value={form.product_service} onChange={(event) => update("product_service", event.target.value)}/>
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {logoPreview ? (
                    <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-2">
                      <img src={logoPreview} alt="Startup logo preview" className="max-h-full max-w-full object-contain"/>
                    </div>
                  ) : (
                    <div className="flex size-24 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 text-slate-400">
                      <Upload className="size-6"/>
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <Input label="Startup Logo" type="file" accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" hint="Optional. PNG, JPG, JPEG, or WEBP; up to 15 MB. This logo appears on your Angel X profile." onChange={(event) => {
                      const selected = event.target.files?.[0] || null;
                      if (selected && !/\.(png|jpe?g|webp)$/i.test(selected.name)) {
                        setError("Startup logo must be a PNG, JPG, JPEG, or WEBP image.");
                        event.target.value = "";
                        return;
                      }
                      if (selected && selected.size > 15 * 1024 * 1024) {
                        setError("Startup logo must be 15 MB or smaller.");
                        event.target.value = "";
                        return;
                      }
                      setError("");
                      setLogo(selected);
                    }}/>
                    {logo && (
                      <button type="button" onClick={() => setLogo(null)} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-danger-600 hover:text-danger-800">
                        <X className="size-3.5"/> Remove logo
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <section id="business-readiness" className="scroll-mt-6 space-y-4 border-t border-slate-100 pt-6">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">3. Business Readiness & Investment Requirements</h2>
                <p className="text-sm text-slate-500">Tell us about your current progress, investment requirements, and plans for using funds.</p>
              </div>
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-slate-700">Which statement best describes your current entrepreneurship journey? <span className="text-danger-600">*</span></legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    ["PRODUCT_LAUNCH_READY", "My product/service is ready, and I need investment to launch.", "For a completed or nearly completed product/service that needs funding to enter the market."],
                    ["OPERATING_GROWTH_READY", "My business is up and running, and I need investment to grow.", "For an operating business that needs funding to expand."],
                  ].map(([value, title, description]) => (
                    <label key={value} className={`cursor-pointer rounded-xl border p-4 transition-colors ${form.readiness_category === value ? "border-primary-500 bg-primary-50" : "border-slate-200 hover:border-slate-300"}`}>
                      <span className="flex items-start gap-3">
                        <input type="radio" name="readiness_category" required value={value} checked={form.readiness_category === value} onChange={(event) => update("readiness_category", event.target.value)} className="mt-1 accent-primary-700"/>
                        <span>
                          <span className="block text-sm font-semibold text-slate-800">{title}</span>
                          <span className="mt-1 block text-xs leading-5 text-slate-500">{description}</span>
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <Select label="What is your current startup stage?" required value={form.startup_stage} onChange={(event) => update("startup_stage", event.target.value)} placeholder="Select your current stage" options={startupStageOptions}/>
              <Select label="Are you currently seeking investment through TRACE Angel X?" required value={form.investment_seeking} onChange={(event) => update("investment_seeking", event.target.value)} options={[
                { label: "Yes", value: "yes" },
                { label: "No", value: "no" },
              ]}/>
              {form.investment_seeking === "yes" && (
                <>
                  <Input label="How much investment are you seeking? (LKR)" type="number" min="0.01" step="any" required value={form.investment_amount} onChange={(event) => update("investment_amount", event.target.value)}/>
                  <div>
                    <Input label="What percentage of equity are you willing to offer? (%)" type="number" min="0" max="100" step="0.01" hint="Optional. Indicate if negotiable." value={form.equity_percentage} onChange={(event) => update("equity_percentage", event.target.value)}/>
                    <div className="mt-2"><Checkbox label="Equity percentage is negotiable" checked={form.equity_negotiable} onChange={(event) => update("equity_negotiable", event.target.checked)}/></div>
                  </div>
                  <Textarea label="How do you intend to use the investment?" required hint="Briefly explain how the investment will help you launch, develop, or grow your business." value={form.investment_use} onChange={(event) => update("investment_use", event.target.value)}/>
                </>
              )}
              {form.readiness_category === "PRODUCT_LAUNCH_READY" && (
                <div className="space-y-4 rounded-xl bg-slate-50 p-4">
                  <p className="text-sm font-medium text-slate-700">Estimated Unit Cost and Expected Selling Price (optional)</p>
                  <p className="text-xs text-slate-500">If applicable, provide the estimated cost to produce one unit and its expected selling price. This is optional for service businesses.</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Estimated Unit Cost (LKR)" type="number" min="0.01" step="any" value={form.estimated_unit_cost} onChange={(event) => update("estimated_unit_cost", event.target.value)}/>
                    <Input label="Expected Selling Price (LKR)" type="number" min="0.01" step="any" value={form.expected_selling_price} onChange={(event) => update("expected_selling_price", event.target.value)}/>
                  </div>
                </div>
              )}
              {form.readiness_category === "OPERATING_GROWTH_READY" && (
                <div className="space-y-4 rounded-xl bg-slate-50 p-4">
                  <p className="text-sm font-medium text-slate-700">Current Business Performance (optional)</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Gross Sales Revenue - Year to Date (LKR)" type="number" min="0" step="any" value={form.revenue_ytd} onChange={(event) => update("revenue_ytd", event.target.value)}/>
                    <Input label="Previous Investment Received (LKR)" type="number" min="0" step="any" hint="Include angel, venture capital, or other funding, if applicable." value={form.previous_investment} onChange={(event) => update("previous_investment", event.target.value)}/>
                  </div>
                </div>
              )}
            </section>

            <section className="space-y-3 border-t border-slate-100 pt-6">
              <h2 className="text-lg font-semibold text-slate-900">Review & Confirm</h2>
              <Checkbox required label="I confirm that the information provided is accurate." checked={confirmations.accuracy} onChange={(event) => setConfirmations((current) => ({ ...current, accuracy: event.target.checked }))}/>
              <Checkbox required label="I agree to TRACE's Terms & Conditions and Privacy Policy." checked={confirmations.terms_privacy} onChange={(event) => setConfirmations((current) => ({ ...current, terms_privacy: event.target.checked }))}/>
              <Checkbox required label="I understand that my startup application will be reviewed by TRACE before approval and investor visibility." checked={confirmations.application_review_acknowledged} onChange={(event) => setConfirmations((current) => ({ ...current, application_review_acknowledged: event.target.checked }))}/>
              <div>
                <Checkbox required label="I agree to sign and comply with the TRACE Angel X Non-Disclosure Agreement (NDA)." checked={confirmations.nda_acknowledged} onChange={(event) => setConfirmations((current) => ({ ...current, nda_acknowledged: event.target.checked }))}/>
                <p className="ml-7 mt-1 text-xs text-slate-500">This acknowledgement is not a signed NDA. TRACE will arrange the required NDA signing separately.</p>
              </div>
              <div className="rounded-lg border border-primary-100 bg-primary-50 p-3">
                <Checkbox label="I consent to my startup profile and submitted business information being visible to verified investors on TRACE Angel X after TRACE approval." checked={confirmations.investor_visibility_consent} onChange={(event) => setConfirmations((current) => ({ ...current, investor_visibility_consent: event.target.checked }))}/>
                <p className="ml-7 mt-1 text-xs text-slate-500">This consent is optional and does not make your profile visible by itself. TRACE must approve and enable investor-directory visibility.</p>
              </div>
            </section>

            <div className="flex justify-end border-t border-slate-100 pt-5">
              <Button type="submit"><CheckCircle2 className="size-4"/> Review Application</Button>
            </div>
          </>
        ) : (
          <>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Review Your Application</h2>
              <p className="mt-1 text-sm text-slate-500">Check your details. Use Edit to return to a section before submitting.</p>
            </div>
            {logoPreview && (
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
                <img src={logoPreview} alt="Startup logo preview" className="size-16 rounded-lg object-contain"/>
                <span className="text-sm text-slate-600">Startup logo: {logo?.name}</span>
              </div>
            )}
            {reviewGroups.map((group) => (
              <ReviewGroup key={group.title} title={group.title} rows={group.rows} onEdit={() => editSection(group.section)}/>
            ))}
            <section className="space-y-3 rounded-xl border border-slate-200 p-4">
              <h3 className="font-semibold text-slate-900">Required Confirmations</h3>
              <Checkbox required label="I confirm that the information provided is accurate." checked={confirmations.accuracy} onChange={(event) => setConfirmations((current) => ({ ...current, accuracy: event.target.checked }))}/>
              <Checkbox required label="I agree to TRACE's Terms & Conditions and Privacy Policy." checked={confirmations.terms_privacy} onChange={(event) => setConfirmations((current) => ({ ...current, terms_privacy: event.target.checked }))}/>
              <Checkbox required label="I understand that my startup application will be reviewed by TRACE before approval and investor visibility." checked={confirmations.application_review_acknowledged} onChange={(event) => setConfirmations((current) => ({ ...current, application_review_acknowledged: event.target.checked }))}/>
              <div>
                <Checkbox required label="I agree to sign and comply with the TRACE Angel X Non-Disclosure Agreement (NDA)." checked={confirmations.nda_acknowledged} onChange={(event) => setConfirmations((current) => ({ ...current, nda_acknowledged: event.target.checked }))}/>
                <p className="ml-7 mt-1 text-xs text-slate-500">This acknowledgement is not a signed NDA. TRACE will arrange the required NDA signing separately.</p>
              </div>
              <Checkbox label="I consent to my startup profile and submitted business information being visible to verified investors after TRACE approval." checked={confirmations.investor_visibility_consent} onChange={(event) => setConfirmations((current) => ({ ...current, investor_visibility_consent: event.target.checked }))}/>
            </section>
            <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row">
              <Button type="button" variant="secondary" onClick={() => setReviewing(false)}>Back to Application</Button>
              <Button type="submit" loading={loading} disabled={loading}><CheckCircle2 className="size-4"/> Submit Startup Application</Button>
            </div>
          </>
        )}
      </form>
    </Card>
  );
};
