const crypto = require("crypto");

function base64Url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function parseDuration(value) {
  if (typeof value === "number") return value;

  const match = String(value || "7d").match(/^(\d+)([smhd])$/i);
  if (!match) return 7 * 24 * 60 * 60;

  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const secondsByUnit = { s: 1, m: 60, h: 3600, d: 86400 };
  return amount * secondsByUnit[unit];
}

function getSecret() {
  const secret = process.env.JWT_SECRET || "local_development_secret";
  if (secret === "ganti_dengan_secret_lokal_yang_panjang") {
    console.warn("Warning: JWT_SECRET is still using the example value.");
  }
  return secret;
}

function signToken(payload, expiresIn = process.env.JWT_EXPIRES_IN || "7d") {
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const body = {
    ...payload,
    iat: now,
    exp: now + parseDuration(expiresIn),
  };

  const unsigned = `${base64Url(JSON.stringify(header))}.${base64Url(JSON.stringify(body))}`;
  const signature = crypto
    .createHmac("sha256", getSecret())
    .update(unsigned)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return `${unsigned}.${signature}`;
}

function verifyToken(token) {
  const [headerPart, payloadPart, signature] = String(token || "").split(".");
  if (!headerPart || !payloadPart || !signature) return null;

  const unsigned = `${headerPart}.${payloadPart}`;
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(unsigned)
    .digest("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (signatureBuffer.length !== expectedBuffer.length) return null;
  if (!crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) return null;

  const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;

  return payload;
}

module.exports = { signToken, verifyToken };
