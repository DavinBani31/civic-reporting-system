import "./globals.css";

export const metadata = {
  title: "Sistem Pengaduan Masyarakat",
  description: "Platform pengaduan masyarakat berbasis web dan mobile.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full bg-white text-slate-950">{children}</body>
    </html>
  );
}
