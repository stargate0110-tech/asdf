import { NextResponse } from "next/server";
import { ApiError, toErrorResponse } from "@/src/lib/errors/api-error";
import { assertFarmOwner, requireUser } from "@/src/lib/permissions/assertions";
import { farmUpdateSchema } from "@/src/lib/validations/farm";
import { farmRepository } from "@/src/repositories/farm.repository";

type Params = { params: Promise<{ farmId: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { farmId } = await params;
    const farm = await farmRepository.findOwned(farmId, user.id);
    if (!farm) {
      throw new ApiError("Farm was not found.", 404, "FARM_NOT_FOUND");
    }
    return NextResponse.json(farm);
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { farmId } = await params;
    await assertFarmOwner(farmId, user.id);
    const input = farmUpdateSchema.parse(await request.json());
    return NextResponse.json(await farmRepository.update(farmId, user.id, input));
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { farmId } = await params;
    await assertFarmOwner(farmId, user.id);
    await farmRepository.delete(farmId);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
