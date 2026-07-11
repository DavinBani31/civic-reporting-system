export const statusLabels: Record<string, string> = {
  pending: "Pending",
  in_review: "Diproses",
  approved: "Disetujui",
  rejected: "Ditolak",
  resolved: "Selesai",
};

export const priorityLabels: Record<string, string> = {
  low: "Rendah",
  normal: "Normal",
  high: "Tinggi",
};

export function getStatusStyle(status?: string) {
  switch (status) {
    case "pending":
      return { bg: "#FEF3C7", text: "#D97706" };
    case "in_review":
      return { bg: "#DBEAFE", text: "#2563EB" };
    case "approved":
      return { bg: "#D1FAE5", text: "#059669" };
    case "resolved":
      return { bg: "#ECFCCB", text: "#4D7C0F" };
    case "rejected":
      return { bg: "#FEE2E2", text: "#DC2626" };
    default:
      return { bg: "#F1F5F9", text: "#64748B" };
  }
}

export function roleLabel(role?: string) {
  const labels: Record<string, string> = {
    user: "Warga",
    admin: "Admin",
    super_admin: "Super Admin",
  };
  return labels[role || ""] || role || "Warga";
}

export function formatDate(value?: string) {
  if (!value) return "Baru saja";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
