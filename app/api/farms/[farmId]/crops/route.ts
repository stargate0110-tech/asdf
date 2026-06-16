import { NextResponse } from "next/server";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { prisma } from "@/src/lib/prisma/client";
import { assertFarmOwner, requireUser } from "@/src/lib/permissions/assertions";
import { cropCreateSchema } from "@/src/lib/validations/crop";
import { cropRepository } from "@/src/repositories/crop.repository";

type Params = { params: Promise<{ farmId: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { farmId } = await params;
    await assertFarmOwner(farmId, user.id);
    return NextResponse.json(await cropRepository.findManyByFarm(farmId));
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { farmId } = await params;
    await assertFarmOwner(farmId, user.id);
    const input = cropCreateSchema.parse(await request.json());
    await prisma.growBed.findFirstOrThrow({
      where: { id: input.growBedId, farmId },
      select: { id: true }
    });
    const cropType = await prisma.cropType.findUniqueOrThrow({ where: { id: input.cropTypeId } });
    const expectedHarvestAt = new Date(
      input.plantedAt.getTime() + cropType.growthDays * 86_400_000
    );

    const crop = await prisma.crop.create({
      data: { ...input, expectedHarvestAt },
      include: { cropType: true, growBed: true }
    });

    return NextResponse.json(crop, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
