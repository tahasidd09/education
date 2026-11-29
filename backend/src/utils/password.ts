import bcrypt from "bcryptjs";
import crypto from "crypto";

const SALT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function comparePassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

// Refresh tokens are stored hashed (never in plaintext) so a DB leak can't be
// replayed directly as a valid session token.
export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}
