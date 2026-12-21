import { useState } from "react";
import toast from "react-hot-toast";
import { Trophy } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import { getMyInvestmentSuccess, updateMyInvestmentSuccess } from "@/api/programme";
import { getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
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
        <section className="flex flex-wrap items-start gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <span className="grid size-11 place-items-center rounded-xl bg-white text-emerald-700"><Trophy className="size-6" /></span>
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
        <Button disabled={loading} onClick={() => setDialog("add")}><Trophy className="size-4" /> Mark Investment Secured</Button>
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
  <div>
    <PageHeader title="Investments" subtitle="Record meetings, review investor introductions and share your funding milestone." />
    <InvestmentSuccess />
    <section id="opportunities" tabIndex={-1} className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <InvestmentOpportunities />
    </section>
    <section id="introductions" tabIndex={-1} className="mt-6">
      <StartupIntroductions />
    </section>
  </div>
);
