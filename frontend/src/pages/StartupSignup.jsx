import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock } from "lucide-react";
import { Card } from "@/components/Card";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { Select } from "@/components/Select";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Alert";
import { FileUpload } from "@/components/FileUpload";
import { Checkbox } from "@/components/Checkbox";
import { StageSelector } from "@/components/StageSelector";
import { registerStartup } from "@/api/auth";
import { getErrorMessage } from "@/lib/api";
const initialState = {
    email: "",
    password: "",
    confirmPassword: "",
    startup_name: "",
    founder_name: "",
    co_founders: "",
    company_registration_number: "",
    official_email: "",
    phone: "",
    website: "",
    linkedin_url: "",
    location: "",
    industry: "",
    description: "",
    problem: "",
    solution: "",
    product_service: "",
    target_market: "",
    business_model: "",
    competitors: "",
    current_achievements: "",
    demo_url: "",
    startup_stage: undefined,
    readiness_category: "",
    investment_seeking: "yes",
    investment_amount: "",
    equity_percentage: "",
    equity_negotiable: false,
    previous_investment: "",
    funding_stage: "",
    revenue_ytd: "",
    investment_use: "",
    funding_requirements: "",
    investor_visibility_consent: false,
};
export const StartupSignup = () => {
    const [form, setForm] = useState(initialState);
    const [pitchDeck, setPitchDeck] = useState(null);
    const [businessPlan, setBusinessPlan] = useState(null);
    const [pitchVideo, setPitchVideo] = useState(null);
    const [productDemo, setProductDemo] = useState(null);
    const [otherDocs, setOtherDocs] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));
    const validateForm = () => {
        setError("");
        if (form.password.length < 8)
            return "Password must be at least 8 characters";
        if (form.password !== form.confirmPassword)
            return "Passwords do not match";
        if (!form.readiness_category || !form.startup_stage) {
            return "Select a readiness category and current startup stage.";
        }
        return "";
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        const err = validateForm();
        if (err) {
            setError(err);
            return;
        }
        setLoading(true);
        setError("");
        try {
            const formData = new FormData();
            formData.append("email", form.email);
            formData.append("password", form.password);
            formData.append("startup_name", form.startup_name);
            formData.append("founder_name", form.founder_name);
            formData.append("co_founders", form.co_founders);
            formData.append("company_registration_number", form.company_registration_number);
            formData.append("official_email", form.official_email);
            formData.append("phone", form.phone);
            formData.append("website", form.website);
            formData.append("linkedin_url", form.linkedin_url);
            formData.append("location", form.location);
            formData.append("industry", form.industry);
            formData.append("description", form.description);
            formData.append("problem", form.problem);
            formData.append("solution", form.solution);
            formData.append("product_service", form.product_service);
            formData.append("target_market", form.target_market);
            formData.append("business_model", form.business_model);
            formData.append("competitors", form.competitors);
            formData.append("current_achievements", form.current_achievements);
            formData.append("demo_url", form.demo_url);
            if (form.startup_stage)
                formData.append("startup_stage", form.startup_stage);
            if (form.readiness_category)
                formData.append("readiness_category", form.readiness_category);
            formData.append("investment_seeking", form.investment_seeking === "yes" ? "true" : "false");
            if (form.investment_amount)
                formData.append("investment_amount", form.investment_amount);
            if (form.equity_percentage)
                formData.append("equity_percentage", form.equity_percentage);
            formData.append("equity_negotiable", String(form.equity_negotiable));
            if (form.previous_investment)
                formData.append("previous_investment", form.previous_investment);
            formData.append("funding_stage", form.funding_stage);
            if (form.revenue_ytd)
                formData.append("revenue_ytd", form.revenue_ytd);
            formData.append("investment_use", form.investment_use);
            formData.append("funding_requirements", form.funding_requirements);
            formData.append("investor_visibility_consent", String(form.investor_visibility_consent));
            if (pitchDeck)
                formData.append("pitch_deck", pitchDeck);
            if (pitchVideo)
                formData.append("pitch_video", pitchVideo);
            if (productDemo)
                formData.append("product_demo", productDemo);
            if (businessPlan)
                formData.append("business_plan", businessPlan);
            if (otherDocs)
                formData.append("other_documents", otherDocs);
            await registerStartup(formData);
            setSubmitted(true);
        }
        catch (err) {
            setError(getErrorMessage(err, "Registration failed. Please try again."));
        }
        finally {
            setLoading(false);
        }
    };
    if (submitted) {
        return (<Card className="w-full max-w-lg p-10 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-warning-50 text-warning-700">
          <Clock className="size-7"/>
        </div>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Registration Submitted</h1>
        <p className="mt-2 text-sm text-slate-500">
          Your application is currently under review by the TRACE Angel X team. You'll be notified by email once a
          decision has been made.
        </p>
        <Link to="/login" className="mt-6 block">
          <Button fullWidth>Go to Login</Button>
        </Link>
      </Card>);
    }
    return (<Card className="w-full max-w-4xl p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Join as a Startup</h1>
      <p className="mt-1 text-sm text-slate-500">Tell TRACE about your startup to apply for Angel X.</p>

      {error && (<Alert tone="danger" className="mt-5">
          {error}
        </Alert>)}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Account</h2>
            <p className="text-sm text-slate-500">Create the account you will use to access TRACE.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Email" type="email" required autoComplete="email" value={form.email} onChange={(e) => update("email", e.target.value)}/>
            <Input label="Password" type="password" required autoComplete="new-password" hint="At least 8 characters" value={form.password} onChange={(e) => update("password", e.target.value)}/>
            <Input label="Confirm Password" type="password" required autoComplete="new-password" value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)}/>
          </div>
        </section>

        <section className="space-y-4 border-t border-slate-100 pt-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Startup Information</h2>
            <p className="text-sm text-slate-500">Basic company and founder details.</p>
          </div>
            <Input label="Startup Name" required value={form.startup_name} onChange={(e) => update("startup_name", e.target.value)}/>
            <Input label="Founder Name" value={form.founder_name} onChange={(e) => update("founder_name", e.target.value)}/>
            <Input label="Co-founder names" value={form.co_founders} onChange={(e) => update("co_founders", e.target.value)} hint="Separate names with commas"/>
            <Input label="Company registration number (if applicable)" value={form.company_registration_number} onChange={(e) => update("company_registration_number", e.target.value)}/>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Official Email" type="email" value={form.official_email} onChange={(e) => update("official_email", e.target.value)}/>
              <Input label="Phone" value={form.phone} onChange={(e) => update("phone", e.target.value)}/>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Website" value={form.website} onChange={(e) => update("website", e.target.value)} placeholder="https://"/>
              <Input label="LinkedIn" value={form.linkedin_url} onChange={(e) => update("linkedin_url", e.target.value)} placeholder="https://linkedin.com/in/…"/>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Location" value={form.location} onChange={(e) => update("location", e.target.value)}/>
              <Input label="Industry / Sector" value={form.industry} onChange={(e) => update("industry", e.target.value)}/>
            </div>
        </section>

        <section className="space-y-4 border-t border-slate-100 pt-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Business</h2>
            <p className="text-sm text-slate-500">Describe the problem, solution, market, and progress so far.</p>
          </div>
            <Textarea label="Short Description" value={form.description} onChange={(e) => update("description", e.target.value)}/>
            <Textarea label="Problem Being Solved" value={form.problem} onChange={(e) => update("problem", e.target.value)}/>
            <Textarea label="Solution" value={form.solution} onChange={(e) => update("solution", e.target.value)}/>
            <Textarea label="Product / Service" value={form.product_service} onChange={(e) => update("product_service", e.target.value)}/>
            <Textarea label="Target Market" value={form.target_market} onChange={(e) => update("target_market", e.target.value)}/>
            <Textarea label="Business Model" value={form.business_model} onChange={(e) => update("business_model", e.target.value)}/>
            <Textarea label="Competitors" value={form.competitors} onChange={(e) => update("competitors", e.target.value)}/>
            <Textarea label="Current Achievements" value={form.current_achievements} onChange={(e) => update("current_achievements", e.target.value)}/>
            <Input label="Product / Demo Link" type="url" value={form.demo_url} onChange={(e) => update("demo_url", e.target.value)}/>
        </section>

        <section className="space-y-4 border-t border-slate-100 pt-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Readiness and Stage</h2>
            <p className="text-sm text-slate-500">Select the category and current stage that best describe your startup.</p>
          </div>
            <Select label="Readiness Category" required placeholder="Select readiness category" value={form.readiness_category} onChange={(e) => update("readiness_category", e.target.value)} options={[
                { label: "Operating and growth-ready", value: "OPERATING_GROWTH_READY" },
                { label: "Product/service launch-ready", value: "PRODUCT_LAUNCH_READY" },
            ]}/>
            <p className="text-sm font-medium text-slate-700">Current Startup Stage</p>
            <StageSelector value={form.startup_stage} onChange={(v) => setForm((f) => ({ ...f, startup_stage: v }))}/>
        </section>

        <section className="space-y-4 border-t border-slate-100 pt-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Investment and Funding</h2>
            <p className="text-sm text-slate-500">Share current funding plans and requirements.</p>
          </div>
            <Select label="Seeking Investment?" value={form.investment_seeking} onChange={(e) => update("investment_seeking", e.target.value)} options={[
                { label: "Yes", value: "yes" },
                { label: "No", value: "no" },
            ]}/>
            {form.investment_seeking === "yes" && (<>
              <Input label="Investment Amount Seeking (LKR)" type="number" min="0" value={form.investment_amount} onChange={(e) => update("investment_amount", e.target.value)}/>
              <Input label="Equity Offered (%)" type="number" min="0" max="100" step="0.01" value={form.equity_percentage} onChange={(e) => update("equity_percentage", e.target.value)}/>
              <Checkbox label="Equity percentage is negotiable" checked={form.equity_negotiable} onChange={(e) => update("equity_negotiable", e.target.checked)}/>
            </>)}
            <Input label="Gross Sales Revenue Year-to-Date (LKR)" type="number" min="0" value={form.revenue_ytd} onChange={(e) => update("revenue_ytd", e.target.value)}/>
            <Input label="Previous Investment Received (LKR)" type="number" min="0" value={form.previous_investment} onChange={(e) => update("previous_investment", e.target.value)}/>
            <Input label="Current Funding Stage" value={form.funding_stage} onChange={(e) => update("funding_stage", e.target.value)} placeholder="e.g. Pre-seed, Seed, Series A"/>
            <Textarea label="Intended Use of Investment" value={form.investment_use} onChange={(e) => update("investment_use", e.target.value)}/>
            <Textarea label="Funding Requirements" value={form.funding_requirements} onChange={(e) => update("funding_requirements", e.target.value)}/>
        </section>

        <section className="space-y-4 border-t border-slate-100 pt-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Documents and Visibility</h2>
            <p className="text-sm text-slate-500">Documents are optional at this stage and can also be added after approval.</p>
          </div>
            <FileUpload label="Pitch Deck" accept=".pdf,.ppt,.pptx" value={pitchDeck} onChange={setPitchDeck}/>
            <FileUpload label="Pitch Video" accept="video/mp4,video/webm,video/quicktime" value={pitchVideo} onChange={setPitchVideo}/>
            <FileUpload label="Product / Demo Video" accept="video/mp4,video/webm,video/quicktime" value={productDemo} onChange={setProductDemo}/>
            <FileUpload label="Business Plan" accept=".pdf,.doc,.docx" value={businessPlan} onChange={setBusinessPlan}/>
            <FileUpload label="Other Supporting Documents" value={otherDocs} onChange={setOtherDocs}/>
            <div className="border-t border-slate-100 pt-4">
              <Checkbox
                label="I consent to TRACE sharing the profile information I have marked for investor visibility with authorised investors."
                checked={form.investor_visibility_consent}
                onChange={(e) => update("investor_visibility_consent", e.target.checked)}
              />
              <p className="mt-1 text-xs text-slate-500">Your account is hidden from investor directories until you consent, complete the profile, and TRACE enables visibility.</p>
            </div>
        </section>

        <div className="flex justify-end border-t border-slate-100 pt-5">
          <Button type="submit" loading={loading}>
              <CheckCircle2 className="size-4"/> Submit for TRACE Review
          </Button>
        </div>
      </form>
    </Card>);
};
