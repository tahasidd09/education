import crypto from "crypto";
import type { Role } from "@prisma/client";
import { prisma } from "@/config/prisma";
import { comparePassword, hashToken } from "@/utils/password";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "@/utils/jwt";
import { ApiError } from "@/utils/response";
import { env } from "@/config/env";
import { parseDuration } from "@/utils/ms";

interface LoginInput {
  // schoolSubdomain is omitted for SUPER_ADMIN logins
  schoolSubdomain?: string;
  username: string;
  password: string;
}

async function issueTokenPair(user: { id: string; schoolId: string | null; role: Role }) {
  const accessToken = signAccessToken({
    userId: user.id,
    schoolId: user.schoolId,
    role: user.role,
  });

  // Persist only a hash of the refresh token so a DB read alone can't be replayed.
  const tempTokenId = crypto.randomUUID();
  const refreshToken = signRefreshToken({ userId: user.id, tokenId: tempTokenId });

  await prisma.refreshToken.create({
    data: {
      id: tempTokenId,
      userId: user.id,
      tokenHash: hashToken(refreshToken),
      expiresAt: new Date(Date.now() + parseDuration(env.JWT_REFRESH_EXPIRES_IN)),
    },
  });

  return { accessToken, refreshToken };
}

export async function login(input: LoginInput) {
  let school = null;

  if (input.schoolSubdomain) {
    school = await prisma.school.findUnique({ where: { subdomain: input.schoolSubdomain } });
    if (!school) throw new ApiError(404, "School not found");
    if (school.status !== "ACTIVE") {
      throw new ApiError(403, `School account is ${school.status.toLowerCase()}`);
    }
  }

  const user = await prisma.user.findFirst({
    where: {
      username: input.username,
      schoolId: school ? school.id : null,
    },
  });

  if (!user || !user.isActive) {
    throw new ApiError(401, "Invalid credentials");
  }

  const validPassword = await comparePassword(input.password, user.passwordHash);
  if (!validPassword) {
    throw new ApiError(401, "Invalid credentials");
  }

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

  const tokens = await issueTokenPair(user);

  return {
    user: {
      id: user.id,
      fullName: user.fullName,
      role: user.role,
      schoolId: user.schoolId,
    },
    ...tokens,
  };
}

export async function refresh(refreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const stored = await prisma.refreshToken.findUnique({ where: { id: payload.tokenId } });

  if (!stored || stored.revoked || stored.tokenHash !== hashToken(refreshToken)) {
    throw new ApiError(401, "Refresh token has been revoked or reused");
  }

  if (stored.expiresAt < new Date()) {
    throw new ApiError(401, "Refresh token expired");
  }

  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user || !user.isActive) {
    throw new ApiError(401, "Account no longer active");
  }

  // Rotate: revoke the old token, issue a brand new pair. Prevents replay of
  // a stolen-but-already-used refresh token.
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revoked: true } });

  const tokens = await issueTokenPair(user);
  return tokens;
}

export async function logout(refreshToken: string) {
  try {
    const payload = verifyRefreshToken(refreshToken);
    await prisma.refreshToken.updateMany({
      where: { id: payload.tokenId },
      data: { revoked: true },
    });
  } catch {
    // Already invalid/expired — logout is idempotent either way.
  }
}
