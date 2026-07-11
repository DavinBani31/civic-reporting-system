export default function Brand({ dark = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600 text-xl font-black text-white shadow-sm">
        SP
      </div>
      <span className={`text-lg font-bold ${dark ? "text-white" : "text-slate-950"}`}>
        Sistem Pengaduan
      </span>
    </div>
  );
}
