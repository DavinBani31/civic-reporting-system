"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Inbox, MapPin, Siren, UserRound } from "lucide-react";
import AppShell from "@/components/AppShell";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { apiFetch } from "@/lib/api";
import { getStoredSession } from "@/lib/session";

const statusOptions = [
  { value: "pending", label: "Pending" },
  { value: "in_review", label: "Diproses" },
  { value: "approved", label: "Disetujui" },
  { value: "rejected", label: "Ditolak" },
  { value: "resolved", label: "Selesai" },
];

const priorityLabels = {
  high: "Tinggi",
  normal: "Normal",
  low: "Rendah",
};

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const session = getStoredSession();
    if (!session?.token) return;
    Promise.all([apiFetch("/stats"), apiFetch("/reports?limit=50", { token: session.token })])
      .then(([statsPayload, reportsPayload]) => {
        setStats(statsPayload.data);
        const nextReports = reportsPayload.data.reports || [];
        setReports(nextReports);
        setDrafts(Object.fromEntries(nextReports.map((r) => [r.id, { status: r.status, admin_response: r.admin_response || "" }])));
      })
      .catch((err) => setError(err.message));
  }, []);

  async function updateStatus(reportId) {
    const session = getStoredSession();
    if (!session?.token) return;
    const draft = drafts[reportId];
    if (!draft) return;
    try {
      const payload = await apiFetch(`/reports/${reportId}/status`, { method: "PATCH", token: session.token, body: draft });
      setReports((cur) => cur.map((r) => (r.id === reportId ? payload.data.report : r)));
      setMessage("Status laporan berhasil diperbarui.");
      setError("");
    } catch (err) {
      setError(err.message);
      setMessage("");
    }
  }

  return (
    <AppShell allowedRoles={["admin", "super_admin"]}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap'); .font-display{font-family:'Syne',sans-serif;}`}</style>
      <div className="space-y-5" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <section className="relative overflow-hidden rounded-2xl bg-[#0A0A0F] p-6 text-white shadow-sm">
          <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Admin Dashboard</p>
              <h1 className="font-display mt-2 text-3xl font-extrabold">Moderasi Laporan</h1>
              <p className="mt-1.5 max-w-xl text-sm leading-6 text-slate-400">Update status, beri balasan, dan pantau volume laporan masyarakat.</p>
            </div>
            <Link
              href="/reports"
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#0A0A0F] transition hover:bg-[#F8F7F4]"
            >
              Semua Laporan <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total" value={stats?.reports?.total_reports ?? 0} tone="blue" />
          <StatCard label="Pending" value={stats?.reports?.pending_reports ?? 0} tone="amber" />
          <StatCard label="Diproses" value={stats?.reports?.in_review_reports ?? 0} tone="blue" />
          <StatCard label="Selesai" value={stats?.reports?.resolved_reports ?? 0} tone="green" />
        </section>

        {message && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {message}
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-[#E8E5DF] bg-white shadow-sm">
          <div className="border-b border-[#E8E5DF] px-6 py-5">
            <h2 className="font-display text-xl font-extrabold text-[#0A0A0F]">Antrian Laporan</h2>
            <p className="mt-1 text-sm text-slate-500">Perbarui status dan tulis balasan untuk pelapor.</p>
          </div>

          <div className="divide-y divide-[#F0EDE8]">
            {reports.length === 0 && (
              <div className="p-10 text-center">
                <Inbox className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">Belum ada laporan dalam antrian.</p>
              </div>
            )}
            {reports.map((report) => (
              <article key={report.id} className="grid gap-5 p-6 xl:grid-cols-[1fr_340px]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={report.status} />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#10B981]">{report.category_name || "Tanpa Kategori"}</span>
                    {report.priority && (
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${report.priority === "high" ? "bg-rose-50 text-rose-600" : report.priority === "normal" ? "bg-amber-50 text-amber-600" : "bg-slate-100 text-slate-500"}`}>
                        <Siren className="h-3 w-3" /> {priorityLabels[report.priority] || report.priority}
                      </span>
                    )}
                  </div>
                  <Link href={`/reports/${report.id}`} className="font-display mt-3 block text-xl font-extrabold text-[#0A0A0F] transition hover:text-[#10B981]">
                    {report.title}
                  </Link>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{report.description}</p>
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><UserRound className="h-3.5 w-3.5" />{report.username}</span>
                    {report.address && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{report.address}</span>}
                  </div>
                </div>

                <div className="rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] p-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Status</label>
                    <select
                      className="mt-2 w-full rounded-xl border border-[#E8E5DF] bg-white px-4 py-3 text-sm font-medium text-[#0A0A0F] outline-none transition focus:border-[#10B981]"
                      value={drafts[report.id]?.status || report.status}
                      onChange={(e) => setDrafts({ ...drafts, [report.id]: { ...(drafts[report.id] || {}), status: e.target.value } })}
                    >
                      {statusOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                  </div>
                  <div className="mt-4">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Balasan Admin</label>
                    <textarea
                      className="mt-2 min-h-[96px] w-full rounded-xl border border-[#E8E5DF] bg-white px-4 py-3 text-sm leading-6 text-[#0A0A0F] outline-none transition focus:border-[#10B981]"
                      value={drafts[report.id]?.admin_response || ""}
                      onChange={(e) => setDrafts({ ...drafts, [report.id]: { ...(drafts[report.id] || {}), admin_response: e.target.value } })}
                      placeholder="Tulis balasan untuk pelapor..."
                    />
                  </div>
                  <button
                    className="mt-4 w-full rounded-xl bg-[#10B981] px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                    onClick={() => updateStatus(report.id)}
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
