import Link from "next/link";
import Brand from "./Brand";

export default function PublicNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" aria-label="Beranda Sistem Pengaduan">
            <Brand />
          </Link>
          <div className="hidden items-center gap-7 text-sm font-semibold text-slate-700 md:flex">
            <Link className="transition hover:text-emerald-600" href="/home">Home</Link>
            <a className="transition hover:text-emerald-600" href="#layanan">Tentang Layanan</a>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm font-bold">
          <Link className="rounded-xl px-4 py-3 text-slate-950 transition hover:bg-slate-100" href="/login">
            Login
          </Link>
          <Link className="rounded-xl bg-slate-950 px-5 py-3 text-white transition hover:bg-emerald-700" href="/register">
            Daftar
          </Link>
        </div>
      </nav>
    </header>
  );
}
