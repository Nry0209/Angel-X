import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock } from "lucide-react";
import { Card } from "@/components/Card";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { Select } from "@/components/Select";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Alert";
import { StepIndicator } from "@/components/StepIndicator";
import { FileUpload } from "@/components/FileUpload";
import { StageSelector } from "@/components/StageSelector";
import { registerStartup } from "@/api/auth";
import { getErrorMessage } from "@/lib/api";
const STEPS = ["Account", "Startup Info", "Business", "Stage", "Investment", "Documents"];
const initialState = {
    email: "",
    password: "",
    confirmPassword: "",
    startup_name: "",
    founder_name: "",
    official_email: "",
    phone: "",
    website: "",
    linkedin_url: "",
    location: "",
    industry: "",
    description: "",
    problem: "",
    solution: "",
    target_market: "",
    business_model: "",
    startup_stage: undefined,
    investment_seeking: "yes",
    investment_amount: "",
    previous_investment: "",
    funding_stage: "",
};
export const StartupSignup = () => {
    const [step, setStep] = useState(1);
    const [form, setForm] = useState(initialState);
    const [pitchDeck, setPitchDeck] = useState(null);
    const [businessPlan, setBusinessPlan] = useState(null);
    const [otherDocs, setOtherDocs] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));
    const validateStep = () => {
        setError("");
        if (step === 1) {
            if (!form.email || !form.password || !form.confirmPassword)
                return "Please complete all account fields";
            if (form.password.length < 8)
                return "Password must be at least 8 characters";
            if (form.password !== form.confirmPassword)
                return "Passwords do not match";
        }
        if (step === 2 && !form.startup_name)
            return "Startup name is required";
        if (step === 4 && !form.startup_stage)
            return "Please select your current startup stage";
        return "";
    };
    const goNext = () => {
        const err = validateStep();
        if (err) {
            setError(err);
            return;
        }
        setStep((s) => Math.min(s + 1, STEPS.length));
    };
    const goBack = () => setStep((s) => Math.max(s - 1, 1));
    const handleSubmit = async (e) => {
        e.preventDefault();
        const err = validateStep();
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
            formData.append("official_email", form.official_email);
            formData.append("phone", form.phone);
            formData.append("website", form.website);
            formData.append("linkedin_url", form.linkedin_url);
            formData.append("location", form.location);
            formData.append("industry", form.industry);
            formData.append("description", form.description);
            formData.append("problem", form.problem);
            formData.append("solution", form.solution);
            formData.append("target_market", form.target_market);
            formData.append("business_model", form.business_model);
            if (form.startup_stage)
                formData.append("startup_stage", form.startup_stage);
            formData.append("investment_seeking", form.investment_seeking === "yes" ? "true" : "false");
            if (form.investment_amount)
                formData.append("investment_amount", form.investment_amount);
            if (form.previous_investment)
                formData.append("previous_investment", form.previous_investment);
            formData.append("funding_stage", form.funding_stage);
            if (pitchDeck)
                formData.append("pitch_deck", pitchDeck);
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
    return (<Card className="w-full max-w-2xl p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Join as a Startup</h1>
      <p className="mt-1 text-sm text-slate-500">Tell TRACE about your startup to apply for Angel X.</p>

      <div className="mt-6">
        <StepIndicator steps={STEPS} current={step}/>
      </div>

      {error && (<Alert tone="danger" className="mt-5">
          {error}
        </Alert>)}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {step === 1 && (<>
            <Input label="Email" type="email" required value={form.email} onChange={(e) => update("email", e.target.value)}/>
            <Input label="Password" type="password" required hint="At least 8 characters" value={form.password} onChange={(e) => update("password", e.target.value)}/>
            <Input label="Confirm Password" type="password" required value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)}/>
          </>)}

        {step === 2 && (<>
            <Input label="Startup Name" required value={form.startup_name} onChange={(e) => update("startup_name", e.target.value)}/>
            <Input label="Founder Name" value={form.founder_name} onChange={(e) => update("founder_name", e.target.value)}/>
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
          </>)}

        {step === 3 && (<>
            <Textarea label="Short Description" value={form.description} onChange={(e) => update("description", e.target.value)}/>
            <Textarea label="Problem Being Solved" value={form.problem} onChange={(e) => update("problem", e.target.value)}/>
            <Textarea label="Solution" value={form.solution} onChange={(e) => update("solution", e.target.value)}/>
            <Textarea label="Target Market" value={form.target_market} onChange={(e) => update("target_market", e.target.value)}/>
            <Textarea label="Business Model" value={form.business_model} onChange={(e) => update("business_model", e.target.value)}/>
          </>)}

        {step === 4 && (<>
            <p className="text-sm font-medium text-slate-700">Current Startup Stage</p>
            <StageSelector value={form.startup_stage} onChange={(v) => setForm((f) => ({ ...f, startup_stage: v }))}/>
          </>)}

        {step === 5 && (<>
            <Select label="Seeking Investment?" value={form.investment_seeking} onChange={(e) => update("investment_seeking", e.target.value)} options={[
                { label: "Yes", value: "yes" },
                { label: "No", value: "no" },
            ]}/>
            {form.investment_seeking === "yes" && (<Input label="Investment Amount Seeking (USD)" type="number" value={form.investment_amount} onChange={(e) => update("investment_amount", e.target.value)}/>)}
            <Input label="Previous Investment Received (USD)" type="number" value={form.previous_investment} onChange={(e) => update("previous_investment", e.target.value)}/>
            <Input label="Current Funding Stage" value={form.funding_stage} onChange={(e) => update("funding_stage", e.target.value)} placeholder="e.g. Pre-seed, Seed, Series A"/>
          </>)}

        {step === 6 && (<>
            <FileUpload label="Pitch Deck" accept=".pdf,.ppt,.pptx" value={pitchDeck} onChange={setPitchDeck}/>
            <FileUpload label="Business Plan" accept=".pdf,.doc,.docx" value={businessPlan} onChange={setBusinessPlan}/>
            <FileUpload label="Other Supporting Documents" value={otherDocs} onChange={setOtherDocs}/>
            <p className="text-xs text-slate-400">Documents are optional at this stage and can also be added after approval.</p>
          </>)}

        <div className="flex items-center justify-between border-t border-slate-100 pt-5">
          {step > 1 ? (<Button type="button" variant="secondary" onClick={goBack}>
              Back
            </Button>) : (<span />)}

          {step < STEPS.length ? (<Button type="button" onClick={goNext}>
              Continue
            </Button>) : (<Button type="submit" loading={loading}>
              <CheckCircle2 className="size-4"/> Submit for TRACE Review
            </Button>)}
        </div>
      </form>
    </Card>);
};
