import { AlertCircle, Inbox, Loader2 } from "lucide-react";

export function Loading({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin" /> {text}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-rose-700 sm:flex-row sm:items-center">
      <AlertCircle className="h-5 w-5 shrink-0" />
      <p className="flex-1 text-sm">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="rounded bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-700">
          Retry
        </button>
      )}
    </div>
  );
}

export function Empty({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-slate-300 bg-white py-14 text-slate-500">
      <Inbox className="h-8 w-8" />
      <p>{text}</p>
      {children}
    </div>
  );
}
