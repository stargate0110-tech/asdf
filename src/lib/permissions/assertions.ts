import type { UserRole } from "@prisma/client";
import { auth } from "@/auth";
import { ApiError } from "@/src/lib/errors/api-error";
import { prisma } from "@/src/lib/prisma/client";

export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new ApiError("Authentication is required.", 401, "UNAUTHORIZED");
  }
  return session.user;
}

export async function requireRole(role: UserRole) {
  const user = await requireUser();
  if (user.role !== role) {
    throw new ApiError("Insufficient permission.", 403, "FORBIDDEN");
  }
  return user;
}

export async function assertFarmOwner(farmId: string, userId: string) {
  const farm = await prisma.farm.findFirst({
    where: { id: farmId, userId },
    select: { id: true }
  });

  if (!farm) {
    throw new ApiError("Farm was not found.", 404, "FARM_NOT_FOUND");
  }
}
