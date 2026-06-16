import { NextResponse } from "next/server";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { assertFarmOwner, requireUser } from "@/src/lib/permissions/assertions";
import { sensorRepository } from "@/src/repositories/sensor.repository";

type Params = { params: Promise<{ farmId: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { farmId } = await params;
    await assertFarmOwner(farmId, user.id);
    return NextResponse.json(await sensorRepository.findLatestByFarm(farmId));
  } catch (error) {
    return toErrorResponse(error);
  }
}
