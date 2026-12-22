import crypto from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(crypto.scrypt);

export function validateStrongPassword(password: string): string | null {
  if (password.length < 8) return "Kata sandi minimal 8 karakter.";
  if (password.length > 128) return "Kata sandi maksimal 128 karakter.";
  if (!/[A-Za-z]/.test(password)) return "Kata sandi wajib mengandung huruf.";
  if (!/[0-9]/.test(password)) return "Kata sandi wajib mengandung angka.";
  if (!/[^A-Za-z0-9]/.test(password)) return "Kata sandi wajib mengandung minimal 1 simbol (misal !@#$%).";
  return null;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  const keyBuf = Buffer.from(key, "hex");
  return derived.length === keyBuf.length && crypto.timingSafeEqual(derived, keyBuf);
}
