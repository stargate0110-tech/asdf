import { SensorType } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { assertFarmOwner, requireUser } from "@/src/lib/permissions/assertions";
import { sensorRepository } from "@/src/repositories/sensor.repository";

const querySchema = z.object({
  sensorType: z.nativeEnum(SensorType),
  from: z.coerce.date(),
  to: z.coerce.date()
});

type Params = { params: Promise<{ farmId: string }> };

export async function GET(request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { farmId } = await params;
    await assertFarmOwner(farmId, user.id);
    const query = querySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    return NextResponse.json(
      await sensorRepository.findReadings(farmId, query.sensorType, query.from, query.to)
    );
  } catch (error) {
    return toErrorResponse(error);
  }
}
