import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
export const StepIndicator = ({ steps, current }) => (<div className="w-full overflow-x-auto pb-1">
    <ol className="flex min-w-max items-center gap-1.5 sm:gap-2">
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const isDone = stepNumber < current;
        const isActive = stepNumber === current;
        return (<li key={step} className="flex items-center gap-1.5 sm:gap-2">
            <div className="flex items-center gap-2">
              <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold", isDone && "bg-primary-700 text-white", isActive && "bg-primary-700 text-white ring-4 ring-primary-100", !isDone && !isActive && "bg-slate-100 text-slate-400")}>
                {isDone ? <Check className="size-3.5"/> : stepNumber}
              </span>
              <span className={cn("hidden text-sm font-medium sm:inline", isActive ? "text-primary-800" : isDone ? "text-slate-700" : "text-slate-400")}>
                {step}
              </span>
            </div>
            {stepNumber !== steps.length && <span className="h-px w-4 shrink-0 bg-slate-200 sm:w-8"/>}
          </li>);
    })}
    </ol>
  </div>);
