"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { getStoredSession, saveSession, roleLabel } from "@/lib/session";

function initialSession() { return getStoredSession(); }
function initialForm() {
  const cur = getStoredSession();
  return { username: cur?.user?.username || "", phone: cur?.user?.phone || "", password: "" };
}

export default function ProfilePage() {
  const [session, setSession] = useState(initialSession);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!session?.token) return;
    setLoading(true); setError(""); setMessage("");
    try {
      const body = { username: form.username, phone: form.phone };
      if (form.password) body.password = form.password;
      const payload = await apiFetch("/auth/me", { method: "PUT", token: session.token, body });
      const nextSession = { ...session, user: payload.data.user };
      saveSession(nextSession); setSession(nextSession);
      setForm((cur) => ({ ...cur, password: "" }));
      setMessage("Profil berhasil diperbarui.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const inputCls = "mt-2 w-full rounded-xl border border-[#E8E5DF] bg-[#F8F7F4] px-4 py-3 text-sm text-[#0A0A0F] outline-none transition focus:border-[#10B981] focus:bg-white focus:ring-2 focus:ring-[#10B981]/10";

  return (
    <AppShell>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap'); .font-display{font-family:'Syne',sans-serif;}`}</style>
      <div className="mx-auto max-w-2xl" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <section className="rounded-2xl border border-[#E8E5DF] bg-white p-7 shadow-sm lg:p-9">

          {/* Profile header */}
          {session?.user && (
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-[#10B981] text-2xl font-bold text-white shadow-lg">
                {session.user.username?.[0]?.toUpperCase() || "U"}
              </div>
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#0A0A0F]">{session.user.username}</h1>
                <p className="mt-0.5 text-sm text-slate-500">{session.user.email}</p>
                <span className="mt-1.5 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-[#10B981]">
                  {roleLabel(session.user.role)}
                </span>
              </div>
            </div>
          )}

          <div className="my-6 border-t border-[#E8E5DF]" />

          <h2 className="font-display text-lg font-extrabold text-[#0A0A0F]">Edit Profil</h2>
          <p className="mt-1 text-sm text-slate-500">Perbarui nama, nomor telepon, atau password akun Anda.</p>

          {message && (
            <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> {message}
            </div>
          )}
          {error && (
            <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              <AlertTriangle className="h-4 w-4 shrink-0" /> {error}
            </div>
          )}

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-semibold text-[#0A0A0F]">Nama Lengkap</label>
              <input className={inputCls} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#0A0A0F]">Nomor Telepon</label>
              <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="08xxxxxxxxxx" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#0A0A0F]">Password Baru</label>
              <input
                className={inputCls} type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Kosongkan jika tidak ingin mengubah"
              />
            </div>
            <div className="pt-2">
              <button
                className="rounded-xl bg-[#10B981] px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4" strokeDashoffset="10"/></svg>
                    Menyimpan...
                  </span>
                ) : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </AppShell>
  );
}
