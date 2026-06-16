import { NextResponse } from "next/server";
import { ApiError, toErrorResponse } from "@/src/lib/errors/api-error";
import { requireUser } from "@/src/lib/permissions/assertions";
import { cropRepository } from "@/src/repositories/crop.repository";

type Params = { params: Promise<{ cropId: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { cropId } = await params;
    const crop = await cropRepository.findOwned(cropId, user.id);
    if (!crop) {
      throw new ApiError("Crop was not found.", 404, "CROP_NOT_FOUND");
    }
    return NextResponse.json(crop);
  } catch (error) {
    return toErrorResponse(error);
  }
}
