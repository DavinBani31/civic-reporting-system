export default function StatCard({ label, value, tone = "blue" }) {
  const tones = {
    blue: "border-emerald-100 bg-emerald-50 text-emerald-700",
    green: "border-emerald-100 bg-emerald-50 text-emerald-700",
    amber: "border-amber-100 bg-amber-50 text-amber-700",
    slate: "border-slate-200 bg-white text-slate-700",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg border ${tones[tone] || tones.blue}`}>
        <span className="h-3 w-3 rounded-sm bg-current" />
      </div>
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-black tracking-normal text-slate-950">{value ?? 0}</p>
    </div>
  );
}
