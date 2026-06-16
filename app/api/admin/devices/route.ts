import { NextResponse } from "next/server";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { prisma } from "@/src/lib/prisma/client";
import { requireRole } from "@/src/lib/permissions/assertions";

export async function GET() {
  try {
    await requireRole("ADMIN");
    const devices = await prisma.device.findMany({
      include: { farm: { select: { id: true, name: true } } },
      orderBy: { updatedAt: "desc" }
    });
    return NextResponse.json(devices);
  } catch (error) {
    return toErrorResponse(error);
  }
}
