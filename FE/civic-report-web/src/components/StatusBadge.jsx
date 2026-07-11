import { CheckCircle2, Circle, Clock3, LoaderCircle, XCircle } from "lucide-react";

const config = {
  pending: {
    label: "Pending",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    Icon: Clock3,
  },
  in_review: {
    label: "Diproses",
    className: "border-blue-200 bg-blue-50 text-blue-700",
    Icon: LoaderCircle,
  },
  approved: {
    label: "Disetujui",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Icon: CheckCircle2,
  },
  rejected: {
    label: "Ditolak",
    className: "border-rose-200 bg-rose-50 text-rose-700",
    Icon: XCircle,
  },
  resolved: {
    label: "Selesai",
    className: "border-slate-300 bg-slate-100 text-slate-700",
    Icon: Circle,
  },
};

export default function StatusBadge({ status }) {
  const item = config[status] || config.pending;
  const Icon = item.Icon;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${item.className}`}>
      <Icon className="h-3.5 w-3.5" />
      {item.label}
    </span>
  );
}
