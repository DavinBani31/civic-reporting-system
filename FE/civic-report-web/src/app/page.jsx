"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BarChart3, CheckCircle2, ClipboardList, FileText, LockKeyhole, MapPin } from "lucide-react";
import PublicNav from "@/components/PublicNav";
import StatCard from "@/components/StatCard";
import ReportMap from "@/components/ReportMap";
import { apiFetch } from "@/lib/api";

export default function LandingPage() {
  const [stats, setStats] = useState({ total_reports: 1247, approved_reports: 1089, pending_reports: 158 });
  const [mapReports, setMapReports] = useState([]);

  useEffect(() => {
    apiFetch("/stats")
      .then((payload) => setStats(payload.data.reports))
      .catch(() => {});
    apiFetch("/reports/map")
      .then((payload) => setMapReports(payload.data.reports || []))
      .catch(() => {});
  }, []);

  const features = [
    { Icon: LockKeyhole, label: "Akun aman & terenkripsi" },
    { Icon: MapPin, label: "Koordinat GPS akurat" },
    { Icon: BarChart3, label: "Status real-time" },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#0D0D0D]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap');
        .font-display { font-family: 'Syne', sans-serif; }
        .hero-grain::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none;
          border-radius: inherit;
        }
        .stat-hover { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .stat-hover:hover { transform: translateY(-3px); box-shadow: 0 12px 40px rgba(0,0,0,0.12); }
        .step-card { transition: transform 0.2s ease, border-color 0.2s ease; }
        .step-card:hover { transform: translateY(-4px); border-color: #10B981; }
        .cta-btn { transition: all 0.2s ease; }
        .cta-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(16,185,129,0.35); }
      `}</style>

      <PublicNav />

      <main>
        <section className="hero-grain relative overflow-hidden bg-[#0A0A0F] text-white">
          <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(16,185,129,0.12),transparent_36%,rgba(37,99,235,0.10))]" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-emerald-300 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Layanan Pengaduan Digital
              </span>
              <h1 className="font-display mt-6 text-5xl font-extrabold leading-[1.08] tracking-normal sm:text-6xl lg:text-[64px]">
                Laporan warga<br />
                <span className="text-[#34D399]">lebih cepat</span><br />
                dan transparan.
              </h1>
              <p className="mt-6 max-w-lg text-base leading-7 text-slate-400">
                Sampaikan aspirasi dan keluhan dengan lampiran, titik lokasi, serta status tindak lanjut yang jelas untuk setiap laporan.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/reports/new"
                  className="cta-btn inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-700/30"
                >
                  Buat Pengaduan
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
                >
                  Daftar Akun
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap gap-3">
                {features.map(({ Icon, label }) => (
                  <div key={label} className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-300">
                    <Icon className="h-4 w-4 text-emerald-300" /> {label}
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 shadow-2xl backdrop-blur">
                <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#0D0D14] p-5 sm:grid-cols-[1fr_0.8fr]">
                  <div className="flex flex-col justify-between rounded-2xl bg-white p-5 text-[#0A0A0F] shadow-xl">
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#10B981] text-white">
                        <MapPin className="h-6 w-6" />
                      </div>
                      <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Live
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-widest text-[#10B981]">Titik laporan</p>
                      <h2 className="font-display mt-2 text-2xl font-extrabold">Jalan Rusak</h2>
                      <p className="mt-2 text-xs leading-5 text-slate-500">Koordinat tersimpan untuk memudahkan admin memantau area laporan.</p>
                    </div>
                  </div>
                  <div className="grid gap-4">
                    <div className="flex flex-col justify-between rounded-2xl bg-[#10B981] p-4 text-white">
                      <FileText className="h-7 w-7" />
                      <div>
                        <p className="text-xs font-semibold text-emerald-200">Laporan masuk</p>
                        <p className="font-display mt-1 text-3xl font-extrabold">1,247</p>
                      </div>
                    </div>
                    <div className="flex flex-col justify-between rounded-2xl bg-emerald-500 p-4 text-white">
                      <CheckCircle2 className="h-7 w-7" />
                      <div>
                        <p className="text-xs font-semibold text-emerald-100">Ditindaklanjuti</p>
                        <p className="font-display mt-1 text-3xl font-extrabold">1,089</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-[#E8E5DF] bg-white px-6 py-14 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <h2 className="font-display text-2xl font-extrabold text-[#0A0A0F]">Statistik Pengaduan</h2>
              <p className="mt-2 text-sm text-slate-500">Transparansi pengelolaan pengaduan masyarakat</p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              <StatCard label="Total Pengaduan" value={stats.total_reports ?? 0} tone="emerald" />
              <StatCard label="Telah Ditindaklanjuti" value={(stats.approved_reports ?? 0) + (stats.resolved_reports ?? 0)} tone="emerald" />
              <StatCard label="Sedang Diproses" value={(stats.pending_reports ?? 0) + (stats.in_review_reports ?? 0)} tone="amber" />
            </div>
          </div>
        </section>

        <section id="layanan" className="bg-[#F8F7F4] px-6 py-16 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <h2 className="font-display text-2xl font-extrabold text-[#0A0A0F]">Cara Menggunakan Layanan</h2>
              <p className="mt-2 text-sm text-slate-500">Proses pengaduan yang mudah dan efisien</p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-4">
              {[
                { num: "01", title: "Daftar Akun", desc: "Buat akun dengan data diri yang valid." },
                { num: "02", title: "Buat Pengaduan", desc: "Isi formulir dengan lampiran dan titik lokasi." },
                { num: "03", title: "Verifikasi", desc: "Tim kami akan memeriksa laporan Anda." },
                { num: "04", title: "Tindak Lanjut", desc: "Pantau status dan balasan dari petugas." },
              ].map((item) => (
                <div key={item.num} className="step-card rounded-2xl border border-[#E8E5DF] bg-white p-6">
                  <span className="font-display text-4xl font-extrabold text-[#E8E5DF]">{item.num}</span>
                  <h3 className="mt-4 text-sm font-bold text-[#0A0A0F]">{item.title}</h3>
                  <p className="mt-2 text-xs leading-5 text-slate-500">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white px-6 py-16 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="flex flex-col justify-center">
              <span className="text-xs font-bold uppercase tracking-widest text-[#10B981]">Peta Interaktif</span>
              <h2 className="font-display mt-3 text-3xl font-extrabold leading-tight text-[#0A0A0F]">Pantau Titik Pengaduan</h2>
              <p className="mt-4 max-w-sm text-sm leading-7 text-slate-600">
                Setiap laporan menyimpan koordinat agar admin dapat melihat persebaran masalah publik berbasis OpenStreetMap.
              </p>
              <Link href="/home" className="cta-btn mt-8 inline-flex w-fit items-center gap-2 rounded-xl bg-[#0A0A0F] px-5 py-3 text-sm font-semibold text-white">
                Masuk Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#E8E5DF] shadow-sm">
              <ReportMap reports={mapReports} />
            </div>
          </div>
        </section>

        <section className="bg-[#F8F7F4] px-6 py-12 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="relative overflow-hidden rounded-3xl bg-[#0A0A0F] px-8 py-14 text-center text-white">
              <ClipboardList className="mx-auto h-10 w-10 text-emerald-300" />
              <h2 className="font-display relative mt-4 text-3xl font-extrabold">Siap Menyampaikan Aspirasi?</h2>
              <p className="relative mx-auto mt-3 max-w-lg text-sm leading-7 text-slate-400">
                Bergabunglah dengan ribuan masyarakat yang telah menggunakan layanan kami untuk membangun daerah yang lebih baik.
              </p>
              <Link href="/register" className="cta-btn relative mt-8 inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-700/30">
                Daftar Sekarang
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#0A0A0F] px-6 py-10 text-white lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          <div>
            <span className="font-display text-lg font-extrabold">Sistem Pengaduan Masyarakat</span>
            <p className="mt-3 text-sm leading-6 text-slate-400">Platform pengaduan masyarakat terintegrasi dan transparan.</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Kontak</p>
            <p className="mt-3 text-sm leading-6 text-slate-400">pengaduan@pemda.go.id<br />021-1234-5678</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Jam Layanan</p>
            <p className="mt-3 text-sm leading-6 text-slate-400">Senin - Jumat: 08.00 - 16.00 WIB<br />Online: 24 jam</p>
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-6 text-xs text-slate-600">
          Copyright {new Date().getFullYear()} Sistem Pengaduan Masyarakat. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
