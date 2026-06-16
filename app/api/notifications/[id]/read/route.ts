import { NextResponse } from "next/server";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { prisma } from "@/src/lib/prisma/client";
import { requireUser } from "@/src/lib/permissions/assertions";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const result = await prisma.notification.updateMany({
      where: { id, userId: user.id },
      data: { readAt: new Date() }
    });
    return NextResponse.json(result);
  } catch (error) {
    return toErrorResponse(error);
  }
}
