export default function StatusBadge({ status }: { status: string }) {
  const style =
    status === "Confirmed" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700";
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}>{status}</span>;
}
