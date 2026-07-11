const crypto = require("crypto");
const { promisify } = require("util");

const scrypt = promisify(crypto.scrypt);
const KEY_LENGTH = 64;

function isScryptHash(value) {
  return typeof value === "string" && value.startsWith("scrypt$");
}

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = await scrypt(String(password), salt, KEY_LENGTH);
  return `scrypt$${salt}$${hash.toString("hex")}`;
}

async function verifyPassword(password, storedHash) {
  if (!storedHash) return false;

  if (!isScryptHash(storedHash)) {
    return String(password) === String(storedHash);
  }

  const [, salt, key] = storedHash.split("$");
  if (!salt || !key) return false;

  const expected = Buffer.from(key, "hex");
  const derived = await scrypt(String(password), salt, KEY_LENGTH);

  if (expected.length !== derived.length) return false;
  return crypto.timingSafeEqual(expected, derived);
}

module.exports = { hashPassword, verifyPassword, isScryptHash };
