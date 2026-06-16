import { NextResponse } from "next/server";
import { ApiError, toErrorResponse } from "@/src/lib/errors/api-error";
import { prisma } from "@/src/lib/prisma/client";
import { requireUser } from "@/src/lib/permissions/assertions";
import { cropLogCreateSchema } from "@/src/lib/validations/crop";
import { cropRepository } from "@/src/repositories/crop.repository";

type Params = { params: Promise<{ cropId: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { cropId } = await params;
    const crop = await cropRepository.findOwned(cropId, user.id);
    if (!crop) {
      throw new ApiError("Crop was not found.", 404, "CROP_NOT_FOUND");
    }
    const input = cropLogCreateSchema.parse(await request.json());
    const log = await prisma.cropLog.create({
      data: { cropId, ...input }
    });
    return NextResponse.json(log, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
