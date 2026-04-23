import nodeCrypto from "node:crypto"

export { ADMIN_COOKIE_NAME, signAdminSession, verifyAdminToken, type AdminPayload } from "@/lib/auth-shared"

export async function hashPassword(password: string, salt?: string) {
  const actualSalt = salt || nodeCrypto.randomBytes(16).toString("hex")
  const hash = nodeCrypto.pbkdf2Sync(password, actualSalt, 100_000, 32, "sha256").toString("hex")
  return { hash, salt: actualSalt }
}

export async function verifyPassword(password: string, hash: string, salt: string) {
  const computed = nodeCrypto.pbkdf2Sync(password, salt, 100_000, 32, "sha256").toString("hex")
  return nodeCrypto.timingSafeEqual(Buffer.from(computed, "hex"), Buffer.from(hash, "hex"))
}
