import { NextResponse } from "next/server";
import { ApiError, toErrorResponse } from "@/src/lib/errors/api-error";
import { prisma } from "@/src/lib/prisma/client";
import { requireUser } from "@/src/lib/permissions/assertions";
import { cropRepository } from "@/src/repositories/crop.repository";
import { predictCropGrowth } from "@/src/services/prediction.service";

type Params = { params: Promise<{ cropId: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { cropId } = await params;
    const crop = await cropRepository.findOwned(cropId, user.id);
    if (!crop) {
      throw new ApiError("Crop was not found.", 404, "CROP_NOT_FOUND");
    }

    const riskyReadings = await prisma.sensorReading.findMany({
      where: {
        sensor: { device: { farmId: crop.growBed.farmId } },
        measuredAt: { gte: crop.plantedAt }
      },
      take: 240
    });

    return NextResponse.json(predictCropGrowth(crop, riskyReadings));
  } catch (error) {
    return toErrorResponse(error);
  }
}
