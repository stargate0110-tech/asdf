import { NextResponse } from "next/server";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { assertFarmOwner, requireUser } from "@/src/lib/permissions/assertions";
import {
  evaluateFarmGrowthControl,
  getRecentGrowthControlDecisions
} from "@/src/services/growth-control-decision.service";

type Params = { params: Promise<{ farmId: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { farmId } = await params;
    await assertFarmOwner(farmId, user.id);
    return NextResponse.json(await getRecentGrowthControlDecisions(farmId));
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { farmId } = await params;
    await assertFarmOwner(farmId, user.id);
    const decisions = await evaluateFarmGrowthControl(farmId);
    return NextResponse.json(decisions, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
