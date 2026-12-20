import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock } from "lucide-react";
import { Card } from "@/components/Card";
import { Input } from "@/components/Input";
import { Textarea } from "@/components/Textarea";
import { Button } from "@/components/Button";
import { Alert } from "@/components/Alert";
import { registerInvestor } from "@/api/auth";
import { getErrorMessage } from "@/lib/api";
const initialState = {
    email: "",
    password: "",
    confirmPassword: "",
    full_name: "",
    organization: "",
    designation: "",
    phone: "",
    linkedin_url: "",
    location: "",
    bio: "",
    preferred_sectors: "",
    investment_stages: "",
    investment_range_min: "",
    investment_range_max: "",
    investment_capacity: "",
    minimum_deal_amount: "",
    preferred_countries: "",
    strategic_support: "",
    areas_of_expertise: "",
    investment_experience: "",
};
const toList = (value) => value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
export const InvestorSignup = () => {
    const [form, setForm] = useState(initialState);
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
        if (!/^https?:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9_%/-]+\/?$/i.test(form.linkedin_url.trim())) {
            return "Enter a valid LinkedIn profile URL.";
        }
        if (!form.investment_capacity || Number(form.investment_capacity) < 3000000) {
            return "The minimum investment-capacity guideline is LKR 3,000,000.";
        }
        if (form.minimum_deal_amount && Number(form.minimum_deal_amount) > Number(form.investment_capacity)) {
            return "Minimum deal amount cannot exceed available investment capacity.";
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
            await registerInvestor({
                email: form.email,
                password: form.password,
                full_name: form.full_name,
                organization: form.organization,
                designation: form.designation,
                phone: form.phone,
                linkedin_url: form.linkedin_url,
                location: form.location,
                bio: form.bio,
                preferred_sectors: toList(form.preferred_sectors),
                investment_stages: toList(form.investment_stages),
                investment_range_min: form.investment_range_min ? Number(form.investment_range_min) : undefined,
                investment_range_max: form.investment_range_max ? Number(form.investment_range_max) : undefined,
                investment_capacity: Number(form.investment_capacity),
                minimum_deal_amount: form.minimum_deal_amount ? Number(form.minimum_deal_amount) : undefined,
                geographic_interests: toList(form.preferred_countries),
                strategic_contributions: toList(form.strategic_support),
                areas_of_expertise: toList(form.areas_of_expertise),
                investment_experience: form.investment_experience,
            });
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
          Your investor registration has been submitted for review. TRACE will notify you once a decision has been
          made.
        </p>
        <Link to="/login" className="mt-6 block">
          <Button fullWidth>Go to Login</Button>
        </Link>
      </Card>);
    }
    return (<Card className="w-full max-w-4xl p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-slate-900">Join as an Investor</h1>
      <p className="mt-1 text-sm text-slate-500">Tell TRACE about your investment focus to apply for Angel X.</p>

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
            <h2 className="text-lg font-semibold text-slate-900">Professional Information</h2>
            <p className="text-sm text-slate-500">Tell us who you are and how to reach you.</p>
          </div>
            <Input label="Full Name" required autoComplete="name" value={form.full_name} onChange={(e) => update("full_name", e.target.value)}/>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Organization" value={form.organization} onChange={(e) => update("organization", e.target.value)}/>
              <Input label="Designation" value={form.designation} onChange={(e) => update("designation", e.target.value)}/>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Phone" value={form.phone} onChange={(e) => update("phone", e.target.value)}/>
              <Input label="LinkedIn" type="url" required value={form.linkedin_url} onChange={(e) => update("linkedin_url", e.target.value)} placeholder="https://linkedin.com/in/your-profile"/>
            </div>
            <Input label="Location" value={form.location} onChange={(e) => update("location", e.target.value)}/>
            <Textarea label="Short Bio" value={form.bio} onChange={(e) => update("bio", e.target.value)}/>
        </section>

        <section className="space-y-4 border-t border-slate-100 pt-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Investor Profile</h2>
            <p className="text-sm text-slate-500">Share your investment focus, capacity, and the support you can offer.</p>
          </div>
            <Input label="Areas of Interest / Preferred Sectors" hint="Comma-separated, e.g. Fintech, Healthtech, Agritech" value={form.preferred_sectors} onChange={(e) => update("preferred_sectors", e.target.value)}/>
            <Input label="Preferred Investment Stage" hint="Comma-separated, e.g. Idea, MVP Ready, Scaling" value={form.investment_stages} onChange={(e) => update("investment_stages", e.target.value)}/>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Investment Range Min (LKR)" type="number" min="0" value={form.investment_range_min} onChange={(e) => update("investment_range_min", e.target.value)}/>
              <Input label="Investment Range Max (LKR)" type="number" min="0" value={form.investment_range_max} onChange={(e) => update("investment_range_max", e.target.value)}/>
            </div>
            <Input label="Available Investment Capacity (LKR)" type="number" min="3000000" required value={form.investment_capacity} onChange={(e) => update("investment_capacity", e.target.value)} hint="Minimum guideline: LKR 3,000,000"/>
            <Input label="Minimum Deal Amount (LKR)" type="number" min="0" value={form.minimum_deal_amount} onChange={(e) => update("minimum_deal_amount", e.target.value)}/>
            <Input label="Areas of Expertise" hint="Comma-separated, e.g. Marketing, Product, Finance" value={form.areas_of_expertise} onChange={(e) => update("areas_of_expertise", e.target.value)}/>
            <Input label="Preferred Countries / Geographies" hint="Comma-separated" value={form.preferred_countries} onChange={(e) => update("preferred_countries", e.target.value)}/>
            <Input label="Strategic Support You Can Offer" hint="Comma-separated, e.g. Mentorship, Distribution, Governance" value={form.strategic_support} onChange={(e) => update("strategic_support", e.target.value)}/>
            <Textarea label="Previous Investment Experience" value={form.investment_experience} onChange={(e) => update("investment_experience", e.target.value)}/>
        </section>

        <div className="flex justify-end border-t border-slate-100 pt-5">
          <Button type="submit" loading={loading}>
              <CheckCircle2 className="size-4"/> Submit for TRACE Review
          </Button>
        </div>
      </form>
    </Card>);
};
