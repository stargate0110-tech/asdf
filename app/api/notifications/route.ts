import { NextResponse } from "next/server";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { prisma } from "@/src/lib/prisma/client";
import { requireUser } from "@/src/lib/permissions/assertions";

export async function GET() {
  try {
    const user = await requireUser();
    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 100
    });
    return NextResponse.json(notifications);
  } catch (error) {
    return toErrorResponse(error);
  }
}
