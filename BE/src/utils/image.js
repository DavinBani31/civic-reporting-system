const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");
const { AppError } = require("./response");

const mimeToExtension = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
};

async function saveBase64Image(dataUrl) {
  if (!dataUrl) return null;
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
    throw new AppError("Format gambar harus berupa data URL base64.", 400);
  }

  const match = dataUrl.match(/^data:(image\/(png|jpe?g|webp));base64,(.+)$/i);
  if (!match) {
    throw new AppError("Format gambar hanya mendukung PNG, JPG, atau WEBP.", 400);
  }

  const mime = match[1].toLowerCase();
  const base64 = match[3];
  const buffer = Buffer.from(base64, "base64");

  if (buffer.length > 5 * 1024 * 1024) {
    throw new AppError("Ukuran gambar maksimal 5MB.", 400);
  }

  const extension = mimeToExtension[mime] || "jpg";
  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${extension}`;
  const uploadDir = path.join(__dirname, "..", "..", "uploads", "reports");
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, fileName), buffer);

  return `/uploads/reports/${fileName}`;
}

module.exports = { saveBase64Image };
