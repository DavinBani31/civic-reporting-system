"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Leaf, MapPin, PenLine, Search, UserRound } from "lucide-react";
import AppShell from "@/components/AppShell";
import StatusBadge from "@/components/StatusBadge";
import CreateReportModal from "@/components/CreateReportModal";
import { apiFetch } from "@/lib/api";
import { getStoredSession } from "@/lib/session";

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ status: "", category_id: "", mine: "" });
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    apiFetch("/categories")
      .then((p) => setCategories(p.data.categories || []))
      .catch(() => {});

    const params = new URLSearchParams(window.location.search);
    if (params.get("mine") === "1") {
      queueMicrotask(() => setFilters((cur) => ({ ...cur, mine: "1" })));
    }
  }, []);

  const fetchReports = useCallback(() => {
    setLoading(true);
    const session = getStoredSession();
    if (!session?.token) return;
    const params = new URLSearchParams();
    if (filters.status) params.set("status", filters.status);
    if (filters.category_id) params.set("category_id", filters.category_id);
    if (filters.mine) params.set("mine", filters.mine);
    if (search.trim()) params.set("search", search.trim());
    apiFetch(`/reports?${params.toString()}`, { token: session.token })
      .then((p) => { setReports(p.data.reports || []); setError(""); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filters, search]);

  useEffect(() => {
    queueMicrotask(() => fetchReports());
  }, [fetchReports]);

  async function deleteReport(id) {
    const session = getStoredSession();
    if (!session?.token) return;
    if (!window.confirm("Yakin ingin menghapus laporan ini?")) return;
    try {
      await apiFetch(`/reports/${id}`, { method: "DELETE", token: session.token });
      setReports((cur) => cur.filter((r) => r.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  const selectCls = "rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] px-4 py-3 text-sm font-semibold text-[#0A0A0F] outline-none transition focus:border-[#10B981] focus:bg-white focus:ring-2 focus:ring-[#10B981]/10";

  return (
    <AppShell>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap'); .font-display{font-family:'Syne',sans-serif;}`}</style>
      <div className="mx-auto max-w-6xl space-y-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <section className="flex flex-col justify-between gap-5 rounded-3xl border border-[#E8E5DF] bg-white p-6 shadow-sm sm:flex-row sm:items-center lg:p-8">
          <div>
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-[#10B981]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              Pusat Data
            </span>
            <h1 className="font-display mt-2 text-3xl font-extrabold text-[#0A0A0F] sm:text-4xl">Jelajahi Laporan</h1>
            <p className="mt-2 text-sm text-slate-500">Cari, filter, dan pantau seluruh laporan publik dengan mudah.</p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#10B981] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-700/25 transition hover:-translate-y-0.5 hover:bg-emerald-600 active:translate-y-0"
          >
            <PenLine className="h-4 w-4" /> Buat Laporan Baru
          </button>
        </section>

        <section className="rounded-3xl border border-[#E8E5DF] bg-white p-6 shadow-sm">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto_auto_auto]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                className="w-full rounded-2xl border border-[#E8E5DF] bg-[#F8F7F4] py-3.5 pl-11 pr-4 text-sm text-[#0A0A0F] outline-none transition focus:border-[#10B981] focus:bg-white focus:ring-2 focus:ring-[#10B981]/10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari berdasarkan judul, isi, atau alamat..."
              />
            </div>
            <select className={selectCls} value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="in_review">Diproses</option>
              <option value="approved">Disetujui</option>
              <option value="rejected">Ditolak</option>
              <option value="resolved">Selesai</option>
            </select>
            <select className={selectCls} value={filters.category_id} onChange={(e) => setFilters({ ...filters, category_id: e.target.value })}>
              <option value="">Semua Kategori</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.category_name}</option>)}
            </select>
            <select className={selectCls} value={filters.mine} onChange={(e) => setFilters({ ...filters, mine: e.target.value })}>
              <option value="">Laporan Publik</option>
              <option value="1">Laporan Saya Saja</option>
            </select>
          </div>
        </section>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        <section className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {loading && (
            <div className="col-span-full rounded-3xl border border-[#E8E5DF] bg-white p-12 text-center text-sm text-slate-500">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[#10B981]" />
              Sedang memuat data laporan...
            </div>
          )}
          {!loading && reports.length === 0 && (
            <div className="col-span-full rounded-3xl border border-dashed border-[#E8E5DF] bg-white p-16 text-center">
              <Leaf className="mx-auto h-12 w-12 text-emerald-500" />
              <h3 className="font-display mt-6 text-xl font-extrabold text-[#0A0A0F]">Laporan tidak ditemukan</h3>
              <p className="mt-2 text-sm text-slate-500">Coba ubah kata kunci pencarian atau filter yang Anda gunakan.</p>
              <button
                onClick={() => { setSearch(""); setFilters({ status: "", category_id: "", mine: "" }); }}
                className="mt-6 rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-200"
              >
                Reset Filter
              </button>
            </div>
          )}

          {reports.map((report) => (
            <Link
              key={report.id}
              href={`/reports/${report.id}`}
              className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E8E5DF] bg-white transition hover:-translate-y-1 hover:border-[#10B981]/50 hover:shadow-xl hover:shadow-emerald-900/5"
            >
              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-slate-600 transition group-hover:bg-[#10B981] group-hover:text-white">
                    {report.category_name || "Lainnya"}
                  </span>
                  <StatusBadge status={report.status} />
                </div>

                <h2 className="font-display mt-4 line-clamp-2 text-lg font-extrabold leading-snug text-[#0A0A0F] group-hover:text-[#10B981]">
                  {report.title}
                </h2>

                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                  {report.description}
                </p>
              </div>

              <div className="border-t border-[#F8F7F4] bg-slate-50/50 p-6 pt-4">
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#10B981] text-white">
                    <UserRound className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-xs font-bold text-[#0A0A0F]">{report.username || "Anonim"}</span>
                  <span className="ml-auto text-[10px] text-slate-400">{report.created_at || "Baru saja"}</span>
                </div>
                <div className="flex items-start gap-2 text-xs text-slate-500">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span className="line-clamp-2">{report.address || report.district || "Lokasi tersimpan pada peta"}</span>
                </div>
                {filters.mine === "1" && (
                  <div className="mt-4 flex gap-2">
                    <button
                      className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-50"
                      onClick={(e) => { e.preventDefault(); deleteReport(report.id); }}
                    >
                      Hapus Laporan
                    </button>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </section>
      </div>

      <CreateReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => fetchReports()}
      />
    </AppShell>
  );
}
