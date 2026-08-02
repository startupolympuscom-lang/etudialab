import { cn } from "@/lib/utils";

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  children,
  required,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold text-navy-500">
        {label}
        {required && <span className="text-coral-500"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-navy-400">{hint}</p>}
      {error && (
        <p className="text-xs font-medium text-coral-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass = cn(
  "focus-ring h-11 w-full rounded-xl border border-navy-100 bg-white px-3.5 text-sm text-navy-500 placeholder:text-navy-400",
  "disabled:cursor-not-allowed disabled:bg-cloud-100"
);

export const textareaClass = cn(
  "focus-ring w-full rounded-xl border border-navy-100 bg-white px-3.5 py-2.5 text-sm text-navy-500 placeholder:text-navy-400",
  "disabled:cursor-not-allowed disabled:bg-cloud-100"
);
