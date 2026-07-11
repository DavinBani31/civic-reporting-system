import axios from "axios";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
export const PUBLIC_FILE_BASE = API_BASE.replace(/\/api\/?$/, "");

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

export function resolveAssetUrl(path) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${PUBLIC_FILE_BASE}${path}`;
}

export async function apiFetch(path, options = {}) {
  const { token, body, headers = {}, method = "GET", ...rest } = options;

  try {
    const response = await apiClient.request({
      url: path,
      method,
      data: body,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...rest,
    });

    const payload = response.data || {};
    if (payload.success === false) {
      throw new Error(payload.message || "Request gagal diproses.");
    }

    return payload;
  } catch (error) {
    const message = error.response?.data?.message || error.message || "Request gagal diproses.";
    throw new Error(message);
  }
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}
