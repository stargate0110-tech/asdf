import { NextResponse } from "next/server";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { prisma } from "@/src/lib/prisma/client";
import { assertFarmOwner, requireUser } from "@/src/lib/permissions/assertions";
import { controlRuleCreateSchema } from "@/src/lib/validations/control";
import { controlRepository } from "@/src/repositories/control.repository";

type Params = { params: Promise<{ farmId: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { farmId } = await params;
    await assertFarmOwner(farmId, user.id);
    return NextResponse.json(await controlRepository.findRulesByFarm(farmId));
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { farmId } = await params;
    await assertFarmOwner(farmId, user.id);
    const input = controlRuleCreateSchema.parse(await request.json());
    await prisma.controlDevice.findFirstOrThrow({
      where: { id: input.controlDeviceId, device: { farmId } },
      select: { id: true }
    });
    const rule = await prisma.controlRule.create({
      data: { farmId, ...input },
      include: { controlDevice: true }
    });
    return NextResponse.json(rule, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
