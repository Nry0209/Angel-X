import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/cn";
export const stageOptions = [
    { value: "IDEA", label: "Idea", hint: "Concept stage, validating the problem" },
    { value: "POC_READY", label: "POC Ready", hint: "Proof of concept completed" },
    { value: "MVP_READY", label: "MVP Ready", hint: "Minimum viable product built" },
    { value: "PRODUCT_READY", label: "Product Ready", hint: "Full product built and tested" },
    { value: "MARKET_READY", label: "Market Ready", hint: "Ready to go to market" },
    { value: "UP_AND_RUNNING", label: "Up & Running", hint: "Live with early customers" },
    { value: "SCALING", label: "Scaling", hint: "Growing revenue and operations" },
];
export const StageSelector = ({ value, onChange }) => (<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
    {stageOptions.map((option) => {
        const selected = value === option.value;
        return (<button type="button" key={option.value} onClick={() => onChange(option.value)} className={cn("relative rounded-xl border p-4 text-left transition-colors", selected ? "border-primary-600 bg-primary-50" : "border-slate-200 hover:border-primary-300 hover:bg-slate-50")}>
          {selected && <CheckCircle2 className="absolute right-3 top-3 size-5 text-primary-700"/>}
          <p className="text-sm font-semibold text-slate-900">{option.label}</p>
          <p className="mt-1 text-xs text-slate-500">{option.hint}</p>
        </button>);
    })}
  </div>);
