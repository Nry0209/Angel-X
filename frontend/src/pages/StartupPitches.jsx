import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Download, FileText, Play, Plus, Presentation, Upload } from "lucide-react";
import { StatusBadge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Spinner } from "@/components/Spinner";
import { Modal } from "@/components/Modal";
import { Select } from "@/components/Select";
import { Textarea } from "@/components/Textarea";
import { FileUpload } from "@/components/FileUpload";
import { formatDate, formatLabel } from "@/lib/format";
import { api, fileUrl, getErrorMessage } from "@/lib/api";
import { downloadFile, openFile } from "@/lib/download";
import { getMyPitchSubmissions, submitPitch } from "@/api/programme";
import { useFetch } from "@/hooks/useFetch";

const PitchUpload = ({ onClose, onSubmitted }) => {
  const [saving, setSaving] = useState(false);
  const [mediaType, setMediaType] = useState("PITCH_DECK");
  const [file, setFile] = useState(null);
  const isVideo = mediaType === "PITCH_VIDEO";

  const handleSubmit = async event => {
    event.preventDefault();
    if (!file) return toast.error("Choose a pitch file to submit");
    if (file.size > 15 * 1024 * 1024) return toast.error("Choose a file up to 15 MB");
    const formData = new FormData(event.currentTarget);
    formData.append("file", file);
    setSaving(true);
    try {
      const { data } = await submitPitch(formData);
      onSubmitted(data, isVideo ? file : null);
      toast.success("Pitch submitted for TRACE review");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to submit pitch"));
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={() => !saving && onClose()} title="Add a pitch deck or video"
      description="Only your startup and TRACE administrators can view these files." size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="pitch-media" name="media_type" label="Media Type" value={mediaType} onChange={event => {
            setMediaType(event.target.value);
            setFile(null);
          }} options={[
            { label: "Pitch Deck", value: "PITCH_DECK" },
            { label: "Pitch Video", value: "PITCH_VIDEO" },
          ]}/>
          <Select id="pitch-type" name="pitch_type" label="Pitch Type" options={[
            { label: "Initial Pitch", value: "INITIAL" },
            { label: "Revised Pitch", value: "REVISED" },
            { label: "Mini Pitch", value: "MINI_PITCH" },
            { label: "Investor Pitch", value: "INVESTOR_PITCH" },
          ]}/>
        </div>
        <FileUpload label={isVideo ? "Pitch Video" : "Pitch Deck"}
          accept={isVideo ? "video/mp4,video/webm,video/quicktime" : ".pdf,.ppt,.pptx"}
          hint={isVideo ? "MP4, WebM or MOV · Up to 15 MB" : "PDF, PPT or PPTX · Up to 15 MB"}
          value={file} onChange={setFile} />
        <Textarea name="notes" label="Notes for TRACE (optional)" maxLength={2000} rows={3} />
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" disabled={saving} onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}><Upload className="size-4"/> Submit for Review</Button>
        </div>
      </form>
    </Modal>
  );
};

// Existing uploads need an authenticated request. Fetch only when the member plays one.
const PitchVideo = ({ pitch, localFile }) => {
  const [requested, setRequested] = useState(false);
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!localFile && !requested) return;
    const controller = new AbortController();
    let objectUrl;
    const load = async () => {
      try {
        const blob = localFile || (await api.get(fileUrl(pitch.file_url), {
          responseType: "blob", signal: controller.signal,
        })).data;
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    };
    load();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [localFile, requested, pitch.file_url]);

  if (failed) return <p className="bg-slate-50 p-4 text-sm text-slate-600">Preview unavailable. Download the video to watch it.</p>;
  if (url) return <video controls playsInline autoPlay={requested} preload="metadata" aria-label={pitch.file_name}
    className="aspect-video w-full bg-slate-950 object-contain" src={url} onError={() => setFailed(true)} />;
  return (
    <button type="button" disabled={requested} onClick={() => setRequested(true)}
      className="flex aspect-video w-full items-center justify-center gap-2 bg-slate-900 text-sm font-semibold text-white hover:bg-slate-800">
      {requested ? <Spinner /> : <><Play className="size-5" /> Play video</>}
    </button>
  );
};

const PitchCard = ({ pitch, localFile }) => {
  const video = pitch.media_type === "PITCH_VIDEO";
  const open = async () => {
    try {
      if (video) await downloadFile(fileUrl(pitch.file_url), pitch.file_name);
      else await openFile(fileUrl(pitch.file_url));
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to open pitch file"));
    }
  };
  return (
    <article className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
      {video ? <PitchVideo pitch={pitch} localFile={localFile} /> : (
        <button type="button" onClick={open} className="flex aspect-video w-full flex-col items-center justify-center gap-3 bg-orange-50 text-sm font-semibold text-orange-800 hover:bg-orange-100">
          <FileText className="size-9" /> Open deck
        </button>
      )}
      <div className="space-y-2 p-4">
        <h3 className="truncate text-sm font-semibold" title={pitch.file_name}>{pitch.file_name || "Pitch submission"}</h3>
        <p className="text-xs text-slate-500">{formatLabel(pitch.pitch_type)} · {formatDate(pitch.createdAt)}</p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={pitch.status} />
          {video && <button type="button" onClick={open} className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline">
            <Download className="size-4" /> Download
          </button>}
        </div>
        {pitch.review_notes && <p className="text-sm whitespace-pre-wrap text-slate-600">{pitch.review_notes}</p>}
      </div>
    </article>
  );
};

export const StartupPitches = () => {
  const { data, setData, loading, error, refetch } = useFetch(getMyPitchSubmissions);
  const [open, setOpen] = useState(false);
  const pitches = data?.data || [];
  const addPitch = (pitch, file) => {
    setData(current => ({ ...current, data: [{ ...pitch, localFile: file }, ...(current?.data || [])] }));
    if (error) refetch();
    setOpen(false);
  };
  return (
    <section id="pitches" tabIndex={-1} className="w-full border-b border-slate-200/70 bg-white py-10 sm:py-14 lg:flex lg:min-h-[calc(100svh-4.5rem)] lg:flex-col lg:justify-center">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-700"><Presentation className="size-5"/></span>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Pitch Decks &amp; Videos</h2>
          </div>
          <Button onClick={() => setOpen(true)} disabled={loading}><Plus className="size-4"/> Add Event</Button>
        </div>
        {loading ? <Spinner /> : error ? (
          <div role="alert" className="flex items-center gap-3 text-sm">{error}<Button variant="secondary" onClick={refetch}>Retry</Button></div>
        ) : pitches.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-slate-300/80 bg-slate-50/80 p-8 text-center sm:p-14">
            <span className="grid size-12 place-items-center rounded-2xl bg-orange-100 text-orange-600">
              <Presentation className="size-6" />
            </span>
            <div>
              <p className="text-base font-semibold text-slate-900">No pitch decks or videos uploaded yet</p>
              <p className="mt-1 text-sm text-slate-500">Share your pitch deck or video for the TRACE team to review.</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pitches.map(pitch => <PitchCard key={pitch._id} pitch={pitch} localFile={pitch.localFile} />)}
          </div>
        )}
      </div>
      {open && <PitchUpload onClose={() => setOpen(false)} onSubmitted={addPitch} />}
    </section>
  );
};
