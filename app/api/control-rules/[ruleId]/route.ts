import { NextResponse } from "next/server";
import { ApiError, toErrorResponse } from "@/src/lib/errors/api-error";
import { prisma } from "@/src/lib/prisma/client";
import { requireUser } from "@/src/lib/permissions/assertions";
import { controlRuleUpdateSchema } from "@/src/lib/validations/control";

type Params = { params: Promise<{ ruleId: string }> };

async function findOwnedRule(ruleId: string, userId: string) {
  const rule = await prisma.controlRule.findFirst({
    where: { id: ruleId, farm: { userId } },
    select: { id: true }
  });
  if (!rule) {
    throw new ApiError("Control rule was not found.", 404, "RULE_NOT_FOUND");
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { ruleId } = await params;
    await findOwnedRule(ruleId, user.id);
    const input = controlRuleUpdateSchema.parse(await request.json());
    const rule = await prisma.controlRule.update({
      where: { id: ruleId },
      data: input,
      include: { controlDevice: true }
    });
    return NextResponse.json(rule);
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { ruleId } = await params;
    await findOwnedRule(ruleId, user.id);
    await prisma.controlRule.delete({ where: { id: ruleId } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
