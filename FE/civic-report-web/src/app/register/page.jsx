"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, UserPlus } from "lucide-react";
import Brand from "@/components/Brand";
import PublicNav from "@/components/PublicNav";
import { apiFetch } from "@/lib/api";
import { saveSession } from "@/lib/session";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload = await apiFetch("/auth/register", { method: "POST", body: form });
      saveSession(payload.data);
      router.replace("/home");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap'); .font-display{font-family:'Syne',sans-serif;}`}</style>
      <PublicNav />
      <main className="mx-auto grid min-h-[calc(100vh-68px)] max-w-6xl items-center gap-10 px-6 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">

        {/* Left panel */}
        <section className="relative hidden overflow-hidden rounded-3xl bg-[#10B981] p-12 text-white lg:block" style={{ minHeight: 600 }}>
          <div className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-white opacity-5 blur-[80px]" />
          <div className="relative">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
              <UserPlus className="h-7 w-7" />
            </div>
            <h1 className="font-display mt-14 text-4xl font-extrabold leading-tight">
              Bergabung<br />Bersama Kami
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-emerald-100">
              Daftarkan diri Anda untuk mulai menyampaikan pengaduan dan berkontribusi membangun daerah yang lebih baik.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-3">
              {[
                { val: "1,247+", label: "Laporan Masuk" },
                { val: "87%", label: "Ditindaklanjuti" },
                { val: "48j", label: "Rata-rata Respons" },
                { val: "24/7", label: "Online" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl bg-white/10 p-4">
                  <p className="font-display text-2xl font-extrabold">{s.val}</p>
                  <p className="mt-0.5 text-xs text-emerald-200">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right panel */}
        <section className="rounded-3xl border border-[#E8E5DF] bg-white p-8 shadow-sm sm:p-10">
          <div className="mb-6 lg:hidden"><Brand /></div>
          <h2 className="font-display text-3xl font-extrabold text-[#0A0A0F]">Daftar Akun</h2>
          <p className="mt-2 text-sm text-slate-500">Buat akun baru untuk menggunakan layanan.</p>

          {error && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <p className="text-sm font-medium text-rose-700">{error}</p>
            </div>
          )}

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            {[
              { label: "Nama Lengkap", key: "username", type: "text", placeholder: "Masukkan nama lengkap" },
              { label: "Email", key: "email", type: "email", placeholder: "nama@email.com" },
              { label: "Nomor Telepon", key: "phone", type: "text", placeholder: "08xxxxxxxxxx" },
            ].map((f) => (
              <div key={f.key}>
                <label className="mb-2 block text-sm font-semibold text-[#0A0A0F]">{f.label}</label>
                <input
                  className="w-full rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] px-4 py-3.5 text-sm outline-none transition focus:border-[#10B981] focus:bg-white focus:ring-2 focus:ring-[#10B981]/10"
                  type={f.type}
                  value={form[f.key]}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  required={f.key !== "phone"}
                />
              </div>
            ))}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#0A0A0F]">Password</label>
              <input
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] px-4 py-3.5 text-sm outline-none transition focus:border-[#10B981] focus:bg-white focus:ring-2 focus:ring-[#10B981]/10"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Minimal 6 karakter"
                minLength={6}
                required
              />
            </div>

            <button
              className="mt-2 w-full rounded-xl bg-[#0A0A0F] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#10B981] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4" strokeDashoffset="10"/></svg>
                  Memproses...
                </span>
              ) : "Daftar"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Sudah punya akun?{" "}
            <Link className="font-semibold text-[#10B981] underline-offset-2 hover:underline" href="/login">
              Login
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
