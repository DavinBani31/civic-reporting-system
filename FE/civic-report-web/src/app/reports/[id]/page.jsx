"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertTriangle, Compass, ExternalLink, Landmark, MapPin, MessageCircle, Send, ShieldCheck, Siren, UserRound } from "lucide-react";
import AppShell from "@/components/AppShell";
import ReportMap from "@/components/ReportMap";
import StatusBadge from "@/components/StatusBadge";
import { apiFetch, resolveAssetUrl } from "@/lib/api";
import { getStoredSession } from "@/lib/session";

function getInitials(name) {
  if (!name) return "U";
  return name.substring(0, 2).toUpperCase();
}

export default function ReportDetailPage() {
  const params = useParams();
  const [report, setReport] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const session = getStoredSession();
    if (!session?.token || !params?.id) return;
    apiFetch(`/reports/${params.id}`, { token: session.token })
      .then((p) => { setReport(p.data.report); setComments(p.data.comments || []); })
      .catch((err) => setError(err.message));
  }, [params?.id]);

  async function submitComment(event) {
    event.preventDefault();
    const session = getStoredSession();
    if (!session?.token || !commentText.trim()) return;
    try {
      const payload = await apiFetch(`/reports/${params.id}/comments`, {
        method: "POST",
        token: session.token,
        body: { comment_text: commentText },
      });
      setComments((cur) => [...cur, payload.data.comment]);
      setCommentText("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <AppShell>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap'); .font-display{font-family:'Syne',sans-serif;}`}</style>
      <div className="mx-auto max-w-5xl" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {error && (
          <div className="mb-6 flex items-center gap-2 rounded-2xl border border-rose-100 bg-rose-50 px-5 py-4 text-sm font-bold text-rose-700 shadow-sm">
            <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        {!report && (
          <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-[#E8E5DF] bg-white p-20 text-sm text-slate-500 shadow-sm">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-[#10B981]" />
            <p className="font-bold">Memuat detail laporan secara utuh...</p>
          </div>
        )}

        {report && (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <section className="flex flex-col gap-6">
              <article className="overflow-hidden rounded-3xl border border-[#E8E5DF] bg-white shadow-sm">
                {report.image_url && (
                  <div className="relative h-64 w-full bg-slate-900 sm:h-80 md:h-96">
                    <img
                      className="absolute inset-0 h-full w-full object-cover opacity-90 transition hover:opacity-100"
                      src={resolveAssetUrl(report.image_url)}
                      alt={report.title}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  </div>
                )}

                <div className="p-6 md:p-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-[#10B981]">
                      <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                      {report.category_name || "Tanpa Kategori"}
                    </span>
                    <StatusBadge status={report.status} />
                  </div>

                  <h1 className="font-display mt-5 text-3xl font-extrabold leading-tight text-[#0A0A0F] md:text-4xl">
                    {report.title}
                  </h1>

                  <div className="mt-6 flex items-center gap-3 border-y border-[#F8F7F4] py-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-[#10B981] text-lg font-bold text-white shadow-inner">
                      {getInitials(report.username)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#0A0A0F]">{report.username || "Warga Anonim"}</p>
                      <p className="text-xs font-medium text-slate-500">{report.created_at || "Baru saja"}</p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <h3 className="font-display text-sm font-extrabold text-[#0A0A0F]">Deskripsi Lengkap</h3>
                    <p className="mt-3 whitespace-pre-wrap text-base leading-8 text-slate-700">
                      {report.description}
                    </p>
                  </div>

                  {report.admin_response && (
                    <div className="relative mt-8 overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                      <ShieldCheck className="absolute -right-4 -top-4 h-20 w-20 text-emerald-700 opacity-10" />
                      <div className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-[#10B981]">
                        <ShieldCheck className="h-4 w-4" /> Tanggapan Resmi Pemerintah
                      </div>
                      <p className="mt-3 whitespace-pre-wrap text-base leading-relaxed text-emerald-900">
                        {report.admin_response}
                      </p>
                    </div>
                  )}
                </div>
              </article>

              <section className="rounded-3xl border border-[#E8E5DF] bg-white p-6 shadow-sm md:p-8">
                <h2 className="font-display flex items-center gap-2 text-2xl font-extrabold text-[#0A0A0F]">
                  Ruang Diskusi
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#10B981] text-sm font-bold text-white">
                    {comments.length}
                  </span>
                </h2>

                <div className="mt-8 space-y-6">
                  {comments.length === 0 && (
                    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#E8E5DF] py-12 text-center text-slate-500">
                      <MessageCircle className="h-10 w-10 text-slate-300" />
                      <p className="font-bold text-[#0A0A0F]">Belum ada diskusi</p>
                      <p className="text-xs">Jadilah yang pertama memberikan tanggapan.</p>
                    </div>
                  )}

                  {comments.map((comment) => {
                    const isAdmin = comment.role === "admin" || comment.role === "super_admin";
                    return (
                      <div key={comment.id} className="flex gap-4">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white ${isAdmin ? "bg-amber-500" : "bg-slate-300"}`}>
                          {getInitials(comment.username)}
                        </div>
                        <div className="flex-1">
                          <div className={`relative rounded-2xl p-4 ${isAdmin ? "rounded-tl-none border border-amber-100 bg-amber-50" : "rounded-tl-none bg-[#F8F7F4]"}`}>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-bold text-[#0A0A0F]">{comment.username || "User"}</p>
                              {isAdmin && <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[9px] font-extrabold uppercase text-white">Petugas</span>}
                            </div>
                            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{comment.comment_text}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form className="mt-8 flex gap-4 border-t border-[#E8E5DF] pt-6" onSubmit={submitComment}>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <UserRound className="h-5 w-5" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <textarea
                      className="min-h-[100px] w-full rounded-2xl border border-[#E8E5DF] bg-[#F8F7F4] px-5 py-4 text-sm leading-relaxed text-[#0A0A0F] outline-none transition focus:border-[#10B981] focus:bg-white focus:ring-2 focus:ring-[#10B981]/10"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Tuliskan komentar, pertanyaan, atau update terkait laporan ini..."
                      required
                    />
                    <div className="flex justify-end">
                      <button className="flex items-center gap-2 rounded-xl bg-[#10B981] px-6 py-3 text-sm font-bold text-white shadow-sm shadow-emerald-700/20 transition hover:-translate-y-0.5 hover:bg-emerald-600 active:translate-y-0">
                        Kirim Balasan <Send className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </form>
              </section>
            </section>

            <aside className="flex flex-col gap-6">
              <div className="rounded-3xl border border-[#E8E5DF] bg-white p-6 shadow-sm">
                <h3 className="font-display text-lg font-extrabold text-[#0A0A0F]">Detail Informasi</h3>
                <div className="mt-4 space-y-4">
                  {[
                    { Icon: MapPin, label: "Alamat / Jalan", val: report.address || "Tidak disebutkan" },
                    { Icon: Landmark, label: "Kecamatan", val: report.district || "Tidak disebutkan" },
                    { Icon: Siren, label: "Tingkat Prioritas", val: report.priority === "high" ? "Tinggi" : report.priority === "normal" ? "Normal" : "Rendah" },
                  ].map(({ Icon, label, val }) => (
                    <div key={label} className="flex items-start gap-3 rounded-2xl bg-[#F8F7F4] p-3.5">
                      <Icon className="mt-0.5 h-5 w-5 text-[#10B981]" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</p>
                        <p className="mt-0.5 text-sm font-bold capitalize text-[#0A0A0F]">{val}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-[#E8E5DF] bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-display text-lg font-extrabold text-[#0A0A0F]">Titik Lokasi</h3>
                  {report.latitude && report.longitude && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${report.latitude},${report.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-[#10B981] hover:underline"
                    >
                      Buka Map <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                {report.latitude && report.longitude ? (
                  <div className="overflow-hidden rounded-2xl border border-[#E8E5DF]">
                    <ReportMap reports={[report]} value={{ latitude: report.latitude, longitude: report.longitude }} />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#E8E5DF] bg-[#F8F7F4] py-8 text-center text-slate-500">
                    <Compass className="h-8 w-8 text-slate-300" />
                    <p className="text-xs font-semibold">Pelapor tidak melampirkan titik koordinat GPS.</p>
                  </div>
                )}
                {report.latitude && (
                  <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 font-mono text-[10px] font-bold text-[#10B981]">
                    LAT: {Number(report.latitude).toFixed(5)} | LNG: {Number(report.longitude).toFixed(5)}
                  </div>
                )}
              </div>
            </aside>
          </div>
        )}
      </div>
    </AppShell>
  );
}
