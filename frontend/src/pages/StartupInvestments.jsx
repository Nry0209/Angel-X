import { useState } from "react";
import toast from "react-hot-toast";
import { ArrowUpRight, Handshake, Sparkles, Trophy, TrendingUp } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import { getMyInvestmentSuccess, updateMyInvestmentSuccess } from "@/api/programme";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { Textarea } from "@/components/Textarea";
import { InvestmentOpportunities } from "./InvestmentOpportunities";
import { StartupIntroductions } from "./StartupIntroductions";

const InvestmentSuccess = () => {
  const { data, setData, loading, error, refetch } = useFetch(getMyInvestmentSuccess);
  const [dialog, setDialog] = useState(null);
  const [saving, setSaving] = useState(false);
  const story = data?.data;
  const removing = dialog === "remove";

  const save = async event => {
    event.preventDefault();
    const summary = new FormData(event.currentTarget).get("summary") || "";
    setSaving(true);
    try {
      setData(await updateMyInvestmentSuccess(!removing, summary));
      setDialog(null);
      toast.success(removing ? "Success story removed" : "Investment marked as secured");
    } catch (err) {
      toast.error(getErrorMessage(err, "Unable to update your success story"));
    } finally {
      setSaving(false);
    }
  };

  if (error) return <div role="alert" className="flex flex-wrap items-center gap-3 text-sm">
    {error}<Button variant="secondary" onClick={refetch}>Retry</Button>
  </div>;

  return (
    <>
      {story ? (
        <section className="flex flex-wrap items-start gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-5 sm:p-6">
          <span className="grid size-12 place-items-center rounded-2xl bg-white text-emerald-700 shadow-sm ring-1 ring-emerald-100"><Trophy className="size-6" /></span>
          <div className="min-w-0 flex-1 basis-56">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Success Story</p>
            <h2 className="mt-1 text-xl font-bold text-emerald-950">Investment secured</h2>
            {story.summary && <p className="mt-2 text-sm whitespace-pre-wrap text-slate-700">{story.summary}</p>}
            <p className="mt-2 text-xs text-emerald-800">Reported by your startup on {formatDate(story.reported_at)}</p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => setDialog("edit")}>Edit story</Button>
            <Button size="sm" variant="ghost" onClick={() => setDialog("remove")}>Remove</Button>
          </div>
        </section>
      ) : (
        <section className="flex flex-col gap-4 rounded-2xl border border-[#d8c9e0] bg-gradient-to-r from-[#eee8f2] via-white to-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-3.5">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white text-primary-700 shadow-sm ring-1 ring-primary-100"><Trophy className="size-5" /></span>
            <div><p className="font-bold text-slate-900">Funding milestone</p><p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-600">Secured an investment? Share the milestone with TRACE and keep your programme record up to date.</p></div>
          </div>
          <Button size="lg" disabled={loading} onClick={() => setDialog("add")} className="shrink-0"><Trophy className="size-4" /> Mark investment secured</Button>
        </section>
      )}
      <Modal open={Boolean(dialog)} onClose={() => !saving && setDialog(null)}
        title={removing ? "Remove success story?" : story ? "Edit success story" : "Mark investment secured"}
        description={removing ? "This removes your startup’s report. TRACE investment records stay unchanged." :
          "Confirm that your startup secured investment. Your story is visible to your startup and TRACE administrators."}>
        <form onSubmit={save} className="space-y-4">
          {!removing && <Textarea name="summary" label="Success story (optional)" maxLength={1000}
            defaultValue={story?.summary || ""} placeholder="What will this investment help your team achieve?" />}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" disabled={saving} onClick={() => setDialog(null)}>Cancel</Button>
            <Button type="submit" variant={removing ? "danger" : "primary"} loading={saving}>
              {removing ? "Remove story" : story ? "Save changes" : "Confirm investment secured"}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export const StartupInvestments = () => (
  <div className="mx-auto max-w-6xl space-y-6 pb-10">
    <header className="relative overflow-hidden rounded-3xl border border-[#d6c6df] bg-gradient-to-br from-[#eee8f2] via-[#e6dbea] to-[#d9c9e2] px-6 py-7 text-slate-950 shadow-lg sm:px-8 sm:py-9">
      <div aria-hidden="true" className="absolute -right-12 -top-24 size-72 rounded-full bg-primary-500/10 blur-3xl" />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#cbb9d7] bg-white/65 px-3 py-1.5 text-xs font-semibold text-primary-900"><Sparkles className="size-3.5" /> TRACE Angel X · Funding</span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Investment Overview</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 sm:text-base">Track Angel conversations, manage introductions, and share your funding milestones in one place.</p>
        </div>
        <a href="#opportunities" className="inline-flex w-fit items-center gap-2 rounded-xl bg-primary-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primary-800">View activity <ArrowUpRight className="size-4" /></a>
      </div>
    </header>

    <section id="opportunities" tabIndex={-1} className="scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-700"><TrendingUp className="size-5" /></span>
          <div><h2 className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">Investment activity</h2><p className="mt-1 text-sm text-slate-500">Record meetings and follow-ups with Angels introduced by TRACE.</p></div>
        </div>
        <div className="hidden items-center gap-1.5 text-xs font-medium text-slate-400 sm:flex"><span className="size-2 rounded-full bg-emerald-500" /> Private to your startup and TRACE</div>
      </div>
      <div className="space-y-5 p-4 sm:p-6">
        <InvestmentSuccess />
        <InvestmentOpportunities />
      </div>
    </section>

    <section id="introductions" tabIndex={-1} className="scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-700"><Handshake className="size-5" /></span>
        <div><h2 className="text-lg font-bold tracking-tight text-slate-950 sm:text-xl">Angel introductions</h2><p className="mt-1 text-sm text-slate-500">Review investor interest and choose whether TRACE should make an introduction.</p></div>
      </div>
      <div className="p-4 sm:p-6"><StartupIntroductions /></div>
    </section>
  </div>
);
