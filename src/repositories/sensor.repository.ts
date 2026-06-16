import type { SensorType } from "@prisma/client";
import { prisma } from "@/src/lib/prisma/client";

export const sensorRepository = {
  findLatestByFarm(farmId: string) {
    return prisma.sensor.findMany({
      where: { device: { farmId } },
      include: {
        readings: {
          orderBy: { measuredAt: "desc" },
          take: 1
        },
        device: {
          select: { id: true, name: true, status: true, lastSeenAt: true }
        }
      },
      orderBy: { name: "asc" }
    });
  },

  findReadings(farmId: string, sensorType: SensorType, from: Date, to: Date) {
    return prisma.sensorReading.findMany({
      where: {
        sensor: {
          type: sensorType,
          device: { farmId }
        },
        measuredAt: {
          gte: from,
          lte: to
        }
      },
      include: {
        sensor: {
          select: { id: true, name: true, type: true, unit: true }
        }
      },
      orderBy: { measuredAt: "asc" },
      take: 1000
    });
  }
};
