import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

/**
 * AES-256-GCM sealing for queue payloads, so a push subscription never sits
 * in the queue as plain text. The key comes from REMINDER_PAYLOAD_KEY
 * (32 random bytes, base64).
 */
export function loadKey(raw = process.env.REMINDER_PAYLOAD_KEY): Buffer {
  if (!raw) throw new Error("REMINDER_PAYLOAD_KEY is not set");
  const key = Buffer.from(raw, "base64");
  if (key.length !== 32) throw new Error("REMINDER_PAYLOAD_KEY must be 32 bytes, base64 encoded");
  return key;
}

export function seal(value: unknown, key: Buffer): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const body = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, body].map((b) => b.toString("base64url")).join(".");
}

export function open<T = unknown>(sealed: string, key: Buffer): T {
  const parts = sealed.split(".");
  if (parts.length !== 3) throw new Error("Malformed payload");
  const [iv, tag, body] = parts.map((p) => Buffer.from(p, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const text = Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8");
  return JSON.parse(text) as T;
}
