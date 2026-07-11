"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import Brand from "@/components/Brand";
import PublicNav from "@/components/PublicNav";
import { apiFetch } from "@/lib/api";
import { saveSession } from "@/lib/session";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload = await apiFetch("/auth/login", { method: "POST", body: form });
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
        <section className="relative hidden overflow-hidden rounded-3xl bg-[#0A0A0F] p-12 text-white lg:block" style={{ minHeight: 560 }}>
          <div className="pointer-events-none absolute -top-32 -left-24 h-[400px] w-[400px] rounded-full bg-[#10B981] opacity-20 blur-[100px]" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full bg-[#7C3AED] opacity-10 blur-[80px]" />
          <div className="relative">
            <Brand dark />
            <h1 className="font-display mt-16 text-4xl font-extrabold leading-tight">
              Selamat Datang<br />Kembali
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
              Masuk untuk memantau laporan, memberi komentar, dan melihat perkembangan tindak lanjut dari petugas.
            </p>
            <div className="mt-10 flex flex-col gap-3">
              {["Akun aman & terenkripsi", "Status laporan real-time", "Respons admin langsung"].map((f) => (
                <div key={f} className="flex items-center gap-3 text-sm text-slate-400">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#10B981]/20 text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </span>
                  {f}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right panel */}
        <section className="rounded-3xl border border-[#E8E5DF] bg-white p-8 shadow-sm sm:p-10">
          <h2 className="font-display text-3xl font-extrabold text-[#0A0A0F]">Login Akun</h2>
          <p className="mt-2 text-sm text-slate-500">Gunakan email dan password yang sudah terdaftar.</p>

          {error && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <p className="text-sm font-medium text-rose-700">{error}</p>
            </div>
          )}

          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#0A0A0F]">Email</label>
              <input
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] px-4 py-3.5 text-sm text-[#0A0A0F] outline-none transition focus:border-[#10B981] focus:bg-white focus:ring-2 focus:ring-[#10B981]/10"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nama@email.com"
                required
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#0A0A0F]">Password</label>
              <input
                className="w-full rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] px-4 py-3.5 text-sm text-[#0A0A0F] outline-none transition focus:border-[#10B981] focus:bg-white focus:ring-2 focus:ring-[#10B981]/10"
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="********"
                required
              />
            </div>
            <button
              className="w-full rounded-xl bg-[#0A0A0F] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#10B981] disabled:cursor-not-allowed disabled:opacity-50"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4" strokeDashoffset="10"/></svg>
                  Memproses...
                </span>
              ) : "Login"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Belum punya akun?{" "}
            <Link className="font-semibold text-[#10B981] underline-offset-2 hover:underline" href="/register">
              Daftar sekarang
            </Link>
          </p>
        </section>
      </main>
    </div>
  );
}
