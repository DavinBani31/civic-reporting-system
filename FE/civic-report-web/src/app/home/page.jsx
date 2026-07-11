"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, Camera, Leaf, MapPin, MessageCircle, ThumbsUp, UserRound } from "lucide-react";
import AppShell from "@/components/AppShell";
import StatusBadge from "@/components/StatusBadge";
import CreateReportModal from "@/components/CreateReportModal";
import { apiFetch, resolveAssetUrl } from "@/lib/api";
import { getStoredSession } from "@/lib/session";

function initials(name) {
  if (!name) return "U";
  return name.slice(0, 2).toUpperCase();
}

export default function HomePage() {
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [publicReports, setPublicReports] = useState([]);
  const [userName, setUserName] = useState("Warga");
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchDashboardData = () => {
    const session = getStoredSession();
    if (!session?.token) return;
    Promise.all([
      apiFetch("/stats"),
      apiFetch("/reports?mine=1&limit=4", { token: session.token }),
      apiFetch("/reports", { token: session.token }),
    ])
      .then(([statsPayload, reportsPayload, publicPayload]) => {
        setUserName(session.user?.username || "Warga");
        setStats(statsPayload.data);
        setReports(reportsPayload.data.reports || []);
        setPublicReports(publicPayload.data.reports || []);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalReports = stats?.reports?.total_reports ?? 0;
  const activeReports = (stats?.reports?.pending_reports ?? 0) + (stats?.reports?.in_review_reports ?? 0);
  const finishedReports = (stats?.reports?.approved_reports ?? 0) + (stats?.reports?.resolved_reports ?? 0);

  return (
    <AppShell>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap'); .font-display{font-family:'Syne',sans-serif;}`}</style>
      <div className="mx-auto max-w-6xl" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="flex flex-col gap-6">
            <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5 shadow-sm">
              <div className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600 shadow-inner">
                  {initials(userName)}
                </div>
                <div className="flex-1">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="w-full rounded-2xl border border-[#E8E5DF] bg-[#F8F7F4] px-4 py-3.5 text-left text-sm text-slate-500 transition hover:border-[#10B981] hover:bg-white"
                  >
                    Ada masalah fasilitas umum di sekitarmu, {userName}?
                  </button>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex gap-2">
                      <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-[#10B981]">
                        <Camera className="h-4 w-4" /> Foto
                      </button>
                      <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-[#10B981]">
                        <MapPin className="h-4 w-4" /> Lokasi
                      </button>
                    </div>
                    <button
                      onClick={() => setIsModalOpen(true)}
                      className="rounded-full bg-[#10B981] px-5 py-2 text-sm font-bold text-white shadow-sm shadow-emerald-700/20 transition hover:bg-emerald-600 active:scale-95"
                    >
                      Lapor!
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 px-2">
              <h2 className="font-display text-lg font-extrabold text-[#0A0A0F]">Laporan Terbaru</h2>
              <div className="h-px flex-1 bg-[#E8E5DF]" />
            </div>

            <div className="flex flex-col gap-4">
              {publicReports.length > 0 ? (
                publicReports.map((report) => (
                  <article key={report.id} className="rounded-2xl border border-[#E8E5DF] bg-white p-5 shadow-sm transition hover:shadow-md">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                          {initials(report.username)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#0A0A0F]">{report.username || "Pelapor Anonim"}</p>
                          <p className="text-[11px] font-medium text-slate-500">{report.created_at || "Baru saja"}</p>
                        </div>
                      </div>
                      <StatusBadge status={report.status} />
                    </div>

                    <div className="mt-4">
                      <h3 className="text-base font-bold leading-snug text-[#0A0A0F]">{report.title}</h3>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{report.description}</p>
                    </div>

                    {report.image_url && (
                      <div className="mt-4 overflow-hidden rounded-xl border border-[#E8E5DF]">
                        <img src={resolveAssetUrl(report.image_url)} alt={report.title} className="max-h-[400px] w-full object-cover" />
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-[#10B981]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                        {report.category_name || "Pengaduan"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <MapPin className="h-3.5 w-3.5" /> {report.address || report.district || "Lokasi terlampir"}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E8E5DF] pt-4">
                      <div className="flex gap-4 text-sm font-medium text-slate-500">
                        <button className="flex items-center gap-1.5 transition hover:text-[#10B981]">
                          <ThumbsUp className="h-5 w-5" /> Dukung
                        </button>
                        <button className="flex items-center gap-1.5 transition hover:text-blue-500">
                          <MessageCircle className="h-5 w-5" /> Komentar
                        </button>
                      </div>
                      <Link href={`/reports/${report.id}`} className="rounded-full bg-[#0A0A0F] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#10B981]">
                        Detail Laporan
                      </Link>
                    </div>
                  </article>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[#E8E5DF] bg-white p-10 text-center">
                  <Leaf className="mx-auto h-10 w-10 text-emerald-500" />
                  <p className="mt-4 text-base font-bold text-[#0A0A0F]">Belum ada laporan di sekitarmu</p>
                  <p className="mt-1 text-sm text-slate-500">Jadilah yang pertama melaporkan masalah di lingkunganmu.</p>
                </div>
              )}
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-24 space-y-6">
              <div className="overflow-hidden rounded-2xl border border-[#E8E5DF] bg-white shadow-sm">
                <div className="h-16 bg-gradient-to-r from-emerald-400 to-[#10B981]" />
                <div className="px-5 pb-5">
                  <div className="-mt-8 mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-white bg-slate-100 text-slate-600 shadow-sm">
                    <UserRound className="h-8 w-8" />
                  </div>
                  <p className="font-display text-lg font-extrabold text-[#0A0A0F]">{userName}</p>
                  <p className="text-xs font-medium text-slate-500">Warga Aktif</p>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    {[
                      { val: totalReports, label: "Total", bg: "bg-emerald-50", text: "text-[#10B981]" },
                      { val: activeReports, label: "Proses", bg: "bg-amber-50", text: "text-amber-600" },
                      { val: finishedReports, label: "Selesai", bg: "bg-emerald-50", text: "text-emerald-600" },
                    ].map((s) => (
                      <div key={s.label} className={`${s.bg} rounded-xl p-2.5 text-center`}>
                        <p className={`font-display text-lg font-extrabold ${s.text}`}>{s.val}</p>
                        <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">{s.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E8E5DF] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-extrabold text-[#0A0A0F]">Laporan Saya</h2>
                  <Link href="/reports?mine=1" className="text-xs font-bold text-[#10B981] hover:underline">Semua</Link>
                </div>
                <div className="mt-4 space-y-3">
                  {reports.length > 0 ? (
                    reports.slice(0, 3).map((report) => (
                      <Link key={report.id} href={`/reports/${report.id}`} className="group block rounded-xl border border-[#E8E5DF] p-3 transition hover:border-[#10B981]/30 hover:bg-emerald-50/50">
                        <div className="flex items-center justify-between gap-2">
                          <p className="line-clamp-1 text-xs font-bold text-[#0A0A0F] group-hover:text-[#10B981]">{report.title}</p>
                          <div className="shrink-0"><StatusBadge status={report.status} /></div>
                        </div>
                        <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">{report.created_at}</p>
                      </Link>
                    ))
                  ) : (
                    <p className="text-xs text-slate-500">Belum ada laporan dari kamu.</p>
                  )}
                </div>
              </div>

              <div className="px-2 text-[11px] font-medium leading-relaxed text-slate-400">
                <Link href="#" className="hover:underline">Tentang</Link> | <Link href="#" className="hover:underline">Bantuan</Link> | <Link href="#" className="hover:underline">Privasi</Link> | <Link href="#" className="hover:underline">Syarat</Link>
                <p className="mt-1">Copyright {new Date().getFullYear()} Sistem Pengaduan</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CreateReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          fetchDashboardData();
        }}
      />
    </AppShell>
  );
}
