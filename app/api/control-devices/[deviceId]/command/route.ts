import { ControlActionType } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, toErrorResponse } from "@/src/lib/errors/api-error";
import { publishControlCommand } from "@/src/lib/mqtt/publisher";
import { prisma } from "@/src/lib/prisma/client";
import { requireUser } from "@/src/lib/permissions/assertions";

const commandSchema = z.object({
  actionType: z.nativeEnum(ControlActionType),
  durationSeconds: z.coerce.number().int().positive().optional()
});

type Params = { params: Promise<{ deviceId: string }> };

export async function POST(request: Request, { params }: Params) {
  try {
    const user = await requireUser();
    const { deviceId } = await params;
    const input = commandSchema.parse(await request.json());
    const controlDevice = await prisma.controlDevice.findFirst({
      where: { id: deviceId, device: { farm: { userId: user.id } } },
      include: { device: true }
    });

    if (!controlDevice) {
      throw new ApiError("Control device was not found.", 404, "CONTROL_DEVICE_NOT_FOUND");
    }

    const command = {
      commandId: crypto.randomUUID(),
      controlType: controlDevice.type,
      action: input.actionType,
      durationSeconds: input.durationSeconds
    };

    await publishControlCommand(controlDevice.device.farmId, controlDevice.deviceId, command);
    const log = await prisma.controlLog.create({
      data: {
        controlDeviceId: controlDevice.id,
        command: JSON.stringify(command),
        status: "SENT"
      }
    });

    return NextResponse.json(log, { status: 202 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
