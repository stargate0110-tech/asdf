import { NextResponse } from "next/server";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { requireUser } from "@/src/lib/permissions/assertions";
import { farmCreateSchema } from "@/src/lib/validations/farm";
import { farmRepository } from "@/src/repositories/farm.repository";

export async function GET() {
  try {
    const user = await requireUser();
    return NextResponse.json(await farmRepository.findManyByUser(user.id));
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const input = farmCreateSchema.parse(await request.json());
    const farm = await farmRepository.create(user.id, input);
    return NextResponse.json(farm, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
