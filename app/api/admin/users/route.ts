import { NextResponse } from "next/server";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { prisma } from "@/src/lib/prisma/client";
import { requireRole } from "@/src/lib/permissions/assertions";

export async function GET() {
  try {
    await requireRole("ADMIN");
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: "desc" }
    });
    return NextResponse.json(users);
  } catch (error) {
    return toErrorResponse(error);
  }
}
