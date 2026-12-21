import { useState } from "react";
import toast from "react-hot-toast";
import {
  ChevronDown, Clock, Inbox, MessageCircleQuestion, Send, Sparkles,
} from "lucide-react";
import { Input } from "./Input";
import { Textarea } from "./Textarea";
import { FileUpload } from "./FileUpload";
import { Button } from "./Button";
import { StatusBadge } from "./Badge";
import { Spinner } from "./Spinner";
import { createInquiry, getMyInquiries } from "@/api/inquiries";
import { useFetch } from "@/hooks/useFetch";
import { getErrorMessage } from "@/lib/api";
import { formatDate, formatLabel } from "@/lib/format";

const categories = [
  { label: "Startup", value: "STARTUP" },
  { label: "Investment", value: "INVESTMENT" },
  { label: "Investor", value: "INVESTOR" },
  { label: "Angel X Program", value: "ANGEL_X" },
  { label: "Event", value: "EVENT" },
  { label: "Technical", value: "TECHNICAL" },
  { label: "Other", value: "OTHER" },
];

export const InquiriesPage = () => {
  const history = useFetch(getMyInquiries);
  const [category, setCategory] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const inquiries = history.data?.data || [];
  const answeredCount = inquiries.filter(i => i.responses?.length > 0 || i.status === "RESOLVED" || i.status === "CLOSED").length;

  const handleSubmit = async event => {
    event.preventDefault();
    if (!category) return toast.error("Please choose an inquiry topic");
    const form = event.currentTarget;
    const payload = new FormData(form);
    payload.set("category", category);
    for (const field of ["subject", "message"]) {
      const value = (payload.get(field) || "").toString().trim();
      if (!value) return toast.error("Subject and message are required");
      payload.set(field, value);
    }
    if (attachment) payload.append("attachment", attachment);
    setSubmitting(true);
    try {
      await createInquiry(payload);
      toast.success("Your inquiry has been sent to TRACE");
      form.reset();
      setCategory("");
      setAttachment(null);
      history.refetch();
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to submit inquiry"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="inquiries"
      tabIndex={-1}
      className="w-full bg-[#f6f6fa] py-10 sm:py-14 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:flex-col lg:justify-center"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Redesigned Section Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 pb-6">
          <div className="flex items-center gap-3.5">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-700 text-white shadow-sm">
              <MessageCircleQuestion className="size-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Inquiries &amp; Support
                </h2>
                <span className="hidden rounded-full bg-primary-100 px-2.5 py-0.5 text-[11px] font-semibold text-primary-800 sm:inline-flex">
                  Ask TRACE
                </span>
              </div>
              <p className="mt-0.5 text-sm text-slate-600">
                Have a question about the programme, events, or your startup? Reach out directly to our team.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-xs font-semibold">
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 shadow-xs">
              <Inbox className="size-3.5 text-primary-600" />
              <span>{inquiries.length} Total</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 shadow-xs">
              <Sparkles className="size-3.5 text-emerald-600" />
              <span>{answeredCount} Answered</span>
            </div>
          </div>
        </div>

        {/* Main Split Content */}
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left: Inquiry Composer */}
          <form onSubmit={handleSubmit} className="flex min-w-0 flex-col justify-between space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6 lg:col-span-7">
          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                Choose a topic <span className="text-danger-600">*</span>
              </label>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Inquiry topic">
                {categories.map(({ label, value }) => {
                  const active = category === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setCategory(value)}
                      className={
                        "rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm " +
                        (active
                          ? "border-primary-700 bg-primary-700 text-white shadow-xs"
                          : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-primary-300 hover:bg-primary-50/50 hover:text-primary-800")
                      }
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <input type="hidden" name="category" value={category} />
            </div>

            <Input
              label="Subject"
              name="subject"
              required
              placeholder="Summarize what you need help with"
            />

            <Textarea
              label="Message"
              name="message"
              required
              rows={4}
              placeholder="Share context, links, or details so the TRACE Angel X team can assist you faster."
            />

            <FileUpload
              label="Attachment (optional)"
              value={attachment}
              onChange={setAttachment}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="size-3.5 text-slate-400" />
              Replies appear in your inquiry feed on the right
            </span>
            <Button type="submit" loading={submitting} className="w-full sm:w-auto">
              <Send className="size-4" /> Send Inquiry
            </Button>
          </div>
        </form>

        {/* Right: Inquiry History Feed */}
        <div className="flex min-w-0 flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:p-6 lg:col-span-5">
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Inquiry History
            </h3>
            {inquiries.length > 0 && (
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
                {inquiries.length}
              </span>
            )}
          </div>

          {history.loading ? (
            <div className="flex flex-1 items-center justify-center py-10">
              <Spinner />
            </div>
          ) : history.error ? (
            <p role="alert" className="rounded-xl bg-danger-50 p-3 text-sm text-danger-700">
              {history.error}
            </p>
          ) : !inquiries.length ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white/70 p-6 text-center">
              <span className="grid size-11 place-items-center rounded-2xl bg-primary-50 text-primary-600">
                <Inbox className="size-5" />
              </span>
              <p className="mt-3 text-sm font-semibold text-slate-800">No inquiries yet</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
                Your submitted questions and responses from the TRACE team will appear here.
              </p>
            </div>
          ) : (
            <div className="scrollbar-thin max-h-[28rem] flex-1 space-y-2.5 overflow-y-auto pr-1">
              {inquiries.map(inquiry => (
                <details
                  key={inquiry._id}
                  className="group rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-xs transition hover:border-primary-200"
                >
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
                          {formatLabel(inquiry.category)}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatDate(inquiry.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-slate-900 group-open:text-primary-800">
                        {inquiry.subject}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                      <StatusBadge status={inquiry.status} />
                      <ChevronDown className="size-4 text-slate-400 transition-transform group-open:rotate-180" />
                    </div>
                  </summary>

                  <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
                    <p className="rounded-lg bg-slate-50 p-3 text-sm whitespace-pre-wrap text-slate-700">
                      {inquiry.message}
                    </p>
                    {inquiry.responses?.map((reply, index) => (
                      <div
                        key={reply._id || index}
                        className="rounded-lg border border-primary-100 bg-primary-50/60 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-primary-800">TRACE Team</span>
                          <span className="text-[11px] text-primary-600">
                            {formatDate(reply.responded_at)}
                          </span>
                        </div>
                        <p className="mt-1 text-sm whitespace-pre-wrap text-slate-800">
                          {reply.message}
                        </p>
                      </div>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          )}
        </div>
        </div>
      </div>
    </section>
  );
};
