import { NextResponse } from "next/server";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { assertFarmOwner, requireUser } from "@/src/lib/permissions/assertions";
import { getDashboardSummary } from "@/src/services/dashboard.service";

type Params = { params: Promise<{ farmId: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { farmId } = await params;
    await assertFarmOwner(farmId, user.id);
    return NextResponse.json(await getDashboardSummary(farmId));
  } catch (error) {
    return toErrorResponse(error);
  }
}
