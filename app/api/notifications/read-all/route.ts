import { NextResponse } from "next/server";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { prisma } from "@/src/lib/prisma/client";
import { requireUser } from "@/src/lib/permissions/assertions";

export async function PATCH() {
  try {
    const user = await requireUser();
    const result = await prisma.notification.updateMany({
      where: { userId: user.id, readAt: null },
      data: { readAt: new Date() }
    });
    return NextResponse.json(result);
  } catch (error) {
    return toErrorResponse(error);
  }
}
