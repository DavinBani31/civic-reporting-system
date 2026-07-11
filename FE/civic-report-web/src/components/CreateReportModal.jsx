"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, MapPin, X } from "lucide-react";
import ReportMap from "@/components/ReportMap";
import { apiFetch, fileToDataUrl } from "@/lib/api";
import { getStoredSession } from "@/lib/session";

const initialForm = { title: "", description: "", category_id: "", priority: "normal", address: "", district: "", latitude: "", longitude: "" };

export default function CreateReportModal({ isOpen, onClose, onSuccess }) {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    apiFetch("/categories")
      .then((p) => setCategories(p.data.categories || []))
      .catch(() => {});
    queueMicrotask(() => {
      setForm(initialForm);
      setImage(null);
      setError("");
    });
  }, [isOpen]);

  if (!isOpen) return null;

  function setLocation(location) {
    setForm((cur) => ({ ...cur, latitude: location.latitude, longitude: location.longitude }));
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setLocation({ latitude: Number(pos.coords.latitude.toFixed(6)), longitude: Number(pos.coords.longitude.toFixed(6)) });
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const session = getStoredSession();
    if (!session?.token) return;
    setLoading(true);
    setError("");

    try {
      const imageDataUrl = await fileToDataUrl(image);
      await apiFetch("/reports", {
        method: "POST",
        token: session.token,
        body: { ...form, category_id: form.category_id || null, latitude: form.latitude || null, longitude: form.longitude || null, image: imageDataUrl },
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const inputCls = "mt-2 w-full rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] px-4 py-3 text-sm text-[#0A0A0F] outline-none transition focus:border-[#10B981] focus:bg-white focus:ring-2 focus:ring-[#10B981]/10";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm sm:p-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div className="relative flex max-h-full w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E8E5DF] bg-white px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#0A0A0F]" style={{ fontFamily: "'Syne', sans-serif" }}>Buat Pengaduan</h2>
            <p className="mt-1 text-xs text-slate-500">Isi detail laporan, tambahkan gambar, dan pilih titik lokasi.</p>
          </div>
          <button onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900" aria-label="Tutup modal">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-2">
            <form id="report-form" onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#0A0A0F]">Judul Laporan <span className="text-rose-500">*</span></label>
                <input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Deskripsikan masalah secara singkat" required />
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#0A0A0F]">Deskripsi <span className="text-rose-500">*</span></label>
                <textarea className={`${inputCls} min-h-[100px] leading-6`} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Jelaskan masalah secara detail..." required />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-[#0A0A0F]">Kategori</label>
                  <select className={inputCls} value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
                    <option value="">Pilih kategori</option>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.category_name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#0A0A0F]">Prioritas</label>
                  <select className={inputCls} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    <option value="low">Rendah</option>
                    <option value="normal">Normal</option>
                    <option value="high">Tinggi</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#0A0A0F]">Gambar Laporan</label>
                <div className="mt-2 rounded-xl border-2 border-dashed border-[#E8E5DF] bg-[#F8F7F4] px-4 py-4 transition hover:border-[#10B981]/30">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setImage(e.target.files?.[0] || null)}
                    className="w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-[#0A0A0F] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                  />
                  {image && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-500">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> {image.name}
                    </p>
                  )}
                </div>
              </div>
            </form>

            <div className="flex flex-col space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#0A0A0F]">Lokasi (Alamat / Titik Koordinat)</label>
                <input className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Cth: Jl. Merdeka No. 1" />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-[#0A0A0F]">Latitude</label>
                  <input className={`${inputCls} font-mono`} value={form.latitude} onChange={(e) => setForm({ ...form, latitude: e.target.value })} placeholder="-6.xxxxx" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-[#0A0A0F]">Longitude</label>
                  <input className={`${inputCls} font-mono`} value={form.longitude} onChange={(e) => setForm({ ...form, longitude: e.target.value })} placeholder="106.xxxxx" />
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#0A0A0F]">Peta Interaktif</span>
                  <button onClick={useCurrentLocation} type="button" className="inline-flex items-center gap-1.5 text-xs font-bold text-[#10B981] hover:underline">
                    <MapPin className="h-3.5 w-3.5" /> Gunakan GPS Saya
                  </button>
                </div>
                <div className="h-64 shrink-0 overflow-hidden rounded-xl border border-[#E8E5DF]">
                  <ReportMap selectable value={{ latitude: form.latitude, longitude: form.longitude }} onChange={setLocation} />
                </div>
                {form.latitude && form.longitude && (
                  <p className="text-[10px] font-medium text-[#10B981]">Titik terpilih: {form.latitude}, {form.longitude}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#E8E5DF] bg-slate-50 px-6 py-4">
          <button onClick={onClose} type="button" className="rounded-xl px-5 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-200">
            Batal
          </button>
          <button
            type="submit"
            form="report-form"
            className="rounded-xl bg-[#10B981] px-6 py-2.5 text-sm font-bold text-white shadow-sm shadow-emerald-700/20 transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Mengirim..." : "Kirim Laporan"}
          </button>
        </div>
      </div>
    </div>
  );
}
