import { NextResponse } from "next/server";
import { toErrorResponse } from "@/src/lib/errors/api-error";
import { prisma } from "@/src/lib/prisma/client";
import { requireRole } from "@/src/lib/permissions/assertions";

export async function GET() {
  try {
    await requireRole("ADMIN");
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      api: "ok",
      database: "ok",
      mqtt: process.env.MQTT_URL ? "configured" : "missing",
      checkedAt: new Date().toISOString()
    });
  } catch (error) {
    return toErrorResponse(error);
  }
}
