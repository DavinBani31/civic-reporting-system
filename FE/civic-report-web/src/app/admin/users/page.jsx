"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Users } from "lucide-react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { getStoredSession, roleLabel } from "@/lib/session";

const roles = ["user", "admin", "super_admin"];
const statuses = ["active", "inactive"];

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const session = getStoredSession();
    if (!session?.token) return;
    apiFetch("/users", { token: session.token })
      .then((p) => setUsers(p.data.users || []))
      .catch((err) => setError(err.message));
  }, []);

  async function updateUser(userId, patch) {
    const session = getStoredSession();
    if (!session?.token) return;
    try {
      const payload = await apiFetch(`/users/${userId}`, { method: "PUT", token: session.token, body: patch });
      setUsers((cur) => cur.map((u) => (u.id === userId ? { ...u, ...payload.data.user } : u)));
      setMessage("Data user berhasil diperbarui.");
      setError("");
    } catch (err) {
      setError(err.message);
      setMessage("");
    }
  }

  async function deleteUser(userId) {
    const session = getStoredSession();
    if (!session?.token) return;
    if (!window.confirm("Hapus user ini? Semua laporan user juga ikut terhapus.")) return;
    try {
      await apiFetch(`/users/${userId}`, { method: "DELETE", token: session.token });
      setUsers((cur) => cur.filter((u) => u.id !== userId));
      setMessage("User berhasil dihapus.");
      setError("");
    } catch (err) {
      setError(err.message);
      setMessage("");
    }
  }

  const selectCls = "rounded-xl border border-[#E8E5DF] bg-white px-3 py-2 text-sm font-medium text-[#0A0A0F] outline-none transition focus:border-[#10B981]";

  return (
    <AppShell allowedRoles={["super_admin"]}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap'); .font-display{font-family:'Syne',sans-serif;}`}</style>
      <div className="space-y-5" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <section className="rounded-2xl border border-[#E8E5DF] bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-extrabold text-[#0A0A0F]">Manajemen User</h1>
              <p className="mt-1 text-sm text-slate-500">Khusus super admin untuk mengatur role dan status akun.</p>
            </div>
            <span className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600">Super Admin</span>
          </div>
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
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-[#E8E5DF] bg-[#F8F7F4]">
                <tr>
                  {["User", "Role", "Status", "Aksi"].map((h) => (
                    <th key={h} className="px-5 py-4 text-left text-[10px] font-bold uppercase tracking-widest text-slate-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE8]">
                {users.length === 0 && (
                  <tr>
                    <td className="px-5 py-8 text-center text-sm text-slate-500" colSpan={4}>
                      <Users className="mx-auto h-9 w-9 text-slate-300" />
                      <p className="mt-2">Belum ada user.</p>
                    </td>
                  </tr>
                )}
                {users.map((user) => (
                  <tr key={user.id} className="transition hover:bg-[#F8F7F4]">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-200 to-emerald-400 text-sm font-bold text-white">
                          {user.username?.[0]?.toUpperCase() || "U"}
                        </div>
                        <div>
                          <p className="font-semibold text-[#0A0A0F]">{user.username}</p>
                          <p className="text-xs text-slate-400">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <select className={selectCls} value={user.role} onChange={(e) => updateUser(user.id, { role: e.target.value })}>
                        {roles.map((r) => <option key={r} value={r}>{roleLabel(r)}</option>)}
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <select className={selectCls} value={user.status} onChange={(e) => updateUser(user.id, { status: e.target.value })}>
                        {statuses.map((s) => <option key={s} value={s}>{s === "active" ? "Aktif" : "Nonaktif"}</option>)}
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      <button
                        className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
                        onClick={() => deleteUser(user.id)}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {users.length > 0 && (
            <div className="border-t border-[#E8E5DF] bg-[#F8F7F4] px-5 py-3 text-xs text-slate-400">
              {users.length} user terdaftar
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
